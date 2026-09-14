(() => {
  const root = document.getElementById("ylt-demo-root");
  const D = globalThis.YLT_DATA;
  const P = globalThis.YLT_PAGINATION;
  const CANVAS_BASE = 1320;
  const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));

  /* ============ 复用 leader：左侧导航结构与资源 ============ */
  const navGroups = [
    { title: "", items: [["nav-workbench.svg", "工作台", "active"]] },
    { title: "产业", items: [["nav-chain.svg", "产业链图谱"], ["nav-analysis.svg", "分析研判", "expand"]], sub: ["产业摸底", "综合研判", "区域对比", "发展规划"], after: [["nav-monitor.svg", "运行监测", "caret"], ["nav-collaboration.svg", "链企协同", "caret"]] },
    { title: "招商", items: [["nav-investment.svg", "强链补链", "caret"], ["nav-project.svg", "项目中心", "caret"], ["nav-review.svg", "招商考评", "caret"]] },
    { title: "平台", items: [["nav-profile.svg", "个人中心", "caret"], ["nav-push.svg", "推送中心", "caret"], ["nav-app.svg", "应用中心", "caret"]] }
  ];
  const menuItem = ([icon, label, state = ""]) => `<button class="ylt-nav-item ${state}" type="button"><span class="ylt-nav-icon" data-icon="assets/icons/${icon}" aria-hidden="true"></span><span>${label}</span>${state === "expand" ? '<b><img src="assets/icons/caret-down.svg" alt="" /></b>' : state === "caret" ? '<b><img src="assets/icons/nav-chevron.png" alt="" /></b>' : ""}</button>`;
  const nav = navGroups.map((group) => `<section class="ylt-nav-group">${group.title ? `<h3>${group.title}</h3>` : ""}${group.items.map(menuItem).join("")}${group.sub ? `<div class="ylt-subnav">${group.sub.map((item) => `<button type="button">${item}</button>`).join("")}</div>` : ""}${group.after ? group.after.map(menuItem).join("") : ""}</section>`).join("");

  /* ============ 渲染片段 ============ */
  const more = (label = "更多") => `${label}<img class="ylt-more-arrow" src="assets/icons/more-arrow.svg" alt="" />`;
  const customize = () => `自定义<img class="ylt-customize-arrow" src="assets/actions/customize-arrow.png" alt="" />`;
  /* 单元格统一：单行、不换行、超出省略；真实截断才绑定 Tooltip（见 bindTruncatedTooltips）。 */
  const cell = (text) => `<span class="ylt-cell" data-full="${escape(text)}">${escape(text)}</span>`;
  const emptyRow = (colspan, text) => `<tr class="ylt-empty-row"><td colspan="${colspan}">${text}</td></tr>`;
  /* 时间档位 Tab：Active 状态由 defaultPeriods 统一驱动，与首次绘制同源。 */
  const periodTabs = (activePeriod) => `<span class="ylt-segment-thumb" aria-hidden="true"></span>` + ["30", "90", "180"].map((period) => `<button type="button" data-period="${period}"${period === activePeriod ? ' class="active"' : ""}>近${period}天</button>`).join("");
  const focusTone = (focus) => ({ "重新提交": "blue", "33618重点": "blue", "关联风险": "red", "阶段预警": "orange", "市级重点": "green" }[focus] || "blue");
  const resultTone = (result) => ({ "审批中": "orange", "已通过": "green", "已驳回": "red" }[result] || "blue");

  const paginationMarkup = () => `<footer><span class="ylt-page-total">共计 0 条</span><div class="ylt-pagination"><div class="ylt-page-group"><button class="ylt-page-prev" type="button" aria-label="上一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button><span class="ylt-page-numbers"></span><button class="ylt-page-next" type="button" aria-label="下一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button></div><span class="ylt-page-size"><button class="ylt-page-size-trigger" type="button" aria-expanded="false">5条/页<img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><span class="ylt-page-size-menu" hidden><button type="button" data-size="5">5条/页</button><button type="button" data-size="10">10条/页</button><button type="button" data-size="20">20条/页</button></span></span><label>前往 <input class="ylt-page-jump" type="text" inputmode="numeric" value="1" aria-label="前往页码" /> 页</label></div></footer>`;
  const filterMarkup = () => `<div class="ylt-filter-popover" hidden><div class="ylt-filter-options"></div><footer><button class="ylt-filter-reset" type="button">重置</button><button class="ylt-filter-confirm" type="button">确定</button></footer></div>`;

  /* 我的审批：4 张概览卡。标题/数值/单位代码渲染；背景 = Figma 212×88 真实 PNG（最底层），
     装饰图标使用真实 52×52 PNG，文字/数值/单位作为上层 DOM。 */
  const metricCards = D.metrics.map((card) => `<article class="ylt-metric-card ${card.tone}" style="--tone:${card.color}"><img class="ylt-metric-bg" src="${card.bg}" alt="" width="212" height="88" /><img class="ylt-metric-icon" src="${card.icon}" alt="" width="52" height="52" /><span class="ylt-metric-text"><strong>${card.label}</strong><p>${card.value}<span>${card.unit}</span></p></span></article>`).join("");

  /* 我的待办分类 Tab：只渲染分类名，不再显示计数。 */
  const categoryTabs = `<span class="ylt-segment-thumb" aria-hidden="true"></span>` + D.todoCategories.map((category) => `<button class="ylt-category${category.key === "all" ? " active" : ""}" type="button" data-category="${escape(category.key)}"><span class="ylt-category-label">${category.label}</span></button>`).join("");

  const todoRow = (row) => `<tr><td>${cell(row.name)}</td><td>${cell(row.code)}</td><td>${cell(row.type)}</td><td>${cell(row.stage)}</td><td><span class="ylt-focus-tag ${focusTone(row.focus)}">${row.focus}</span></td><td>${cell(row.submittedAt)}</td><td>${cell(row.applicant)}</td><td><span class="ylt-ops"><button type="button">去审批</button><img class="ylt-more-ops" src="assets/approval/more-vertical.png" alt="" width="18" height="18" /></span></td></tr>`;
  /* 审批时间：默认态按 Figma 格式显示 MM-DD HH:mm（完整可见不省略），
     完整 YYYY/MM/DD HH:mm 保留在 data-full，继续供 Tooltip 使用。 */
  const shortTime = (time) => `${time.slice(5, 10).replace("/", "-")} ${time.slice(11)}`;
  const recordRow = (row) => `<tr><td><span class="ylt-cell" data-full="${escape(row.time)}">${escape(shortTime(row.time))}</span></td><td>${cell(row.project)}</td><td>${cell(row.type)}</td><td>${cell(row.applicant)}</td><td><span class="ylt-result ${resultTone(row.result)}">${row.result}</span></td><td>${cell(row.summary)}</td><td><button type="button">查看记录</button></td></tr>`;

  /* 右栏 4 模块 */
  const verifyList = D.verificationAlerts.map((item) => `<article><div class="ylt-verify-content"><p class="ylt-cell" data-full="${escape(item.text)}">${escape(item.text)}</p><div class="ylt-verify-meta"><span class="ylt-focus-tag ${focusTone(item.tag)}">${item.tag}</span><i class="ylt-verify-divider" aria-hidden="true"></i><time>${item.time}</time></div></div><img class="ylt-verify-arrow" src="assets/approval/verification-arrow.png" alt="" width="14" height="14" /></article>`).join("");
  const quickList = D.quickActions.map((action) => `<button type="button"><i>${action.icon ? `<img src="${action.icon}" alt="" />` : ""}</i><span>${action.label}</span></button>`).join("");
  const distributionList = (() => {
    const max = Math.max(...D.typeDistribution.map((item) => item.value));
    return D.typeDistribution.map((item) => `<li><span class="ylt-cell" data-full="${escape(item.name)}">${escape(item.name)}</span><span class="ylt-progress"><i style="width:${(item.value / max * 100).toFixed(1)}%"></i></span><b>${item.value}</b></li>`).join("");
  })();
  const dynamicList = D.latestDynamics.map((item) => `<article><span><b class="ylt-project-name" data-full="${escape(item.title)}">${escape(item.title)}</b><small>${escape(item.desc)}</small></span><time>${item.time}</time></article>`).join("");

  root.innerHTML = `
    <div class="ylt-shell">
      <header class="ylt-topbar"><div class="ylt-brand"><img class="ylt-logo" src="assets/icons/logo.svg" alt="" /><strong>产业一链通综合平台</strong></div><button class="ylt-industry" type="button"><img src="assets/icons/industry.svg" alt="" /><span>智能网联新能源汽车产业</span><img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><div class="ylt-top-actions"><label><img src="assets/top/search.png" alt="" /><input aria-label="搜索" placeholder="搜索" /></label><button type="button"><img src="assets/top/settings.png" alt="" /></button><button type="button"><img src="assets/top/notice.png" alt="" /></button><i></i><button class="ylt-user" type="button"><img src="assets/top/user-avatar.png" alt="张梨花" /><span>张梨花<small>审批经办</small></span><img class="ylt-caret" src="assets/top/user-caret.png" alt="" /></button></div></header>
      <aside class="ylt-sidebar">${nav}<button class="ylt-collapse" type="button"><img src="assets/icons/collapse.svg" alt="收起菜单" /></button></aside>
      <main class="ylt-main">
        <section class="ylt-panel ylt-approval-card">
          <div class="ylt-approval-hero-background" aria-hidden="true"><img src="assets/approval/approval-hero-bg.png" alt="" width="928" height="216" /></div>
          <header class="ylt-section-title"><h1>我的审批</h1><button type="button" class="ylt-fullscreen"><img src="assets/hero/fullscreen.png" alt="" />全屏展示</button><time>更新时间&nbsp; 2025-07-18 10:30</time></header>
          <div class="ylt-metric-row">${metricCards}</div>
          <div class="ylt-subsection-title"><h2>我的待办</h2><button type="button">${more("查看全部")}</button></div>
          <div class="ylt-todo-toolbar"><div class="ylt-category-tabs ylt-segment segment-sm">${categoryTabs}</div><label class="ylt-todo-search"><img src="assets/top/search.png" alt="" /><input type="text" placeholder="项目名称/编码" aria-label="搜索项目名称或编码" /></label></div>
          <div class="ylt-table-area">
            <div class="ylt-table-wrap"><table class="ylt-todo-table"><thead><tr><th>项目名称</th><th>项目编号</th><th>审批类型</th><th>当前阶段</th><th>关注标识 <button class="ylt-filter-trigger" type="button" aria-label="筛选关注标识" aria-expanded="false"><img class="ylt-th-caret" src="assets/icons/filter.svg" alt="" /></button></th><th>提交时间</th><th>申请单位</th><th>操作</th></tr></thead><tbody id="todo-body"></tbody></table></div>
            ${filterMarkup()}
            <span class="ylt-scroll-indicator" aria-hidden="true"></span>
          </div>
          ${paginationMarkup()}
        </section>
        <section class="ylt-chart-grid">
          <article class="ylt-panel ylt-trend"><header><h2>审批处理趋势</h2><div class="ylt-tabs ylt-segment segment-sm">${periodTabs(D.defaultPeriods.trend)}</div></header><div class="ylt-chart-plot"><div class="ylt-legend"><em>百分比(%)</em><span class="added">新增审批</span><span class="processed">已处理审批</span></div><div class="ylt-line-chart ylt-chart-svg" id="trend-chart"></div></div></article>
          <article class="ylt-panel ylt-results"><header><h2>审批结果预览</h2><div class="ylt-tabs ylt-segment segment-sm">${periodTabs(D.defaultPeriods.results)}</div></header><div class="ylt-chart-plot"><div class="ylt-bar-chart ylt-chart-svg" id="result-chart"></div></div></article>
        </section>
        <section class="ylt-panel ylt-records">
          <header><h2>最近审批记录</h2><button type="button">${more("查看全部")}</button></header>
          <div class="ylt-table-area">
            <div class="ylt-table-wrap"><table><thead><tr><th>审批时间</th><th>项目名称</th><th>审批类型</th><th>申请单位</th><th>审批结果 <button class="ylt-filter-trigger" type="button" aria-label="筛选审批结果" aria-expanded="false"><img class="ylt-th-caret" src="assets/icons/filter.svg" alt="" /></button></th><th>审批意见摘要</th><th>操作</th></tr></thead><tbody id="record-body"></tbody></table></div>
            ${filterMarkup()}
            <span class="ylt-scroll-indicator" aria-hidden="true"></span>
          </div>
          ${paginationMarkup()}
        </section>
      </main>
      <aside class="ylt-rail">
        <section class="ylt-panel ylt-verify"><header><h2>核验提醒</h2><button type="button">${more()}</button></header><div class="ylt-verify-list">${verifyList}</div></section>
        <section class="ylt-panel ylt-quick"><header><h2>快捷操作</h2><button type="button">${customize()}</button></header><div>${quickList}</div></section>
        <section class="ylt-panel ylt-distribution"><header><h2>审批类型分布</h2></header><ul>${distributionList}</ul></section>
        <section class="ylt-panel ylt-dynamic"><header><h2>最新审批动态</h2><button type="button">${more()}</button></header>${dynamicList}</section>
      </aside>
    </div>`;

  /* ============ 复用 leader：Canvas 缩放与动态高度 ============ */
  const fitCanvas = () => {
    const shell = root.querySelector(".ylt-shell");
    /* Showcase Mode 已隐藏 Sidebar，shell 实际宽度 = 1440 - 200 = 1240。
       若仍按 Full Mode 的 1440 基准缩放，内容会整体多缩一圈，右侧留下 200×scale 的空白。
       故 Showcase 以 shell 自身逻辑宽度为基准；Full Mode 保持 1440 不变。 */
    const baseWidth = shell.classList.contains("is-showcase") ? shell.offsetWidth : 1440;
    const scale = Math.min(1, root.parentElement.clientWidth / baseWidth);
    shell.style.transformOrigin = "top left";
    shell.style.transform = `scale(${scale})`;
    const canvasHeight = Math.max(CANVAS_BASE, shell.scrollHeight);
    root.style.height = `${canvasHeight * scale}px`;
  };
  fitCanvas();
  window.addEventListener("resize", fitCanvas);

  /* ============ 复用 leader：Tooltip ============ */
  const tooltip = document.createElement("div");
  tooltip.className = "ylt-tooltip";
  root.appendChild(tooltip);
  const showTip = (content, event, variant = "default") => {
    tooltip.innerHTML = content;
    tooltip.className = `ylt-tooltip visible ${variant === "text" ? "ylt-text-tooltip" : ""}`;
    tooltip.style.left = `${event.clientX + 12}px`;
    tooltip.style.top = `${Math.min(event.clientY + 14, window.innerHeight - tooltip.offsetHeight - 8)}px`;
    tooltip.style.left = `${Math.min(event.clientX + 12, window.innerWidth - tooltip.offsetWidth - 8)}px`;
  };
  const hideTip = () => tooltip.classList.remove("visible");

  /* ============ 复用 leader：真实截断判断 ============ */
  const bindTruncatedTooltips = (scope = root) => scope.querySelectorAll("[data-full]").forEach((item) => {
    if (item.dataset.tooltipBound || item.scrollWidth <= item.clientWidth) return;
    item.dataset.tooltipBound = "true";
    item.addEventListener("pointerenter", (event) => showTip(escape(item.dataset.full), event, "text"));
    item.addEventListener("pointerleave", hideTip);
  });

  /* ============ 图表：趋势（复用 leader drawTrend + 新增 Area Fill）============ */
  const chartWidth = 425;
  const chartHeight = 196;
  const pad = { left: 28, right: 8, top: 4, bottom: 24 };
  const trendHost = document.getElementById("trend-chart");
  const resultHost = document.getElementById("result-chart");
  const gridY = (value) => pad.top + (100 - value) * (chartHeight - pad.top - pad.bottom) / 100;

  const relayoutXLabels = (svg) => {
    const labels = [...svg.querySelectorAll(".ylt-x-label")].filter((label) => label.textContent);
    if (labels.length < 2) return;
    const firstWidth = labels[0].getComputedTextLength();
    const lastWidth = labels[labels.length - 1].getComputedTextLength();
    const firstCenter = pad.left + firstWidth / 2;
    const lastCenter = chartWidth - pad.right - lastWidth / 2;
    labels.forEach((label, index) => {
      const ratio = index / (labels.length - 1);
      if (index === 0) label.setAttribute("x", pad.left);
      else if (index === labels.length - 1) label.setAttribute("x", chartWidth - pad.right);
      else label.setAttribute("x", firstCenter + (lastCenter - firstCenter) * ratio);
    });
  };

  const drawTrend = (period) => {
    const values = D.trends[period];
    const points = (series) => series.map((value, index) => ({ value, x: pad.left + index * (chartWidth - pad.left - pad.right) / (series.length - 1), y: gridY(value) }));
    const added = points(values.added);
    const processed = points(values.processed);
    const stringify = (items) => items.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
    const areaStringify = (items) => `${stringify(items)} ${items[items.length - 1].x.toFixed(1)},${chartHeight - pad.bottom} ${items[0].x.toFixed(1)},${chartHeight - pad.bottom}`;
    trendHost.innerHTML = `<svg viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="审批处理趋势图"><defs><linearGradient id="ylt-area-added" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2d73fb" stop-opacity="0.28" /><stop offset="100%" stop-color="#2d73fb" stop-opacity="0" /></linearGradient><linearGradient id="ylt-area-processed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#19bd80" stop-opacity="0.24" /><stop offset="100%" stop-color="#19bd80" stop-opacity="0" /></linearGradient></defs><g class="ylt-grid">${[0, 20, 40, 60, 80, 100].map((value) => `<line x1="${pad.left}" x2="${chartWidth - pad.right}" y1="${gridY(value)}" y2="${gridY(value)}" /><text x="0" y="${gridY(value) + 4}">${value}</text>`).join("")}</g><polygon class="ylt-area added" points="${areaStringify(added)}" /><polygon class="ylt-area processed" points="${areaStringify(processed)}" /><polyline class="ylt-series added" points="${stringify(added)}" /><polyline class="ylt-series processed" points="${stringify(processed)}" />${values.labels.map((label, index) => { const anchor = index === 0 ? "start" : index === values.labels.length - 1 ? "end" : "middle"; const edge = index === 0 ? " ylt-x-label-start" : index === values.labels.length - 1 ? " ylt-x-label-end" : ""; return `<text class="ylt-x-label${edge}" text-anchor="${anchor}" x="${added[index].x}" y="${chartHeight - 5}">${label}</text><circle class="ylt-point added" data-index="${index}" cx="${added[index].x}" cy="${added[index].y}" r="4" /><circle class="ylt-point processed" data-index="${index}" cx="${processed[index].x}" cy="${processed[index].y}" r="4" />`; }).join("")}</svg>`;
    const svg = trendHost.querySelector("svg");
    relayoutXLabels(svg);
    const ns = "http://www.w3.org/2000/svg";
    const guide = document.createElementNS(ns, "line");
    guide.setAttribute("class", "ylt-trend-guide");
    guide.setAttribute("y1", pad.top);
    guide.setAttribute("y2", chartHeight - pad.bottom);
    guide.style.display = "none";
    svg.appendChild(guide);
    svg.addEventListener("pointermove", (event) => {
      const rect = svg.getBoundingClientRect();
      const x = (event.clientX - rect.left) * chartWidth / rect.width;
      const index = Math.max(0, Math.min(added.length - 1, Math.round((x - pad.left) * (added.length - 1) / (chartWidth - pad.left - pad.right))));
      guide.setAttribute("x1", added[index].x);
      guide.setAttribute("x2", added[index].x);
      guide.style.display = "";
      svg.querySelectorAll(".ylt-point").forEach((point) => point.classList.toggle("is-highlighted", Number(point.dataset.index) === index));
      showTip(`<b>${escape(values.fullLabels[index])}</b><span><i></i>新增审批　${values.added[index]}</span><span><i class="green"></i>已处理审批　${values.processed[index]}</span>`, event);
    });
    svg.addEventListener("pointerleave", () => {
      guide.style.display = "none";
      svg.querySelectorAll(".ylt-point").forEach((point) => point.classList.remove("is-highlighted"));
      hideTip();
    });
    hideTip();
  };

  /* ============ 图表：审批结果预览柱状图（新增） ============ */
  const drawBars = (period) => {
    const data = D.approvalResults[period].categories;
    const plotHeight = chartHeight - pad.top - pad.bottom;
    const max = Math.max(...data.map((item) => item.value)) * 1.2;
    const slot = (chartWidth - pad.left - pad.right) / data.length;
    const barWidth = Math.min(28, slot * 0.42);
    resultHost.innerHTML = `<svg viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="审批结果预览柱状图"><g class="ylt-grid">${[0, 0.25, 0.5, 0.75, 1].map((tick) => `<line x1="${pad.left}" x2="${chartWidth - pad.right}" y1="${pad.top + plotHeight * (1 - tick)}" y2="${pad.top + plotHeight * (1 - tick)}" /><text x="0" y="${pad.top + plotHeight * (1 - tick) + 4}">${Math.round(max * tick)}</text>`).join("")}</g>${data.map((item, index) => { const center = pad.left + slot * (index + 0.5); const height = item.value / max * plotHeight; const y = pad.top + plotHeight - height; const anchor = "middle"; const edge = ""; const labelX = center; return `<rect class="ylt-bar-band" data-index="${index}" x="${pad.left + slot * index}" y="${pad.top}" width="${slot}" height="${plotHeight}" /><rect class="ylt-bar" data-index="${index}" x="${(center - barWidth / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${height.toFixed(1)}" rx="0" /><text class="ylt-bar-value" text-anchor="middle" x="${center.toFixed(1)}" y="${(y - 6).toFixed(1)}">${item.value}</text><text class="ylt-x-label${edge}" text-anchor="${anchor}" x="${labelX.toFixed(1)}" y="${chartHeight - 5}">${item.name}</text>`; }).join("")}</svg>`;
    const svg = resultHost.querySelector("svg");
    svg.addEventListener("pointermove", (event) => {
      const rect = svg.getBoundingClientRect();
      const x = (event.clientX - rect.left) * chartWidth / rect.width;
      const index = Math.max(0, Math.min(data.length - 1, Math.floor((x - pad.left) / slot)));
      svg.querySelectorAll(".ylt-bar-band").forEach((band) => band.classList.toggle("is-active", Number(band.dataset.index) === index));
      showTip(`<b>${escape(data[index].name)}</b><span>${data[index].value}</span>`, event);
    });
    svg.addEventListener("pointerleave", () => {
      svg.querySelectorAll(".ylt-bar-band").forEach((band) => band.classList.remove("is-active"));
      hideTip();
    });
    hideTip();
  };

  /* ============ 浮层注册表：支持两张表各自独立开关，互不干扰 ============ */
  const popovers = [];
  const registerPopover = (el, trigger, close) => popovers.push({ el, trigger, close });
  document.addEventListener("pointerdown", (event) => {
    popovers.forEach(({ el, trigger, close }) => {
      if (el.hidden) return;
      if (el.contains(event.target) || trigger === event.target || trigger.contains(event.target)) return;
      close();
    });
  });
  const offsetWithin = (el, ancestor) => {
    let top = 0;
    let left = 0;
    let node = el;
    while (node && node !== ancestor) {
      top += node.offsetTop;
      left += node.offsetLeft;
      node = node.offsetParent;
    }
    return { top, left };
  };

  /* ===== 滑动指示（迁移自 Golden Reference 03 的 initSliding）=====
     结构：track › thumb › button text。坐标一律用局部布局坐标 offsetLeft / offsetWidth：
     祖先 .ylt-shell 带 transform: scale()，getBoundingClientRect 返回的是 viewport 坐标，
     写回被缩放容器内部会被二次缩放（scale 越小偏差越大）。 */
  const sliders = [];
  const syncAllSliders = () => sliders.forEach((sync) => sync());
  const initSliding = (el, xVar, widthVar, onSwitch) => {
    if (!el) return;
    const buttons = Array.from(el.querySelectorAll("button"));
    const move = () => {
      const active = el.querySelector("button.active") || buttons[0];
      el.style.setProperty(xVar, `${offsetWithin(active, el).left}px`);
      el.style.setProperty(widthVar, `${active.offsetWidth}px`);
    };
    move();
    requestAnimationFrame(() => { move(); el.classList.add("is-ready"); });
    el.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      buttons.forEach((tab) => tab.classList.toggle("active", tab === button));
      move();
      if (onSwitch) onSwitch(button.dataset.period || button.dataset.category || button.textContent.trim());
    });
    if (window.ResizeObserver) new ResizeObserver(move).observe(el);
    window.addEventListener("resize", move);
    sliders.push(move);
  };

  /* 导航图标内联（迁移自 03）：nav-*.svg 自带不透明画布瓦片且颜色烘焙在 path 上，
     <img> 形态无法随 color 变色（hover 会「文字蓝、图标不变」）。
     内联后由 CSS 隐藏画布瓦片并在 hover / active 时使用 currentColor。fetch 失败回退 <img>。 */
  const inlineNavIcons = (scope) => Promise.all(Array.from(scope.querySelectorAll(".ylt-nav-icon")).map((slot) => fetch(slot.dataset.icon)
    .then((response) => response.text())
    .then((markup) => { slot.innerHTML = markup; })
    .catch(() => { slot.innerHTML = `<img src="${slot.dataset.icon}" alt="" />`; })));

  /* 真实滚动指示条（迁移自 03）：top / height 完全由 scrollTop / scrollHeight / clientHeight 计算 */
  const indicatorUpdaters = [];
  const initScrollIndicator = (area) => {
    const wrap = area.querySelector(".ylt-table-wrap");
    const indicator = area.querySelector(".ylt-scroll-indicator");
    if (!wrap || !indicator) return;
    let timer = null;
    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = wrap;
      if (scrollHeight <= clientHeight + 1) {
        indicator.classList.remove("is-visible", "is-hover");
        return;
      }
      const track = clientHeight - 4;
      const height = Math.max(24, Math.round((clientHeight / scrollHeight) * track));
      indicator.style.height = `${height}px`;
      indicator.style.top = `${2 + Math.round((scrollTop / (scrollHeight - clientHeight)) * (track - height))}px`;
    };
    const flash = () => {
      indicator.classList.add("is-visible");
      clearTimeout(timer);
      timer = setTimeout(() => indicator.classList.remove("is-visible"), 700);
    };
    wrap.addEventListener("scroll", () => { update(); flash(); });
    wrap.addEventListener("pointerenter", () => { update(); indicator.classList.add("is-hover"); });
    wrap.addEventListener("pointerleave", () => indicator.classList.remove("is-hover"));
    update();
    indicatorUpdaters.push(update);
  };

  /* ============ 分页控制器：逻辑共享，状态与 DOM 作用域隔离 ============ */
  const createPager = ({ scope, getRows, renderBody }) => {
    const state = { page: 1, size: 5 };
    const numbers = scope.querySelector(".ylt-page-numbers");
    const prev = scope.querySelector(".ylt-page-prev");
    const next = scope.querySelector(".ylt-page-next");
    const jump = scope.querySelector(".ylt-page-jump");
    const totalText = scope.querySelector(".ylt-page-total");
    const sizeTrigger = scope.querySelector(".ylt-page-size-trigger");
    const sizeMenu = scope.querySelector(".ylt-page-size-menu");
    const closeMenu = () => {
      sizeMenu.hidden = true;
      sizeTrigger.setAttribute("aria-expanded", "false");
    };
    registerPopover(sizeMenu, sizeTrigger, closeMenu);

    const render = () => {
      const rows = getRows();
      const total = rows.length;
      const pages = P.totalPages(total, state.size);
      state.page = Math.max(1, Math.min(state.page, pages));
      totalText.textContent = `共计 ${total} 条`;
      renderBody(rows.slice((state.page - 1) * state.size, state.page * state.size));
      numbers.innerHTML = P.buildPageWindow(state.page, pages).map((item) => (item.type === "ellipsis"
        ? `<span class="ylt-page-ellipsis" aria-hidden="true">…</span>`
        : `<button class="ylt-page-number${item.value === state.page ? " active" : ""}" type="button" data-page="${item.value}">${item.value}</button>`)).join("");
      prev.disabled = state.page === 1;
      next.disabled = state.page === pages;
      jump.value = state.page;
      indicatorUpdaters.forEach((update) => update());
      fitCanvas();
    };
    const go = (page) => {
      state.page = page;
      render();
    };
    numbers.addEventListener("click", (event) => {
      const button = event.target.closest(".ylt-page-number");
      if (button) go(Number(button.dataset.page));
    });
    prev.addEventListener("click", () => {
      if (state.page > 1) go(state.page - 1);
    });
    next.addEventListener("click", () => {
      if (state.page < P.totalPages(getRows().length, state.size)) go(state.page + 1);
    });
    jump.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      const target = P.normalizeJump(event.currentTarget.value, P.totalPages(getRows().length, state.size));
      if (target) go(target);
      else event.currentTarget.value = state.page;
    });
    sizeTrigger.addEventListener("click", (event) => {
      event.stopPropagation();
      if (sizeMenu.hidden) {
        sizeMenu.hidden = false;
        sizeTrigger.setAttribute("aria-expanded", "true");
      } else {
        closeMenu();
      }
    });
    sizeMenu.addEventListener("click", (event) => {
      const option = event.target.closest("[data-size]");
      if (!option) return;
      state.size = Number(option.dataset.size);
      sizeTrigger.firstChild.nodeValue = `${state.size}条/页`;
      state.page = 1;
      render();
      closeMenu();
    });
    return { render, reset: () => { state.page = 1; render(); }, state };
  };

  /* ============ 筛选浮层：复用 leader 结构，按作用域实例化 ============ */
  const createFilter = ({ scope, options, onChange }) => {
    const trigger = scope.querySelector(".ylt-filter-trigger");
    const popover = scope.querySelector(".ylt-filter-popover");
    const area = scope.querySelector(".ylt-table-area");
    const optionsBox = popover.querySelector(".ylt-filter-options");
    let pending = new Set();
    let applied = new Set();
    const close = () => {
      popover.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      pending = new Set(applied);
      optionsBox.innerHTML = options.map((option) => `<label><input type="checkbox" value="${escape(option)}" ${pending.has(option) ? "checked" : ""} /><span>${escape(option)}</span></label>`).join("");
      popover.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      const position = offsetWithin(trigger, area);
      popover.style.top = `${position.top + trigger.offsetHeight + 6}px`;
      popover.style.right = `${Math.max(0, area.clientWidth - (position.left + trigger.offsetWidth))}px`;
    };
    registerPopover(popover, trigger, close);
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      if (popover.hidden) open();
      else close();
    });
    popover.addEventListener("click", (event) => event.stopPropagation());
    popover.querySelector(".ylt-filter-confirm").addEventListener("click", () => {
      pending = new Set([...popover.querySelectorAll("input:checked")].map((input) => input.value));
      applied = new Set(pending);
      trigger.classList.toggle("active", applied.size > 0);
      onChange(applied);
      close();
    });
    popover.querySelector(".ylt-filter-reset").addEventListener("click", () => {
      pending.clear();
      applied.clear();
      trigger.classList.remove("active");
      onChange(applied);
      close();
    });
    return { state: () => applied };
  };

  /* ============ 业务状态：两张表完全独立 ============ */
  const todoState = { category: "all", keyword: "", focus: new Set() };
  const recordState = { results: new Set() };

  const filteredTodo = () => D.todoItems.filter((row) => {
    if (todoState.category !== "all" && row.type !== todoState.category) return false;
    if (todoState.focus.size && !todoState.focus.has(row.focus)) return false;
    const keyword = todoState.keyword.trim().toLowerCase();
    if (keyword && !`${row.name} ${row.code}`.toLowerCase().includes(keyword)) return false;
    return true;
  });
  const filteredRecords = () => D.recentRecords.filter((row) => !recordState.results.size || recordState.results.has(row.result));

  const todoScope = root.querySelector(".ylt-approval-card");
  const recordScope = root.querySelector(".ylt-records");

  const todoPager = createPager({
    scope: todoScope,
    getRows: filteredTodo,
    renderBody: (rows) => {
      const body = root.querySelector("#todo-body");
      body.innerHTML = rows.length ? rows.map(todoRow).join("") : emptyRow(8, "暂无符合条件的待办事项");
      bindTruncatedTooltips(body);
    }
  });
  const recordPager = createPager({
    scope: recordScope,
    getRows: filteredRecords,
    renderBody: (rows) => {
      const body = root.querySelector("#record-body");
      body.innerHTML = rows.length ? rows.map(recordRow).join("") : emptyRow(7, "暂无符合条件的审批记录");
      bindTruncatedTooltips(body);
    }
  });

  /* 筛选结果以浮层内部 applied 状态为唯一数据源，不回读 DOM，避免确定/重置不同步。 */
  createFilter({
    scope: todoScope,
    options: D.focusOptions,
    onChange: (applied) => {
      todoState.focus = new Set(applied);
      todoPager.reset();
    }
  });
  createFilter({
    scope: recordScope,
    options: D.resultOptions,
    onChange: (applied) => {
      recordState.results = new Set(applied);
      recordPager.reset();
    }
  });

  /* ============ 交互接线 ============ */
  /* 待办分类 = Table Segment：track › thumb › button，滑块用局部 offset 坐标 */
  initSliding(root.querySelector(".ylt-category-tabs"), "--segment-x", "--segment-width", (category) => {
    todoState.category = category;
    todoPager.reset();
  });
  root.querySelector(".ylt-todo-search input").addEventListener("input", (event) => {
    todoState.keyword = event.target.value;
    todoPager.reset();
  });
  /* 图表周期 = Chart Mini Segment：沿用 flex:1 等分 + 白色 thumb，active 不改成蓝底 */
  [["#trend-chart", ".ylt-trend", drawTrend], ["#result-chart", ".ylt-results", drawBars]].forEach(([, selector, draw]) => {
    initSliding(root.querySelector(`${selector} .ylt-tabs`), "--segment-x", "--segment-width", (period) => draw(period));
  });
  /* 两处表格共用 03 的真实滚动指示条机制 */
  root.querySelectorAll(".ylt-table-area").forEach((area) => initScrollIndicator(area));
  /* 导航收起 / 展开：只切换 .ylt-shell 状态类，几何由 CSS 保证（56 = 40 + 8×2） */
  const collapseButton = root.querySelector(".ylt-collapse");
  collapseButton.setAttribute("aria-expanded", "true");
  collapseButton.addEventListener("click", () => {
    const collapsed = root.querySelector(".ylt-shell").classList.toggle("is-collapsed");
    collapseButton.setAttribute("aria-expanded", String(!collapsed));
  });
  inlineNavIcons(root.querySelector(".ylt-sidebar"));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    popovers.forEach(({ close }) => close());
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncAllSliders);
  const toggle = root.querySelector(".ylt-nav-item.expand");
  toggle.addEventListener("click", () => {
    const sub = root.querySelector(".ylt-subnav");
    const closed = sub.classList.toggle("collapsed");
    toggle.classList.toggle("closed", closed);
  });
  root.querySelector(".ylt-fullscreen").addEventListener("click", () => {
    root.requestFullscreen?.();
  });

  drawTrend(D.defaultPeriods.trend);
  drawBars(D.defaultPeriods.results);
  todoPager.render();
  recordPager.render();
  bindTruncatedTooltips();
  fitCanvas();
  /* Showcase Mode：?mode=showcase → 只隐藏 Sidebar 并释放其横向占用，业务结构不变 */
  if (new URLSearchParams(window.location.search).get("mode") === "showcase") {
    root.classList.add("is-showcase");
    root.querySelector(".ylt-shell").classList.add("is-showcase");
    fitCanvas();
  }
})();
