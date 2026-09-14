(() => {
  const root = document.getElementById("ylt-demo-root");
  const navGroups = [
    { title: "", items: [["nav-workbench.svg", "工作台", "active"]] },
    { title: "产业", items: [["nav-chain.svg", "产业链图谱"], ["nav-analysis.svg", "分析研判", "expand"]], sub: ["产业摸底", "综合研判", "区域对比", "发展规划"], after: [["nav-monitor.svg", "运行监测", "caret"], ["nav-collaboration.svg", "链企协同", "caret"]] },
    { title: "招商", items: [["nav-investment.svg", "强链补链", "caret"], ["nav-project.svg", "项目中心", "caret"], ["nav-review.svg", "招商考评", "caret"]] },
    { title: "平台", items: [["nav-profile.svg", "个人中心", "caret"], ["nav-push.svg", "推送中心", "caret"], ["nav-app.svg", "应用中心", "caret"]] }
  ];
  const stageCards = [
    ["策划", "16", "#2d73fb", "stage-planning-background.png", "stage-planning-icon.svg", "blue"],
    ["储备", "12", "#2d73fb", "stage-reserve-background.png", "stage-reserve-icon.svg", "blue"],
    ["签约", "8", "#ff951b", "stage-sign-background.png", "stage-sign-icon.svg", "orange"],
    ["开工", "6", "#ff951b", "stage-start-background.png", "stage-start-icon.png", "approved"],
    ["投产", "8", "#19bd80", "stage-production-background.png", "stage-production-icon.svg", "green"]
  ];
  const projectColumns = [
    { title: "待我处理", count: 27, tone: "blue", rows: [["博奥智能座舱系统集成项目", "退回修改", "签约阶段", "状态变更申请", "今天09:40"], ["新能源充电配套产业园项目", "待补充", "策划阶段", "补充资料", "昨天16:24"], ["动力电池西南生产中心项目", "阶段填报", "储备项目", "项目调度确认", "2025/07/22"], ["西部智能网联汽车整车基地项目", "调度反馈", "签约项目", "项目提及审核", "2025/07/11"], ["汽车芯片研发与制造项目", "调度反馈", "策划项目", "项目提及审核", "2025/07/11"]] },
    { title: "协同处理中", count: 18, tone: "orange", rows: [["汽车芯片研发与制造项目", "处室审批中", "签约阶段", "等待区县反馈", "2025/07/16"], ["智能座舱系统集成项目", "招商处审批中", "策划阶段", "等待处室审批", "2025/07/18"], ["高端连接器生产基地项目", "调度处理中", "储备项目", "等待企业回复", "2025/07/24"], ["动力电池材料一体化项目", "提级处理中", "储备项目", "等待资料审核", "2025/08/11"], ["新能源汽车配套产业园", "待反馈", "签约阶段", "等待提级材料审核", "2025/08/11"]] },
    { title: "风险与阻塞", count: 5, tone: "red", rows: [["博奥智能座舱系统集成项目", "项目异常", "开工阶段", "企业资金到位风险", "今天09:40"], ["新能源充电配套产业园项目", "关联风险", "签约阶段", "土地指标未实", "2025/07/22"], ["动力电池西南生产中心项目", "阶段阻塞", "储备阶段", "方案审批延迟", "2025/08/04"], ["西部智能网联汽车整车基地项目", "推进滞后", "策划阶段", "可研资料未完善", "2025/08/08"], ["汽车电子芯片项目", "资料缺失", "开工阶段", "可研资料未完善", "2025/08/08"]] }
  ];
  const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
  const menuItem = ([icon, label, state = ""]) => `<button class="ylt-nav-item ${state}" type="button"><span class="ylt-nav-icon" data-icon="assets/icons/${icon}" aria-hidden="true"></span><span>${label}</span>${state === "expand" ? '<b><img src="assets/icons/caret-down.svg" alt="" /></b>' : state === "caret" ? '<b><img src="assets/icons/nav-chevron.png" alt="" /></b>' : ""}</button>`;
  const nav = navGroups.map((group) => `<section class="ylt-nav-group">${group.title ? `<h3>${group.title}</h3>` : ""}${group.items.map(menuItem).join("")}${group.sub ? `<div class="ylt-subnav">${group.sub.map((item) => `<button type="button">${item}</button>`).join("")}</div>` : ""}${group.after ? group.after.map(menuItem).join("") : ""}</section>`).join("");
  const stages = stageCards.map(([name, value, color, background, icon, iconTone]) => `<article class="ylt-stage-card" style="--stage:${color}"><img class="ylt-stage-background" src="assets/stage/${background}" alt="" /><div class="ylt-stage-icon ${iconTone === "approved" ? "ylt-approved-stage-icon" : `ylt-figma-stage-icon ${iconTone}`} "><img src="assets/stage/${icon}" alt="" /></div><div><strong>${name}</strong><p>${value}<span>项</span></p></div><i></i></article>`).join("");
  const more = (label = "更多") => `${label}<img class="ylt-more-arrow" src="assets/icons/more-arrow.svg" alt="" />`;
  const customize = () => `自定义<img class="ylt-customize-arrow" src="assets/actions/customize-arrow.png" alt="" />`;
  const projectName = (name, className = "") => `<span class="ylt-project-name ${className}" data-full="${escape(name)}">${name}</span>`;
  const lists = projectColumns.map((column) => `<article class="ylt-project-list ${column.tone}"><header><div><strong>${column.title}</strong><em>${column.count}</em></div><button type="button">${more()}</button></header><div class="ylt-list-rows">${column.rows.map(([name, tag, stage, detail, date]) => `<div class="ylt-project-row"><div>${projectName(name)}<span class="ylt-tag">${tag}</span></div><div><span>${stage}</span><i></i><span>${detail}</span><time>${date}</time></div></div>`).join("")}</div></article>`).join("");
  const statusRows = YLT_DATA.status.map((item) => `<li><span style="--dot:${item.color}">${item.name}</span><b>${item.percent}%</b><em>${item.count}</em></li>`).join("");
  const renderRecordRows = (rows) => rows.length ? rows.map((row) => `<tr><td>${row.time}</td><td>${projectName(row.project, "ylt-record-project")}</td><td>${row.task}</td><td>${row.stage}</td><td><span class="ylt-result ${row.statusTone}">${row.status}</span></td><td><button type="button">查看记录</button></td></tr>`).join("") : `<tr class="ylt-empty-row"><td colspan="6">暂无符合条件的项目经办记录</td></tr>`;
  const tableRows = renderRecordRows(YLT_DATA.records[0]);
  root.innerHTML = `
    <div class="ylt-shell">
      <header class="ylt-topbar"><div class="ylt-brand"><img class="ylt-logo" src="assets/icons/logo.svg" alt="" /><strong>产业一链通综合平台</strong></div><button class="ylt-industry" type="button"><img src="assets/icons/industry.svg" alt="" /><span>智能网联新能源汽车产业</span><img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><div class="ylt-top-actions"><label><img src="assets/top/search.png" alt="" /><input aria-label="搜索" placeholder="搜索" /></label><button type="button"><img src="assets/top/settings.png" alt="" /></button><button type="button"><img src="assets/top/notice.png" alt="" /></button><i></i><button class="ylt-user" type="button"><img src="assets/top/user-avatar.png" alt="张梨花" /><span>张梨花<small>项目经办</small></span><img class="ylt-caret" src="assets/top/user-caret.png" alt="" /></button></div></header>
      <aside class="ylt-sidebar">${nav}<button class="ylt-collapse" type="button"><img src="assets/icons/collapse.svg" alt="收起菜单" /></button></aside>
      <main class="ylt-main">
        <section class="ylt-hero ylt-panel"><div class="ylt-hero-background" aria-hidden="true"><img class="ylt-hero-decoration" src="assets/backgrounds/project-cycle-decoration.png" alt="" /></div><header class="ylt-section-title"><h1>项目全周期预览</h1><button type="button" class="ylt-fullscreen"><img src="assets/hero/fullscreen.png" alt="" />全屏展示</button><time>更新时间&nbsp; 2025-07-18 10:30</time></header><div class="ylt-stage-row">${stages}</div><div class="ylt-subsection-title"><h2>项目推进</h2><button type="button">${more("查看全部")}</button></div><div class="ylt-project-lists">${lists}</div></section>
        <section class="ylt-chart-grid"><article class="ylt-panel ylt-trend"><header><h2>项目推进趋势</h2><div class="ylt-tabs ylt-segment segment-sm"><span class="ylt-segment-thumb" aria-hidden="true"></span><button class="active" type="button" data-period="30">近30天</button><button type="button" data-period="90">近90天</button><button type="button" data-period="180">近180天</button></div></header><div class="ylt-legend"><em>项目(数)</em><span class="complete">完成阶段推进项目</span><span class="blocked">新增异常/阻塞项目</span></div><div class="ylt-line-chart" id="line-chart"></div></article><article class="ylt-panel ylt-status"><header><h2>项目状态概览</h2><time>2025/12/28 09:00 更新</time></header><div class="ylt-status-body"><div class="ylt-status-total"><p>总项目 <b>50</b> 个</p><ul>${statusRows}</ul></div><div class="ylt-donut" id="donut-chart"></div></div></article></section>
        <section class="ylt-panel ylt-records"><header><h2>最近项目经办记录</h2><button type="button">${more("查看全部")}</button></header><div class="ylt-table-area"><div class="ylt-table-wrap"><table><thead><tr><th>经办时间</th><th>项目名称</th><th>经办事项</th><th>当前阶段</th><th>处理结果 <button class="ylt-filter-trigger" type="button" aria-label="筛选处理结果" aria-expanded="false"><img class="ylt-th-caret" src="assets/icons/filter.svg" alt="" /></button></th><th>操作</th></tr></thead><tbody id="record-body">${tableRows}</tbody></table></div><div class="ylt-filter-popover" id="result-filter" hidden><div class="ylt-filter-options"></div><footer><button class="ylt-filter-reset" type="button">重置</button><button class="ylt-filter-confirm" type="button">确定</button></footer></div><span class="ylt-scroll-indicator" aria-hidden="true"></span></div><footer><span class="ylt-page-total">共计 127 条</span><div class="ylt-pagination"><div class="ylt-page-group"><button class="ylt-page-prev" type="button" aria-label="上一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button><span class="ylt-page-numbers"></span><button class="ylt-page-next" type="button" aria-label="下一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button></div><span class="ylt-page-size"><button class="ylt-page-size-trigger" type="button" aria-expanded="false">5条/页<img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><span class="ylt-page-size-menu" hidden><button type="button" data-size="5">5条/页</button><button type="button" data-size="10">10条/页</button><button type="button" data-size="20">20条/页</button></span></span><label>前往 <input class="ylt-page-jump" type="text" inputmode="numeric" value="1" aria-label="前往页码" /> 页</label></div></footer></section>
      </main>
      <aside class="ylt-rail"><section class="ylt-panel"><header><h2>常用视图</h2><button type="button">${more()}</button></header><div class="ylt-view-list">${[["view-all-projects.png", "全部项目", "134"], ["view-city-key-projects.png", "市级重点项目", "27"], ["view-33618-projects.png", "33618重点项目", "32"], ["view-risk-projects.png", "存在风险项目", "11"], ["view-pending-approval.png", "待审批项目", "64"]].map(([icon, name, count]) => `<button type="button"><span><img src="assets/views/${icon}" alt="" />${name}</span><b>${count}<img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></b></button>`).join("")}</div></section><section class="ylt-panel ylt-quick"><header><h2>快捷操作</h2><button type="button">${customize()}</button></header><div>${[["action-create-project.png", "新建项目"], ["action-project-entry.png", "项目补录"], ["action-save-draft.png", "暂存项目"]].map(([icon, label]) => `<button type="button"><i><img src="assets/actions/${icon}" alt="" /></i><span>${label}</span></button>`).join("")}</div></section><section class="ylt-panel ylt-dynamic"><header><h2>最新项目动态</h2><button type="button">${more()}</button></header>${[["#19bd80", "新能源汽车零部件产业园项目", "企业完成补充资料提交", "10分钟前"], ["#2d73fb", "动力电池西南生产中心项目", "处已完成项目调度确认", "32分钟前"], ["#ff9f32", "博奥智能座舱系统集成项目", "提交状态变更申请", "1小时前"], ["#2d73fb", "西部智能网联汽车整车基地项目", "项目提级已通过", "昨天16:20"]].map(([color, title, desc, time]) => `<article><i style="--dot:${color}"></i><span><b class="ylt-project-name" data-full="${escape(title)}">${title}</b><small>${desc}</small></span><time>${time}</time></article>`).join("")}</section></aside>
    </div>`;
  const fitCanvas = () => {
    const shell = root.querySelector(".ylt-shell");
    /* Showcase Mode 已隐藏 Sidebar，shell 实际宽度 = 1440 - 200 = 1240。
       若仍按 Full Mode 的 1440 基准缩放，内容会整体多缩一圈，右侧留下 200×scale 的空白。
       故 Showcase 以 shell 自身逻辑宽度为基准；Full Mode 保持 1440 不变。 */
    const baseWidth = shell.classList.contains("is-showcase") ? shell.offsetWidth : 1440;
    const scale = Math.min(1, root.parentElement.clientWidth / baseWidth);
    shell.style.transformOrigin = "top left";
    shell.style.transform = `scale(${scale})`;
    const canvasHeight = Math.max(1446, shell.scrollHeight);
    root.style.height = `${canvasHeight * scale}px`;
  };
  fitCanvas();
  window.addEventListener("resize", fitCanvas);
  const chartWidth = 425; const chartHeight = 196;
  const pad = { left: 28, right: 8, top: 4, bottom: 24 };
  const donut = document.getElementById("donut-chart");
  const tooltip = document.createElement("div");
  tooltip.className = "ylt-tooltip";
  root.appendChild(tooltip);
  const showTip = (content, event, variant = "default") => { tooltip.innerHTML = content; tooltip.className = `ylt-tooltip visible ${variant === "text" ? "ylt-text-tooltip" : ""}`; tooltip.style.left = `${event.clientX + 12}px`; tooltip.style.top = `${Math.min(event.clientY + 14, window.innerHeight - tooltip.offsetHeight - 8)}px`; tooltip.style.left = `${Math.min(event.clientX + 12, window.innerWidth - tooltip.offsetWidth - 8)}px`; };
  const hideTip = () => tooltip.classList.remove("visible");
  const drawTrend = (period) => {
    const values = YLT_DATA.trends[period];
    const points = (series) => series.map((value, index) => ({ value, x: pad.left + index * (chartWidth - pad.left - pad.right) / (series.length - 1), y: pad.top + (100 - value) * (chartHeight - pad.top - pad.bottom) / 100 }));
    const blue = points(values.completed); const orange = points(values.blocked);
    const stringify = (items) => items.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
    /* 面积路径：折线点 + 收尾到基线闭合（与 02 审批处理趋势同一实现） */
    const areaStringify = (items) => `${stringify(items)} ${items[items.length - 1].x.toFixed(1)},${chartHeight - pad.bottom} ${items[0].x.toFixed(1)},${chartHeight - pad.bottom}`;
    document.getElementById("line-chart").innerHTML = `<svg viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="项目推进趋势图"><defs><linearGradient id="ylt-area-completed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2d73fb" stop-opacity="0.28" /><stop offset="100%" stop-color="#2d73fb" stop-opacity="0" /></linearGradient><linearGradient id="ylt-area-blocked" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff7d00" stop-opacity="0.24" /><stop offset="100%" stop-color="#ff7d00" stop-opacity="0" /></linearGradient></defs><g class="ylt-grid">${[0,20,40,60,80,100].map((value) => `<line x1="${pad.left}" x2="${chartWidth - pad.right}" y1="${pad.top + (100 - value) * (chartHeight - pad.top - pad.bottom) / 100}" y2="${pad.top + (100 - value) * (chartHeight - pad.top - pad.bottom) / 100}" /><text x="0" y="${pad.top + (100 - value) * (chartHeight - pad.top - pad.bottom) / 100 + 4}">${value}</text>`).join("")}</g><polygon class="ylt-area completed" points="${areaStringify(blue)}"/><polygon class="ylt-area blocked" points="${areaStringify(orange)}"/><polyline class="ylt-series completed" points="${stringify(blue)}"/><polyline class="ylt-series blocked" points="${stringify(orange)}"/>${values.labels.map((label, index) => { const anchor = index === 0 ? "start" : index === values.labels.length - 1 ? "end" : "middle"; const edgeClass = index === 0 ? " ylt-x-label-start" : index === values.labels.length - 1 ? " ylt-x-label-end" : ""; return `<text class="ylt-x-label${edgeClass}" text-anchor="${anchor}" x="${blue[index].x}" y="${chartHeight - 5}">${index % 2 === 0 ? label : ""}</text><circle class="ylt-point completed" data-index="${index}" cx="${blue[index].x}" cy="${blue[index].y}" r="4"/><circle class="ylt-point blocked" data-index="${index}" cx="${orange[index].x}" cy="${orange[index].y}" r="4"/>`; }).join("")}</svg>`;
    const svg = root.querySelector("#line-chart svg");
    const visibleLabels = [...svg.querySelectorAll(".ylt-x-label")].filter((label) => label.textContent);
    if (visibleLabels.length > 1) {
      const firstWidth = visibleLabels[0].getComputedTextLength();
      const lastWidth = visibleLabels.at(-1).getComputedTextLength();
      const firstCenter = pad.left + firstWidth / 2;
      const lastCenter = chartWidth - pad.right - lastWidth / 2;
      visibleLabels.forEach((label, index) => {
        const ratio = index / (visibleLabels.length - 1);
        if (index === 0) label.setAttribute("x", pad.left);
        else if (index === visibleLabels.length - 1) label.setAttribute("x", chartWidth - pad.right);
        else label.setAttribute("x", firstCenter + (lastCenter - firstCenter) * ratio);
      });
    }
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
      const index = Math.max(0, Math.min(blue.length - 1, Math.round((x - pad.left) * (blue.length - 1) / (chartWidth - pad.left - pad.right))));
      guide.setAttribute("x1", blue[index].x);
      guide.setAttribute("x2", blue[index].x);
      guide.style.display = "";
      svg.querySelectorAll(".ylt-point").forEach(point => point.classList.toggle("is-highlighted", Number(point.dataset.index) === index));
      tooltip.classList.remove("ylt-donut-tip");
      showTip(`<b>${escape(values.labels[index])}</b><span><i></i>完成阶段推进项目　${values.completed[index]}</span><span><i class="orange"></i>新增异常/阻塞项目　${values.blocked[index]}</span>`, event);
    });
    svg.addEventListener("pointerleave", () => {
      guide.style.display = "none";
      svg.querySelectorAll(".ylt-point").forEach(point => point.classList.remove("is-highlighted"));
      hideTip();
    });
    hideTip();
  };
  const records = YLT_DATA.records.flat();
  const statusOptions = [...new Set(records.map(({ status }) => status))];
  let recordPage = 0;
  let pageSize = 5;
  let appliedStatuses = new Set();
  let pendingStatuses = new Set();
  const filteredRecordPages = () => {
    const visible = appliedStatuses.size ? records.filter(({ status }) => appliedStatuses.has(status)) : records;
    return Array.from({ length: Math.max(1, Math.ceil(visible.length / pageSize)) }, (_, index) => visible.slice(index * pageSize, index * pageSize + pageSize));
  };
  const bindTruncatedTooltips = (scope = root) => scope.querySelectorAll("[data-full]").forEach((item) => {
    if (item.dataset.tooltipBound || item.scrollWidth <= item.clientWidth) return;
    item.dataset.tooltipBound = "true";
    item.addEventListener("pointerenter", (event) => showTip(escape(item.dataset.full), event, "text"));
    item.addEventListener("pointerleave", hideTip);
  });
  const P = window.YLT_PAGINATION;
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

  /* ===== 滑动指示（迁移自 03 / 02）：track › thumb › button text =====
     坐标一律用局部布局坐标 offsetLeft / offsetWidth：祖先 .ylt-shell 带 transform:scale()，
     getBoundingClientRect 返回 viewport 坐标，写回被缩放容器内部会被二次缩放。 */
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
      if (onSwitch) onSwitch(button.dataset.period || button.textContent.trim());
    });
    if (window.ResizeObserver) new ResizeObserver(move).observe(el);
    window.addEventListener("resize", move);
    sliders.push(move);
  };

  /* 导航图标内联（迁移自 03 / 02）：nav-*.svg 自带不透明画布瓦片且颜色烘焙在 path 上，
     <img> 形态无法随 color 变色；内联后隐藏画布瓦片并在 hover / active 时用 currentColor。 */
  const inlineNavIcons = (scope) => Promise.all(Array.from(scope.querySelectorAll(".ylt-nav-icon")).map((slot) => fetch(slot.dataset.icon)
    .then((response) => response.text())
    .then((markup) => { slot.innerHTML = markup; })
    .catch(() => { slot.innerHTML = `<img src="${slot.dataset.icon}" alt="" />`; })));

  /* 真实滚动指示条（迁移自 03 / 02）：top / height 由 scrollTop / scrollHeight / clientHeight 计算 */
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

  const drawRecords = (page = recordPage) => {
    const pages = filteredRecordPages();
    const total = pages.length;
    recordPage = Math.max(0, Math.min(page, total - 1));
    const body = document.getElementById("record-body");
    body.innerHTML = renderRecordRows(pages[recordPage]);
    bindTruncatedTooltips(body);
    /* 页码由统一 pagination.js 的 buildPageWindow 生成，省略号为真实 .ylt-page-ellipsis DOM */
    root.querySelector(".ylt-page-numbers").innerHTML = P.buildPageWindow(recordPage + 1, total).map((item) => (item.type === "ellipsis"
      ? `<span class="ylt-page-ellipsis" aria-hidden="true">•••</span>`
      : `<button class="ylt-page-number ${item.value - 1 === recordPage ? "active" : ""}" type="button" data-page="${item.value - 1}">${item.value}</button>`)).join("");
    root.querySelector(".ylt-page-prev").disabled = recordPage === 0;
    root.querySelector(".ylt-page-next").disabled = recordPage === total - 1;
    root.querySelector(".ylt-page-jump").value = recordPage + 1;
    indicatorUpdaters.forEach((update) => update());
    fitCanvas();
  };
  const drawDonut = (active = null) => {
    const muted = (item, index) => active === null || active === index ? item.color : "#dfe5ee";
    const colors = YLT_DATA.status.map(muted);
    donut.innerHTML = `<div class="ylt-donut-ring" data-active="${active ?? ""}" style="background:conic-gradient(white 0deg 1deg, ${colors[1]} 1deg 143deg, white 143deg 145deg, ${colors[2]} 145deg 215deg, white 215deg 217deg, ${colors[0]} 217deg 323deg, white 323deg 325deg, ${colors[3]} 325deg 359deg, white 359deg 360deg)"><div></div></div>`;
  };
  const filterPopover = root.querySelector("#result-filter");
  const filterTrigger = root.querySelector(".ylt-filter-trigger");
  const pageSizeMenu = root.querySelector(".ylt-page-size-menu");
  const pageSizeTrigger = root.querySelector(".ylt-page-size-trigger");
  const renderFilterOptions = () => {
    filterPopover.querySelector(".ylt-filter-options").innerHTML = statusOptions.map((status) => `<label><input type="checkbox" value="${escape(status)}" ${pendingStatuses.has(status) ? "checked" : ""} /><span>${status}</span></label>`).join("");
  };
  const closeFilter = () => { filterPopover.hidden = true; filterTrigger.setAttribute("aria-expanded", "false"); };
  /* 以 trigger 为局部锚点：offsetWithin + trigger.offsetWidth/offsetHeight，
     不使用经过 scale 的 viewport rect 写回内部坐标 */
  const anchorFilter = () => {
    const area = root.querySelector(".ylt-table-area");
    const position = offsetWithin(filterTrigger, area);
    filterPopover.style.top = `${position.top + filterTrigger.offsetHeight + 6}px`;
    filterPopover.style.right = `${Math.max(0, area.clientWidth - (position.left + filterTrigger.offsetWidth))}px`;
  };
  const openFilter = () => { pendingStatuses = new Set(appliedStatuses); renderFilterOptions(); filterPopover.hidden = false; filterTrigger.setAttribute("aria-expanded", "true"); anchorFilter(); };
  const closePageSize = () => { pageSizeMenu.hidden = true; pageSizeTrigger.setAttribute("aria-expanded", "false"); };
  const openPageSize = () => { pageSizeMenu.hidden = false; pageSizeTrigger.setAttribute("aria-expanded", "true"); };
  drawTrend("30");
  drawDonut();
  /* 图表周期 = Chart Mini Segment：flex:1 等分 + 白色 thumb，active 不改成蓝底 */
  initSliding(root.querySelector(".ylt-tabs"), "--segment-x", "--segment-width", (period) => drawTrend(period));
  initScrollIndicator(root.querySelector(".ylt-table-area"));
  const toggle = document.querySelector(".ylt-nav-item.expand");
  toggle.addEventListener("click", () => { const sub = root.querySelector(".ylt-subnav"); const closed = sub.classList.toggle("collapsed"); toggle.classList.toggle("closed", closed); });
  bindTruncatedTooltips();
  const showDonutTip = (status, index, event) => { drawDonut(index); showTip(`<span><i style="background:${status.color}"></i>${status.name}</span><b>${status.count} 个　${status.percent}%</b>`, event); tooltip.classList.add("ylt-donut-tip"); };
  root.querySelectorAll(".ylt-status-total li").forEach((item, index) => { item.addEventListener("pointerenter", (event) => showDonutTip(YLT_DATA.status[index], index, event)); item.addEventListener("pointerleave", () => { drawDonut(); hideTip(); }); });
  donut.addEventListener("pointermove", (event) => { const rect = donut.querySelector(".ylt-donut-ring").getBoundingClientRect(); const dx = event.clientX - (rect.left + rect.width / 2); const dy = event.clientY - (rect.top + rect.height / 2); const radius = Math.hypot(dx, dy) * 164 / rect.width; if (radius < 50 || radius > 82) { drawDonut(); hideTip(); return; } const degree = (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360; const index = degree < 144 ? 1 : degree < 216 ? 2 : degree < 324 ? 0 : 3; showDonutTip(YLT_DATA.status[index], index, event); });
  donut.addEventListener("pointerleave", () => { drawDonut(); hideTip(); });
  /* 打开新浮层前先关闭另一个，避免两个 popover 同时存在 */
  filterTrigger.addEventListener("click", (event) => { event.stopPropagation(); const opening = filterPopover.hidden; closePageSize(); if (opening) openFilter(); else closeFilter(); });
  filterPopover.addEventListener("click", (event) => event.stopPropagation());
  filterPopover.querySelector(".ylt-filter-confirm").addEventListener("click", () => {
    pendingStatuses = new Set([...filterPopover.querySelectorAll("input:checked")].map((input) => input.value));
    appliedStatuses = new Set(pendingStatuses);
    filterTrigger.classList.toggle("active", appliedStatuses.size > 0);
    recordPage = 0;
    drawRecords();
    closeFilter();
  });
  filterPopover.querySelector(".ylt-filter-reset").addEventListener("click", () => {
    pendingStatuses.clear();
    appliedStatuses.clear();
    filterTrigger.classList.remove("active");
    recordPage = 0;
    drawRecords();
    closeFilter();
  });
  pageSizeTrigger.addEventListener("click", (event) => { event.stopPropagation(); const opening = pageSizeMenu.hidden; closeFilter(); if (opening) openPageSize(); else closePageSize(); });
  pageSizeMenu.addEventListener("click", (event) => {
    const option = event.target.closest("[data-size]");
    if (!option) return;
    pageSize = Number(option.dataset.size);
    pageSizeTrigger.firstChild.nodeValue = `${pageSize}条/页`;
    recordPage = 0;
    drawRecords();
    closePageSize();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!filterPopover.hidden && !filterPopover.contains(event.target) && event.target !== filterTrigger && !filterTrigger.contains(event.target)) closeFilter();
    if (!pageSizeMenu.hidden && !pageSizeMenu.contains(event.target) && event.target !== pageSizeTrigger && !pageSizeTrigger.contains(event.target)) closePageSize();
  });
  root.querySelector(".ylt-page-numbers").addEventListener("click", (event) => {
    const page = event.target.closest(".ylt-page-number");
    if (page) drawRecords(Number(page.dataset.page));
  });
  root.querySelector(".ylt-page-prev").addEventListener("click", () => drawRecords(recordPage - 1));
  root.querySelector(".ylt-page-next").addEventListener("click", () => drawRecords(recordPage + 1));
  root.querySelector(".ylt-page-jump").addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const target = P.normalizeJump(event.currentTarget.value, filteredRecordPages().length);
    if (target) drawRecords(target - 1);
    else event.currentTarget.value = recordPage + 1;
  });
  drawRecords();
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
    closeFilter();
    closePageSize();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncAllSliders);
  document.querySelector(".ylt-fullscreen").addEventListener("click", () => { root.requestFullscreen?.(); });
  /* Showcase Mode：?mode=showcase → 只隐藏 Sidebar 并释放其横向占用，业务结构不变 */
  if (new URLSearchParams(window.location.search).get("mode") === "showcase") {
    root.classList.add("is-showcase");
    root.querySelector(".ylt-shell").classList.add("is-showcase");
    fitCanvas();
  }
})();
