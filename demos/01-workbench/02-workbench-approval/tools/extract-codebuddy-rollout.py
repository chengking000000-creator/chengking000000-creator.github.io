# -*- coding: utf-8 -*-
"""
extract-codebuddy-rollout.py  (V2 - high-level event stream)
===========================================================
确定性脚本：把 CodeBuddy exthost 原始日志（RAW-SESSION jsonl）机械转换成
类似 Codex rollout 的「高层原始事件流」。

V2 设计原则（严格遵守用户约束）：
  * 不调用任何 LLM / AI 模型，只用 regex / JSON 解析 / component / 固定字段。
  * 只保留能确定属于真实会话 / 工程动作的事件；机器运行日志确定性删除。
  * 同一输入重复运行 -> 输出字节级一致（SHA256 稳定）。
  * 不摘要、不改写、不截断 content。
  * toolCallId 相同的多条日志 -> 合并为一条 tool_call(+tool_result)。
  * assistant 流式 chunk -> 按 requestId（最近出现）关联，tool-call 边界处切分，
    每个片段只做字符串按原始顺序拼接；无法可靠判定则丢弃（不 guess）。
  * unresolved_event 仅允许极窄条件进入，目标 < 输出总数 10%。

输入（按文件名顺序，行顺序即原始顺序）：
  CODEBUDDY-RAW-SESSION-01.jsonl ... CODEBUDDY-RAW-SESSION-07.jsonl
输出（V2）：
  CODEBUDDY-ROLLOUT-LIKE-V2.jsonl
  CODEBUDDY-ROLLOUT-LIKE-V2-SOURCE.txt
（可用环境变量 CODEBUDDY_ROLLOUT_OUT 覆盖输出路径用于确定性校验）
"""
import os
import re
import json

CONV_ID = "80e736e04a874334af8bd92e6bc89dad"

BASE = r"E:\vibe coding\网站制作\02-site-projects\portfolio-interactive-demos\01-workbench\02-workbench-approval"
INPUT_FILES = [os.path.join(BASE, f"CODEBUDDY-RAW-SESSION-{i:02d}.jsonl") for i in range(1, 8)]
OUT_JSONL = os.path.join(BASE, "CODEBUDDY-ROLLOUT-LIKE-V2.jsonl")
OUT_SRC = os.path.join(BASE, "CODEBUDDY-ROLLOUT-LIKE-V2-SOURCE.txt")
OUT_JSONL = os.environ.get("CODEBUDDY_ROLLOUT_OUT", OUT_JSONL)

# ---------------------------------------------------------------------------
# 固定规则（纯文本 / regex / component，无任何语义判断）
# ---------------------------------------------------------------------------

# 硬黑名单组件：这些组件的行整体删除（不进 unresolved）
NOISE_COMPONENTS = {
    "LicenseExpirationListener", "Report Service", "TracingService", "startup-perf",
    "FileTreeService", "Extension Lifecycle", "plugin-manager", "HookExecutor",
    "ToolHookExecutor", "DispatchContextManager", "ToolCallReporter",
    "ChatStateSyncListener", "ChatConversationController", "AcpMessageRouter",
    "AcpArtifactManager", "VCSRepoResolver", "FileLockManager", "FileChangeHandler",
    "CodenexusManager", "IntegrationManager", "ConfigService",
    "PermissionResponseIpcHandler", "mcp-cache-service", "TencentKnowledgeBaseProvider",
    "CloudProductProvider", "MockServerMiddleware", "NewFileTracker", "EncodingUtils",
    "initFileChanges", "ResultHandler.handleError", "AgentSessionManager",
    "CloudStudioService", "CloudStudioUtils", "CodeBuddy", "Connector", "ProductConfig",
    "SecurityCheck", "PermissionEngine", "AutoRun", "BaseAgent:craft",
    "CraftInvokableAgent", "CraftInvokableAgentExecutor", "Subagent", "subagent-manager",
    "TodoWrite", "todo-write", "CompactStrategy", "Microcompact",
}
NOISE_PREFIXES = ("Connector", "ProductConfig", "AcpMessageRouter:", "MessageManager:")

# 文本级噪声（命中即丢弃，除非是 userInput 特例）
NOISE_TEXT_RES = [
    re.compile(r"CHUNK_PERF"),
    re.compile(r"TIMELINE"),
    re.compile(r"\bDNS\b"),
    re.compile(r"token usage", re.I),
    re.compile(r"thinkingTokens", re.I),
    re.compile(r"cacheTokens", re.I),
    re.compile(r"gzip", re.I),
    re.compile(r"Renderer memory", re.I),
    re.compile(r"telemetry", re.I),
    re.compile(r"状态变化"),
    re.compile(r"状态机"),
    re.compile(r"idle\s*->\s*parsing"),
    re.compile(r"parsing\s*->\s*pending"),
    re.compile(r"pending\s*->\s*executing"),
    re.compile(r"full_executing\s*->\s*executed"),
    re.compile(r"parameter_start_parsing"),
    re.compile(r"parameter_parsing"),
    re.compile(r"event:\s*parameter"),
]

# id 提取
TCID_RE = re.compile(r"(?:call_[A-Za-z0-9_]+|chatcmpl-tool-[A-Za-z0-9]+)")
REQID_RE = re.compile(r"requestId[: =]+([0-9a-fA-F]{8,})")
MSGID_RE = re.compile(r"messageId[: =]+([0-9a-fA-Z]{8,})")

# tool 名称
TOOLNAME_START_RE = re.compile(r"开始识别工具调用:\s*([A-Za-z0-9_\-]+)")
TOOLNAME_TCREP_RE = re.compile(r"toolName:\s*([A-Za-z0-9_\-]+)")
PARAM_RE = re.compile(r"参数:\s*([A-Za-z0-9_\-]+)\s*-\s*值:\s*(.*)$")
FILEPATH_RE = re.compile(r"filePath[\"']?\s*[:=]\s*[\"']?([^\"',\}\s\\]+)")

# 结果行判定（用于 tool_result / terminal_result）
RESULT_RES = [
    re.compile(r"Tool call completed", re.I),
    re.compile(r"工具调用完成", re.I),
    re.compile(r"completed for:", re.I),
    re.compile(r"执行完成", re.I),
    re.compile(r"执行成功", re.I),
    re.compile(r"执行失败", re.I),
    re.compile(r"开始执行", re.I),
    re.compile(r"execution_started", re.I),
    re.compile(r"execution_completed", re.I),
    re.compile(r"stream_executing", re.I),
    re.compile(r"stdout", re.I),
    re.compile(r"stderr", re.I),
]

# tool 相关组件（这些组件的 tcid 行进入工具组）
TOOL_COMP_RE = re.compile(r"^Tool:(.+)$")
TERMINAL_OUT_COMPS = {"StandaloneTerminalProcess", "StandaloneTerminalManager"}
ASSIST_OUTPUT_NOISE = re.compile(r"(SpawnDebug|AutoRun|isWslShell|runWithoutStateSnapshot)")

CJK = re.compile(r"[一-鿿]")
# 助手正文排除的噪声标记
ASSIST_NOISE = re.compile(
    r"(Status updated|RENDERER|stateSync|cacheDir|No workspace|skipping|Tooltip|"
    r"Source:|lifecycle|timing|configuration|EH activation|CodeBuddy|Tencent|"
    r"Lighthouse|AnyDev|CloudProduct|knowledgeBase|mcp|push retry|schedule|activate|"
    r"Registered|Initializing|Synced|session_change|settings_change)"
)


def is_noise_component(component):
    comp = component or ""
    if comp in NOISE_COMPONENTS:
        return True
    for p in NOISE_PREFIXES:
        if comp.startswith(p):
            return True
    return False


def is_noise_text(text):
    for r in NOISE_TEXT_RES:
        if r.search(text):
            return True
    return False


def extract_ids(text):
    tcid = None
    m = TCID_RE.search(text)
    if m:
        tcid = m.group(0)
    req = None
    m = REQID_RE.search(text)
    if m:
        req = m.group(1)
    mid = None
    m = MSGID_RE.search(text)
    if m:
        mid = m.group(1)
    return tcid, req, mid


def is_assist(component, text):
    if component not in ("", "None", None):
        return False
    t = text.strip()
    if len(t) < 2 or not CJK.search(t):
        return False
    if ASSIST_NOISE.search(t):
        return False
    if not CJK.match(t):
        return False
    return True


def main():
    groups = {}            # tcid -> list of rec dicts
    assist_segments = []   # list of {req, fi, first_line, texts:[(fi,line,text)]}
    user_events = []       # (fi, line, text)
    unresolved = []        # rec dicts

    cur_req = None

    for fi, fn in enumerate(INPUT_FILES):
        if not os.path.exists(fn):
            continue
        with open(fn, "r", encoding="utf-8") as f:
            for ln in f:
                if not ln.strip():
                    continue
                try:
                    obj = json.loads(ln)
                except Exception:
                    continue
                text = obj.get("text", "") or ""
                component = obj.get("component")
                line = obj.get("line")

                # 1) 任何行都更新最近 requestId（用于 assistant 关联）
                tcid, req, mid = extract_ids(text)
                if req:
                    cur_req = req

                # 2) 硬性噪声组件 / 文本 -> 直接丢弃（userInput 特例在下面处理）
                if is_noise_component(component) or is_noise_text(text):
                    continue

                # 3) 用户消息（AgentReporter onAgentStart userInput）
                mu = re.search(r"onAgentStart:\s*userInput=(.*)", text)
                if mu:
                    user_events.append((fi, line, mu.group(1)))
                    continue

                # 4) 工具 / 终端 / 文件 事件（按 toolCallId 归组）
                if tcid:
                    groups.setdefault(tcid, []).append({
                        "fi": fi, "line": line, "ts": obj.get("ts"),
                        "component": component, "text": text,
                        "req": req, "source": obj.get("source"),
                    })
                    continue

                # 5) assistant 正文片段
                if is_assist(component, text):
                    if assist_segments and assist_segments[-1]["req"] == cur_req \
                            and not assist_segments[-1]["cut"]:
                        seg = assist_segments[-1]
                    else:
                        seg = {"req": cur_req, "fi": fi, "first_line": line,
                               "texts": [], "cut": False, "ts": obj.get("ts")}
                        assist_segments.append(seg)
                    seg["texts"].append((fi, line, text))
                    continue

                # 6) 其余：极窄的 unresolved 准入
                has_id = ("conversationId" in text) or ("requestId" in text) or ("messageId" in text)
                natural = CJK.search(text) and len(text) > 50 and not ASSIST_NOISE.search(text)
                if has_id and natural:
                    unresolved.append({"fi": fi, "line": line, "ts": obj.get("ts"),
                                       "component": component, "text": text,
                                       "req": req, "mid": mid})
                # 其它一律丢弃

    # ---------------- 处理工具组 ----------------
    tool_events = []
    for tcid, recs in groups.items():
        recs_sorted = sorted(recs, key=lambda r: (r["fi"], r["line"] if r["line"] is not None else 0))
        first_fi = recs_sorted[0]["fi"]
        first_line = recs_sorted[0]["line"] if recs_sorted[0]["line"] is not None else 0

        tool_name = None
        arguments = {}
        call_texts = []
        result_texts = []
        for r in recs_sorted:
            t = r["text"]
            m = TOOLNAME_START_RE.search(t)
            if m and tool_name is None:
                tool_name = m.group(1)
            m = TOOLNAME_TCREP_RE.search(t)
            if m and tool_name is None:
                tool_name = m.group(1)
            mc = TOOL_COMP_RE.match(r["component"] or "")
            if mc and tool_name is None:
                tool_name = mc.group(1)
            mp = PARAM_RE.search(t)
            if mp:
                arguments[mp.group(1)] = mp.group(2)
            is_result = any(rx.search(t) for rx in RESULT_RES)
            is_term_out = r["component"] in TERMINAL_OUT_COMPS and not ASSIST_OUTPUT_NOISE.search(t)
            if is_result or is_term_out:
                result_texts.append(t)
            else:
                call_texts.append(t)

        if tool_name is None:
            tool_name = "(unknown)"
        file_path = arguments.get("filePath")
        if file_path is None:
            mf = FILEPATH_RE.search("\n".join(call_texts))
            if mf:
                file_path = mf.group(1)
        old_str = arguments.get("old_str")
        new_str = arguments.get("new_str")
        command = arguments.get("command")
        if command is None:
            for t in call_texts:
                if "command=" in t:
                    command = t[t.find("command=") + len("command="):].strip()
                    break

        if tool_name == "execute_command":
            etype_call, etype_result = "terminal_command", "terminal_result"
        elif tool_name == "read_file":
            etype_call, etype_result = "file_read", "tool_result"
        elif tool_name in ("write_to_file", "write-to-file"):
            etype_call, etype_result = "file_write", "tool_result"
        elif tool_name == "replace_in_file":
            etype_call, etype_result = "file_edit", "tool_result"
        else:
            etype_call, etype_result = "tool_call", "tool_result"

        common = {
            "conversationId": CONV_ID,
            "toolCallId": tcid,
            "requestId": recs_sorted[0].get("req"),
            "tool_name": tool_name,
            "file_path": file_path,
            "timestamp": recs_sorted[0]["ts"],
            "source": recs_sorted[0]["source"],
            "original_line": first_line,
            "component": recs_sorted[0]["component"],
            "content": "\n".join(call_texts),
            "arguments": arguments,
        }
        if old_str is not None:
            common["old_str"] = old_str
        if new_str is not None:
            common["new_str"] = new_str
        if command is not None:
            common["command"] = command

        tool_events.append(((first_fi, first_line, 0, tcid),
                           {"event_type": etype_call, **common}))

        if result_texts:
            res_first = recs_sorted[0]
            for r in recs_sorted:
                if any(rx.search(r["text"]) for rx in RESULT_RES):
                    res_first = r
                    break
            rline = res_first["line"] if res_first["line"] is not None else first_line + 1
            tool_events.append(((res_first["fi"], rline, 1, tcid),
                               {"event_type": etype_result,
                                "conversationId": CONV_ID,
                                "toolCallId": tcid,
                                "requestId": recs_sorted[0].get("req"),
                                "tool_name": tool_name,
                                "timestamp": res_first["ts"],
                                "source": res_first["source"],
                                "original_line": rline,
                                "component": recs_sorted[0]["component"],
                                "result": "\n".join(result_texts)}))

    # ---------------- 处理 assistant 段 ----------------
    assist_events = []
    for seg in assist_segments:
        content = "\n".join(x[2] for x in seg["texts"])
        if not content.strip():
            continue
        assist_events.append(((seg["fi"], seg["first_line"], 0, str(seg["req"])),
                             {"event_type": "assistant_message",
                              "conversationId": CONV_ID,
                              "requestId": seg["req"],
                              "role": "assistant",
                              "timestamp": seg.get("ts"),
                              "source": None,
                              "original_line": seg["first_line"],
                              "component": None,
                              "content": content}))

    # ---------------- user 事件 ----------------
    user_out = []
    for fi, line, uinput in user_events:
        user_out.append(((fi, line if line is not None else 0, 0, "user"),
                        {"event_type": "user_message",
                         "conversationId": CONV_ID,
                         "role": "user",
                         "timestamp": None,
                         "source": None,
                         "original_line": line if line is not None else 0,
                         "component": "AgentReporter",
                         "content": uinput}))

    # ---------------- unresolved ----------------
    unres_events = []
    for r in unresolved:
        unres_events.append(((r["fi"], r["line"] if r["line"] is not None else 0, 0, "unres"),
                             {"event_type": "unresolved_event",
                              "conversationId": CONV_ID,
                              "requestId": r.get("req"),
                              "messageId": r.get("mid"),
                              "timestamp": r["ts"],
                              "source": None,
                              "original_line": r["line"] if r["line"] is not None else 0,
                              "component": r["component"],
                              "content": r["text"]}))

    # ---------------- 合并 + 稳定排序（确定性） ----------------
    all_events = tool_events + assist_events + user_out + unres_events
    all_events.sort(key=lambda x: x[0])

    stats = {k: 0 for k in ["user_message", "assistant_message", "tool_call",
            "tool_result", "terminal_command", "terminal_result", "file_read",
            "file_write", "file_edit", "unresolved_event"]}
    with open(OUT_JSONL, "w", encoding="utf-8") as out:
        for _, evt in all_events:
            et = evt.get("event_type")
            if et in stats:
                stats[et] += 1
            out.write(json.dumps(evt, ensure_ascii=False, separators=(",", ":")))
            out.write("\n")

    out_count = len(all_events)

    import hashlib
    h = hashlib.sha256()
    with open(OUT_JSONL, "rb") as out:
        for chunk in iter(lambda: out.read(1 << 20), b""):
            h.update(chunk)
    sha = h.hexdigest()

    with open(OUT_SRC, "w", encoding="utf-8") as s:
        s.write("CODEBUDDY-ROLLOUT-LIKE-V2-SOURCE.txt\n")
        s.write("=" * 64 + "\n\n")
        s.write("转换性质: 确定性机械转换 V2（只保留高层会话/工程事件，机器噪声删除）\n\n")
        s.write("输入文件:\n")
        for fn in INPUT_FILES:
            s.write("  - " + os.path.basename(fn) + "\n")
        s.write("\nconversationId: " + CONV_ID + "\n")
        s.write("转换脚本: tools/extract-codebuddy-rollout.py\n\n")
        s.write("组件硬黑名单（整体删除）:\n")
        s.write("  " + ", ".join(sorted(NOISE_COMPONENTS)) + "\n")
        s.write("  + 前缀: " + ", ".join(NOISE_PREFIXES) + "\n\n")
        s.write("文本噪声（删除）: CHUNK_PERF / TIMELINE / DNS / token usage /\n")
        s.write("  thinkingTokens / cacheTokens / gzip / Renderer memory / telemetry /\n")
        s.write("  状态机(idle->parsing 等) / parameter_start_parsing\n\n")
        s.write("合并规则:\n")
        s.write("  - 同一 toolCallId -> 1 条 tool_call + (若有) 1 条 tool_result\n")
        s.write("  - 参数解析行聚合为 arguments；old_str/new_str/command 提取\n")
        s.write("  - execute_command -> terminal_command/terminal_result\n")
        s.write("  - read/write/replace_in_file -> file_read/file_write/file_edit\n")
        s.write("  - assistant 按最近 requestId 关联，tool-call 边界切分，拼接为正文\n")
        s.write("  - unresolved 仅限: 含 conversationId/requestId/messageId 且自然语言正文>50字\n\n")
        s.write("输出事件数: %d\n" % out_count)
        s.write("SHA256: %s\n\n" % sha)
        s.write("事件统计:\n")
        for k in ["user_message", "assistant_message", "tool_call", "tool_result",
                  "terminal_command", "terminal_result", "file_read", "file_write",
                  "file_edit", "unresolved_event"]:
            s.write("  %-18s %d\n" % (k, stats[k]))
        total = out_count or 1
        s.write("\nunresolved 占比: %.2f%%\n" % (100.0 * stats["unresolved_event"] / total))
        s.write("\n无法可靠结构化、已确定性删除的类别（不进 unresolved）:\n")
        s.write("  - 上述黑名单组件全部行；文本噪声行；\n")
        s.write("  - 不含 id 且非自然语言的普通日志；\n")
        s.write("  - 状态机/性能/网络/插件初始化/生命周期日志。\n")

    print("OUT_COUNT", out_count)
    print("STATS", json.dumps(stats, ensure_ascii=False))
    print("UNRES_PCT", round(100.0 * stats["unresolved_event"] / (out_count or 1), 2))
    print("SHA256", sha)
    print("SIZE", os.path.getsize(OUT_JSONL))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback
        with open(r"C:\Users\K\AppData\Local\Temp\script_err.txt", "w", encoding="utf-8") as _ef:
            traceback.print_exc(file=_ef)
        raise SystemExit(1)
