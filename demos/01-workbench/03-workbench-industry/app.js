/* 03 产业处工作台｜完整页面
   2:1097 顶部综合模块 / 2:1448 风险表格 / 2:1574 趋势图区 / 2:1876 重点项目表 / 2:1992 右侧栏 */
(() => {
  const root = document.getElementById('ylt-demo-root');
  const D = window.YLT_INDUSTRY_DATA;
  const P = window.YLT_PAGINATION;
  const CANVAS_WIDTH = 1440;
  const CANVAS_BASE_HEIGHT = 1657;

  const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));

  /* ===== 左侧导航 ===== */
  const navGroups = [
    { title: '', items: [['nav-workbench.svg', '工作台', 'active']] },
    { title: '产业', items: [['nav-chain.svg', '产业链图谱'], ['nav-analysis.svg', '分析研判', 'expand']], sub: ['产业摸底', '综合研判', '区域对比', '发展规划'], after: [['nav-monitor.svg', '运行监测', 'caret'], ['nav-collaboration.svg', '链企协同', 'caret']] },
    { title: '招商', items: [['nav-investment.svg', '强链补链', 'caret'], ['nav-project.svg', '项目中心', 'caret'], ['nav-review.svg', '招商考评', 'caret']] },
    { title: '平台', items: [['nav-profile.svg', '个人中心', 'caret'], ['nav-push.svg', '推送中心', 'caret'], ['nav-app.svg', '应用中心', 'caret']] }
  ];
  const menuItem = ([icon, label, state = '']) => `<button class="ylt-nav-item ${state}" type="button"><span class="ylt-nav-icon" data-icon="assets/icons/${icon}" aria-hidden="true"></span><span>${label}</span>${state === 'expand' ? '<b><img src="assets/icons/caret-down.svg" alt="" /></b>' : state === 'caret' ? '<b><img src="assets/icons/nav-chevron.png" alt="" /></b>' : ''}</button>`;
  const nav = navGroups.map((group) => `<section class="ylt-nav-group">${group.title ? `<h3>${group.title}</h3>` : ''}${group.items.map(menuItem).join('')}${group.sub ? `<div class="ylt-subnav">${group.sub.map((item) => `<button type="button">${item}</button>`).join('')}</div>` : ''}${group.after ? group.after.map(menuItem).join('') : ''}</section>`).join('');
  /* 导航图标内联：nav-*.svg 自带不透明画布瓦片且颜色烘焙在 path 上，
     <img> 形态无法随 color 变色（hover 时会出现「文字蓝、图标不变」）。
     内联后由 CSS 隐藏画布瓦片并在 hover / active 时接管 fill / stroke。
     fetch 失败（file:// 直开）时回退为原 <img>，外观与改动前一致。 */
  const inlineNavIcons = (scope) => Promise.all([...scope.querySelectorAll('.ylt-nav-icon')].map((slot) => fetch(slot.dataset.icon)
    .then((response) => response.text())
    .then((markup) => { slot.innerHTML = markup; })
    .catch(() => { slot.innerHTML = `<img src="${slot.dataset.icon}" alt="" />`; })));

  /* 胶囊 Segment：track 内一个真实 thumb，按 button 的 offsetLeft / offsetWidth 滑动 */
  const segment = (list, className) => `<div class="${className} ylt-segment"><span class="ylt-segment-thumb" aria-hidden="true"></span>${list.map((tab) => `<button class="${tab.active ? 'active' : ''}" type="button">${tab.text}</button>`).join('')}</div>`;
  /* underline Tab：容器底部 1px 分割线 + 独立滑动下划线 */
  /* 文字包一层真实 <span>：按钮固定 84px 时，下划线按该 span 的实际宽度与位置定位 */
  const underlineTabs = (list) => `<div class="ylt-underline-tabs">${list.map((tab) => `<button class="${tab.active ? 'active' : ''}" type="button"><span>${tab.text}</span></button>`).join('')}<span class="ylt-underline-indicator" aria-hidden="true"></span></div>`;


  /* ===== 2:1097 顶部综合模块 ===== */
  /* 卡片只渲染「Figma 完整底板」+ 动态文本；右上角淡色装饰已包含在底板内，不再叠加独立 icon */
  const metricCard = ({ tone, bg, title, value, unit, deltas }) => `<article class="ylt-metric-card tone-${tone}"><img class="ylt-metric-bg" src="assets/industry/${bg}" alt="" /><div class="ylt-metric-text"><h3>${title}</h3><p class="ylt-metric-value">${value}<span>${unit}</span></p><dl class="ylt-metric-deltas">${deltas.map((item) => `<div class="ylt-metric-delta"><dt>${item.label}</dt><dd class="${item.dir}">${item.text}<img src="assets/industry/delta-${item.dir}.svg" alt="" /></dd></div>`).join('')}</dl></div></article>`;
  const blocksOf = (item) => Array.from({ length: item.blocks.total }, (_, index) => index < item.blocks.full
    ? '<i class="ylt-block full"></i>'
    : index === item.blocks.full
      ? `<i class="ylt-block partial" style="--fill:${item.blocks.partial}px"><span></span></i>`
      : '<i class="ylt-block"></i>').join('');
  const landingRow = (item) => `<div class="ylt-landing-row ${item.row}"><span class="ylt-landing-name">${item.name}</span><div class="ylt-landing-blocks">${blocksOf(item)}</div><span class="ylt-landing-percent">${item.percent}</span><span class="ylt-landing-target">${item.target}</span><span class="ylt-landing-delta"><span>同比</span><span class="${item.delta.dir}">${item.delta.text}</span><img src="assets/industry/delta-${item.delta.dir}.svg" alt="" /></span><span class="ylt-landing-tag tag-${item.tag.type}"><i></i>${item.tag.text}</span></div>`;
  /* 招商落地指标：按 Tab 取对应模拟数据，切页时整块重绘 */
  const landingBody = (tab) => D.landingByTab[tab].map((item, index) => `${index ? '<div class="ylt-landing-divider"></div>' : ''}${landingRow(item)}`).join('');

  /* ===== 表格 shell（2:1448 与 2:1876 共用） ===== */
  const tableCols = (columns) => `<colgroup>${columns.map((column) => `<col style="width:${column.width}px" />`).join('')}</colgroup>`;
  const tableHead = (columns) => columns.map((column) => `<th>${column.title}${column.filter ? `<button class="ylt-filter-trigger" type="button" data-filter="${column.key}" aria-label="筛选${column.title}" aria-expanded="false"><img src="assets/icons/filter.svg" alt="" /></button>` : ''}</th>`).join('');
  const pagerRow = (pageSize) => `<div class="ylt-pagination-row"><span class="ylt-page-total"></span><div class="ylt-pagination"><div class="ylt-page-group"><button class="ylt-page-prev" type="button" aria-label="上一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button><span class="ylt-page-numbers"></span><button class="ylt-page-next" type="button" aria-label="下一页"><img class="ylt-pager-arrow" src="assets/icons/pager-next.svg" alt="" /></button></div><span class="ylt-page-size"><button class="ylt-page-size-trigger" type="button" aria-expanded="false">${pageSize}条/页<img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><span class="ylt-page-size-menu" hidden><button type="button" data-size="5">5条/页</button><button type="button" data-size="10">10条/页</button><button type="button" data-size="20">20条/页</button></span></span><label class="ylt-page-jump-group">前往 <input class="ylt-page-jump" type="text" inputmode="numeric" value="1" aria-label="前往页码" /> 页</label></div></div>`;
  const filterPopover = (key) => `<div class="ylt-filter-popover" data-filter="${key}" hidden><div class="ylt-filter-options"></div><footer><button class="ylt-filter-reset" type="button">重置</button><button class="ylt-filter-confirm" type="button">确定</button></footer></div>`;
  const riskRow = (row) => {
    const level = D.risk.levelMeta[row.level];
    const status = D.risk.statusMeta[row.status];
    return `<tr><td>${row.code}</td><td>${row.type}</td><td><span class="ylt-level-tag level-${row.level}"><img src="assets/industry/${level.icon}" alt="" />${level.text}</span></td><td><span class="ylt-status-tag status-${row.status}">${status.text}</span></td><td>${row.target}</td><td>${row.owner}</td></tr>`;
  };
  const keyRow = (row) => {
    const pstate = D.keyProjects.pstateMeta[row.pstate];
    const astate = D.keyProjects.astateMeta[row.astate];
    return `<tr><td>${row.name}</td><td><span class="ylt-status-tag status-${row.pstate}">${pstate.text}</span></td><td>${row.chain}</td><td>${row.owner}</td><td>${row.amount}</td><td>${row.progress}</td><td><span class="ylt-status-tag state-${row.astate}">${astate.text}</span></td></tr>`;
  };
  /* 未定义数据的页码：保留空白结构行维持滚动区几何，不填入任何虚构业务数据 */
  const placeholderRows = (count, span) => Array.from({ length: count }, () => `<tr class="ylt-risk-placeholder"><td colspan="${span}"></td></tr>`).join('');

  /* ===== 2:1992 右侧栏 ===== */
  const superviseItem = (item) => `<article class="ylt-supervise-item item-${item.tone}"><div class="ylt-supervise-content"><b>${item.title}</b><div class="ylt-supervise-meta"><span>${item.owner}</span><i></i><span class="${item.alert ? 'ylt-supervise-remain-alert' : ''}">${item.remain}</span></div></div><img src="assets/icons/more-arrow.svg" alt="" /></article>`;
  const quickItem = (item) => `<button type="button"><i><img src="${item.icon}" alt="" /></i><span>${item.text}</span></button>`;
  const dynamicItem = (item) => `<article class="ylt-dynamic-item"><div class="ylt-dynamic-row"><span class="ylt-dynamic-title">${item.title}</span><span class="ylt-dynamic-tag tag-${item.tone}">${item.tag}</span></div><div class="ylt-dynamic-meta"><span>${item.label}</span><time>${item.time}</time></div></article>`;
  const dynamics = D.rail.dynamics.map((item, index) => `${index ? '<div class="ylt-dynamic-divider"></div>' : ''}${dynamicItem(item)}`).join('');

  root.innerHTML = `
    <div class="ylt-shell">
      <header class="ylt-topbar"><div class="ylt-brand"><img class="ylt-logo" src="assets/icons/logo.svg" alt="" /><strong>产业一链通综合平台</strong></div><button class="ylt-industry" type="button"><img src="assets/icons/industry.svg" alt="" /><span>智能网联新能源汽车产业</span><img class="ylt-caret" src="assets/icons/caret-down.svg" alt="" /></button><div class="ylt-top-actions"><label class="ylt-search"><img src="assets/top/search.png" alt="" /><input aria-label="搜索" placeholder="搜索" /></label><button type="button"><img src="assets/top/settings.png" alt="设置" /></button><button type="button"><img src="assets/top/notice.png" alt="通知" /></button><i></i><button class="ylt-user" type="button"><img src="assets/top/user-avatar.png" alt="张梨花" /><span>张梨花<small>产业处</small></span><img class="ylt-caret" src="assets/top/user-caret.png" alt="" /></button></div></header>
      <aside class="ylt-sidebar">${nav}<button class="ylt-collapse" type="button"><img src="assets/icons/collapse.svg" alt="收起菜单" /></button></aside>
      <main class="ylt-main">
        <section class="ylt-panel ylt-overview">
          <div class="ylt-overview-hero" aria-hidden="true"><img src="assets/backgrounds/project-cycle-decoration.png" alt="" /></div>
          <div class="ylt-overview-content">
            <header class="ylt-overview-title">
              <h1>${D.title}</h1>
              <div class="ylt-region-wrap"><button class="ylt-region" type="button" aria-expanded="false"><span class="ylt-region-label">${D.region.label}</span><span class="ylt-region-value">${D.region.value}</span><img src="assets/icons/caret-down.svg" alt="" /></button><div class="ylt-region-menu" hidden>${D.regions.map((item, index) => `<button class="${index === 0 ? 'selected' : ''}" type="button" data-region="${item}">${item}</button>`).join('')}</div></div>
              <button class="ylt-fullscreen" type="button"><img src="assets/hero/fullscreen.png" alt="" />全屏展示</button>
              <time class="ylt-updated">更新时间<span>${D.updatedAt}</span></time>
            </header>
            <div class="ylt-metric-row">${D.metrics.map(metricCard).join('')}</div>
            <section class="ylt-landing"><header class="ylt-landing-head"><h2>招商落地指标</h2>${segment(D.tabs.map((tab, index) => ({ text: tab, active: index === 0 })), 'ylt-tabs segment-sm')}</header><div class="ylt-landing-body">${landingBody(D.tabs[0])}</div></section>
          </div>
        </section>
        <section class="ylt-panel ylt-risk">
          <div class="ylt-risk-inner">
            <header class="ylt-risk-top">${segment(D.risk.tabs, 'ylt-segmented segment-lg')}<button class="ylt-risk-more" type="button">查看全部<img src="assets/icons/more-arrow.svg" alt="" /></button></header>
            <div class="ylt-risk-table-area ylt-table-area">
              <div class="ylt-table-wrap"><table class="ylt-risk-table">${tableCols(D.risk.columns)}<thead><tr>${tableHead(D.risk.columns)}</tr></thead><tbody id="risk-body"></tbody></table></div>
              <span class="ylt-scroll-indicator" aria-hidden="true"></span>
              ${pagerRow(D.risk.pageSize)}
              ${filterPopover('level')}${filterPopover('status')}
            </div>
          </div>
        </section>
        <section class="ylt-trend-grid">
          <article class="ylt-panel ylt-trend-card">
            <header class="ylt-trend-head"><h2>产业链发展趋势图</h2>${segment(D.trend.chainTabs, 'ylt-tabs segment-sm chain-tabs')}</header>
            <div class="ylt-trend-note"><span class="ylt-trend-desc">${D.trend.chainNote}</span><time>${D.trend.chainUpdated}</time></div>
            <div class="ylt-line-chart" id="chain-chart"></div>
          </article>
          <article class="ylt-panel ylt-trend-card">
            <header class="ylt-trend-head"><h2>招商项目推进趋势图</h2>${segment(D.trend.investTabs, 'ylt-tabs segment-sm invest-tabs')}</header>
            <div class="ylt-bar-chart" id="invest-chart"></div>
          </article>
        </section>
        <section class="ylt-panel ylt-keyprojects">
          <div class="ylt-risk-inner">
            <header class="ylt-risk-top">${segment(D.keyProjects.tabs, 'ylt-segmented segment-lg is-wide')}<button class="ylt-risk-more" type="button">查看全部<img src="assets/icons/more-arrow.svg" alt="" /></button></header>
            <div class="ylt-risk-table-area ylt-table-area">
              <div class="ylt-table-wrap"><table class="ylt-risk-table">${tableCols(D.keyProjects.columns)}<thead><tr>${tableHead(D.keyProjects.columns)}</tr></thead><tbody id="key-body"></tbody></table></div>
              <span class="ylt-scroll-indicator" aria-hidden="true"></span>
              ${pagerRow(D.keyProjects.pageSize)}
              ${filterPopover('pstate')}${filterPopover('astate')}
            </div>
          </div>
        </section>
      </main>
      <aside class="ylt-rail">
        <section class="ylt-panel ylt-supervise">
          ${underlineTabs(D.rail.superviseTabs)}
          <div class="ylt-supervise-list">${D.rail.supervise.map(superviseItem).join('')}</div>
        </section>
        <section class="ylt-panel ylt-quick">
          <header class="ylt-rail-head"><h2>快捷操作</h2><button class="ylt-rail-more" type="button">自定义<img src="assets/actions/customize-arrow.png" alt="" /></button></header>
          <div class="ylt-quick-grid">${D.rail.quick.map(quickItem).join('')}</div>
        </section>
        <section class="ylt-panel ylt-dynamic">
          <header class="ylt-rail-head"><h2>最新业务动态</h2><button class="ylt-rail-more" type="button">更多<img src="assets/icons/more-arrow.svg" alt="" /></button></header>
          <div class="ylt-dynamic-list">${dynamics}</div>
        </section>
      </aside>
    </div>`;

  /* ===== 画布基准固定 1657 ===== */
  const fitCanvas = () => {
    const shell = root.querySelector('.ylt-shell');
    /* Showcase Mode 已隐藏 Sidebar，shell 实际宽度 = CANVAS_WIDTH - 200。
       若仍按 Full Mode 基准缩放，内容会整体多缩一圈，右侧留下 200×scale 的空白。
       故 Showcase 以 shell 自身逻辑宽度为基准；Full Mode 保持 CANVAS_WIDTH 不变。 */
    const baseWidth = shell.classList.contains('is-showcase') ? shell.offsetWidth : CANVAS_WIDTH;
    const scale = Math.min(1, root.parentElement.clientWidth / baseWidth);
    shell.style.transformOrigin = 'top left';
    shell.style.transform = `scale(${scale})`;
    root.style.height = `${Math.max(CANVAS_BASE_HEIGHT, shell.scrollHeight) * scale}px`;
  };
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  /* ===== Tooltip（复用 leader 结构） ===== */
  const tooltip = document.createElement('div');
  tooltip.className = 'ylt-tooltip';
  root.appendChild(tooltip);
  const showTip = (content, event) => {
    tooltip.innerHTML = content;
    tooltip.className = 'ylt-tooltip visible';
    tooltip.style.left = `${Math.min(event.clientX + 12, window.innerWidth - tooltip.offsetWidth - 8)}px`;
    tooltip.style.top = `${Math.min(event.clientY + 14, window.innerHeight - tooltip.offsetHeight - 8)}px`;
  };
  const hideTip = () => tooltip.classList.remove('visible');

  /* ===== 浮层注册表（复用 approval） ===== */
  const popovers = [];
  const registerPopover = (el, trigger, close) => popovers.push({ el, trigger, close });
  document.addEventListener('pointerdown', (event) => {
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

  /* ===== 滑动指示：胶囊 thumb / underline indicator =====
     坐标体系统一为「局部布局坐标」：offsetLeft / offsetWidth（offsetWithin 沿 offsetParent 累加）。
     不使用 getBoundingClientRect —— 外层 .ylt-shell 带 transform: scale()，
     rect 返回的是缩放后的 viewport 坐标，把它写回被缩放容器内部的 CSS 变量会被二次缩放，
     scale 越小偏差越大。offsetLeft / offsetWidth 不受祖先 transform 影响，
     与 thumb / indicator 所在的定位坐标系天然一致。 */
  const sliders = [];
  const syncAllSliders = () => sliders.forEach((sync) => sync());
  const initSliding = (el, thumb, xVar, widthVar, onSwitch, measureSelector) => {
    if (!el || !thumb) return;
    const buttons = Array.from(el.querySelectorAll('button'));
    /* measureSelector：固定宽度按钮 + 与「文字」等宽的指示条时，按按钮内文字元素定位 */
    const move = () => {
      const active = el.querySelector('button.active') || buttons[0];
      const target = (measureSelector && active.querySelector(measureSelector)) || active;
      el.style.setProperty(xVar, `${offsetWithin(target, el).left}px`);
      el.style.setProperty(widthVar, `${target.offsetWidth}px`);
    };
    move();
    requestAnimationFrame(() => { move(); el.classList.add('is-ready'); });
    el.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      buttons.forEach((tab) => tab.classList.toggle('active', tab === button));
      move();
      if (onSwitch) onSwitch(button.textContent.trim());
    });
    if (window.ResizeObserver) new ResizeObserver(move).observe(el);
    window.addEventListener('resize', move);
    sliders.push(move);
  };
  const initSegment = (el, onSwitch) => initSliding(el, el && el.querySelector('.ylt-segment-thumb'), '--segment-x', '--segment-width', onSwitch);
  const initUnderline = (el, onSwitch) => initSliding(el, el && el.querySelector('.ylt-underline-indicator'), '--underline-x', '--underline-width', onSwitch, 'span');


  /* ===== 真实滚动指示条：位置 / 长度完全由 scrollTop / scrollHeight / clientHeight 计算 ===== */
  const indicatorUpdaters = [];
  const initScrollIndicator = (area) => {
    const wrap = area.querySelector('.ylt-table-wrap');
    const indicator = area.querySelector('.ylt-scroll-indicator');
    if (!wrap || !indicator) return;
    let timer = null;
    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = wrap;
      if (scrollHeight <= clientHeight + 1) { indicator.classList.remove('is-visible', 'is-hover'); return; }
      const track = clientHeight - 4;
      const thumb = Math.max(24, track * clientHeight / scrollHeight);
      indicator.style.height = `${thumb.toFixed(1)}px`;
      indicator.style.top = `${(2 + (track - thumb) * (scrollTop / (scrollHeight - clientHeight))).toFixed(1)}px`;
    };
    const flash = () => {
      indicator.classList.add('is-visible');
      clearTimeout(timer);
      timer = setTimeout(() => indicator.classList.remove('is-visible'), 700);
    };
    wrap.addEventListener('scroll', () => { update(); flash(); });
    wrap.addEventListener('pointerenter', () => { update(); indicator.classList.add('is-hover'); });
    wrap.addEventListener('pointerleave', () => indicator.classList.remove('is-hover'));
    indicatorUpdaters.push(update);
    update();
  };

  /* ===== 分页控制器（复用 approval） ===== */
  const createPager = ({ scope, getRows, getTotal, getPages, renderBody, size }) => {
    const state = { page: 1, size: size || 5 };
    const numbers = scope.querySelector('.ylt-page-numbers');
    const prev = scope.querySelector('.ylt-page-prev');
    const next = scope.querySelector('.ylt-page-next');
    const jump = scope.querySelector('.ylt-page-jump');
    const totalText = scope.querySelector('.ylt-page-total');
    const sizeTrigger = scope.querySelector('.ylt-page-size-trigger');
    const sizeMenu = scope.querySelector('.ylt-page-size-menu');
    const closeMenu = () => { sizeMenu.hidden = true; sizeTrigger.setAttribute('aria-expanded', 'false'); };
    registerPopover(sizeMenu, sizeTrigger, closeMenu);
    const render = () => {
      const rows = getRows();
      const total = getTotal();
      const pages = getPages ? getPages(state.size) : P.totalPages(total, state.size);
      state.page = Math.max(1, Math.min(state.page, pages));
      totalText.textContent = `共计 ${total} 条`;
      renderBody(rows.slice((state.page - 1) * state.size, state.page * state.size), state.size);
      numbers.innerHTML = P.buildPageWindow(state.page, pages).map((item) => (item.type === 'ellipsis'
        ? '<span class="ylt-page-ellipsis" aria-hidden="true">•••</span>'
        : `<button class="ylt-page-number${item.value === state.page ? ' active' : ''}" type="button" data-page="${item.value}">${item.value}</button>`)).join('');
      prev.disabled = state.page === 1;
      next.disabled = state.page === pages;
      jump.value = state.page;
      indicatorUpdaters.forEach((update) => update());
      fitCanvas();
    };
    const go = (page) => { state.page = page; render(); };
    numbers.addEventListener('click', (event) => { const button = event.target.closest('.ylt-page-number'); if (button) go(Number(button.dataset.page)); });
    prev.addEventListener('click', () => { if (state.page > 1) go(state.page - 1); });
    next.addEventListener('click', () => { if (state.page < (getPages ? getPages(state.size) : P.totalPages(getTotal(), state.size))) go(state.page + 1); });
    jump.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const maxPage = getPages ? getPages(state.size) : P.totalPages(getTotal(), state.size);
      const target = P.normalizeJump(event.currentTarget.value, maxPage);
      if (target) go(target);
      else event.currentTarget.value = state.page;
    });
    sizeTrigger.addEventListener('click', (event) => {
      event.stopPropagation();
      if (sizeMenu.hidden) { sizeMenu.hidden = false; sizeTrigger.setAttribute('aria-expanded', 'true'); } else closeMenu();
    });
    sizeMenu.addEventListener('click', (event) => {
      const option = event.target.closest('[data-size]');
      if (!option) return;
      state.size = Number(option.dataset.size);
      sizeTrigger.firstChild.nodeValue = `${state.size}条/页`;
      state.page = 1;
      render();
      closeMenu();
    });
    return { render, reset: () => { state.page = 1; render(); }, state };
  };

  /* ===== 筛选浮层（复用 approval，按 data-filter 键实例化） ===== */
  const createFilter = ({ scope, key, options, onChange }) => {
    const trigger = scope.querySelector(`.ylt-filter-trigger[data-filter="${key}"]`);
    const popover = scope.querySelector(`.ylt-filter-popover[data-filter="${key}"]`);
    const area = scope.querySelector('.ylt-table-area');
    const optionsBox = popover.querySelector('.ylt-filter-options');
    let pending = new Set();
    let applied = new Set();
    const close = () => { popover.hidden = true; trigger.setAttribute('aria-expanded', 'false'); };
    const open = () => {
      pending = new Set(applied);
      optionsBox.innerHTML = options.map((option) => `<label><input type="checkbox" value="${escape(option)}" ${pending.has(option) ? 'checked' : ''} /><span>${escape(option)}</span></label>`).join('');
      popover.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const position = offsetWithin(trigger, area);
      popover.style.top = `${position.top + trigger.offsetHeight + 6}px`;
      popover.style.right = `${Math.max(0, area.clientWidth - (position.left + trigger.offsetWidth))}px`;
    };
    registerPopover(popover, trigger, close);
    trigger.addEventListener('click', (event) => { event.stopPropagation(); if (popover.hidden) open(); else close(); });
    popover.addEventListener('click', (event) => event.stopPropagation());
    popover.querySelector('.ylt-filter-confirm').addEventListener('click', () => {
      pending = new Set([...popover.querySelectorAll('input:checked')].map((input) => input.value));
      applied = new Set(pending);
      trigger.classList.toggle('active', applied.size > 0);
      onChange(applied);
      close();
    });
    popover.querySelector('.ylt-filter-reset').addEventListener('click', () => {
      pending.clear();
      applied.clear();
      trigger.classList.remove('active');
      onChange(applied);
      close();
    });
    return { state: () => applied };
  };

  /* ===== 2:1448 风险表格 ===== */
  const riskScope = root.querySelector('.ylt-risk');
  const riskState = { type: D.risk.tabs[0].text, levels: new Set(), statuses: new Set() };
  /* 产业链风险 / 项目风险 各自一套 dataset + 编号前缀；展开到「可点击页数 × pageSize」条，
     编号按全局序号递增，翻到循环页不会回到 001。 */
  const riskRowsCache = {};
  const riskRows = () => {
    if (!riskRowsCache[riskState.type]) {
      const isChain = riskState.type === '产业链风险';
      const groups = isChain ? D.risk.chainRiskPages : D.risk.projectRiskPages;
      const pages = D.risk.declaredPages[riskState.type];
      riskRowsCache[riskState.type] = YLT_BUILD_DEMO_ROWS(groups, pages * D.risk.pageSize, D.risk.codePrefixes[riskState.type]);
    }
    return riskRowsCache[riskState.type];
  };
  const riskFiltered = () => riskRows().filter((row) => {
    if (riskState.levels.size && !riskState.levels.has(D.risk.levelMeta[row.level].text)) return false;
    if (riskState.statuses.size && !riskState.statuses.has(D.risk.statusMeta[row.status].text)) return false;
    return true;
  });
  const riskFilterActive = () => riskState.levels.size > 0 || riskState.statuses.size > 0;
  const riskPager = createPager({
    scope: riskScope,
    size: D.risk.pageSize,
    getRows: riskFiltered,
    getTotal: () => (riskFilterActive() ? riskFiltered().length : D.risk.declaredTotals[riskState.type]),
    /* 视觉页码按 Figma 静态稿展示：产业链风险 50 页、项目风险 13 页；与真实样例数据条数解耦 */
    getPages: (size) => (riskFilterActive() ? P.totalPages(riskFiltered().length, size) : D.risk.declaredPages[riskState.type]),
    renderBody: (rows, size) => { root.querySelector('#risk-body').innerHTML = rows.length ? rows.map(riskRow).join('') : placeholderRows(size, D.risk.columns.length); }
  });
  createFilter({ scope: riskScope, key: 'level', options: D.risk.levelOptions, onChange: (applied) => { riskState.levels = new Set(applied); riskPager.reset(); } });
  createFilter({ scope: riskScope, key: 'status', options: D.risk.statusOptions, onChange: (applied) => { riskState.statuses = new Set(applied); riskPager.reset(); } });

  /* ===== 2:1876 重点项目（与风险表完全独立） ===== */
  const keyScope = root.querySelector('.ylt-keyprojects');
  const keyState = { tab: D.keyProjects.tabs[0].text, pstates: new Set(), astates: new Set() };
  /* 每个 Tab 独立数据集：按 declaredTotals 展开到「可点击页数 × pageSize」条，保证任何页码都有满页数据 */
  const keyRowsCache = {};
  const keyRows = () => {
    if (!keyRowsCache[keyState.tab]) {
      const groups = D.keyProjects.datasets[keyState.tab];
      const pages = Math.ceil(D.keyProjects.declaredTotals[keyState.tab] / D.keyProjects.pageSize);
      keyRowsCache[keyState.tab] = window.YLT_BUILD_PAGED_ROWS(groups, Math.round(D.keyProjects.pageSize / groups[0].length), pages);
    }
    return keyRowsCache[keyState.tab];
  };
  const keyFiltered = () => keyRows().filter((row) => {
    if (keyState.pstates.size && !keyState.pstates.has(D.keyProjects.pstateMeta[row.pstate].text)) return false;
    if (keyState.astates.size && !keyState.astates.has(D.keyProjects.astateMeta[row.astate].text)) return false;
    return true;
  });
  const keyFilterActive = () => keyState.pstates.size > 0 || keyState.astates.size > 0;
  const keyPager = createPager({
    scope: keyScope,
    size: D.keyProjects.pageSize,
    getRows: keyFiltered,
    getTotal: () => (keyFilterActive() ? keyFiltered().length : D.keyProjects.declaredTotals[keyState.tab]),
    renderBody: (rows, size) => { root.querySelector('#key-body').innerHTML = rows.length ? rows.map(keyRow).join('') : placeholderRows(size, D.keyProjects.columns.length); }
  });
  createFilter({ scope: keyScope, key: 'pstate', options: D.keyProjects.pstateOptions, onChange: (applied) => { keyState.pstates = new Set(applied); keyPager.reset(); } });
  createFilter({ scope: keyScope, key: 'astate', options: D.keyProjects.astateOptions, onChange: (applied) => { keyState.astates = new Set(applied); keyPager.reset(); } });

  /* ===== 2:1574 趋势图：折线 + 面积渐变 / 柱状图 ===== */
  const CHART_W = 425;
  const LINE_H = 196;
  const BAR_H = 228;
  const PAD = { left: 28, right: 8, top: 4, bottom: 24 };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const gridLines = (height, max) => {
    const inner = height - PAD.top - PAD.bottom;
    return [0, 25, 50, 75, 100].map((percent) => {
      const y = PAD.top + (100 - percent) * inner / 100;
      return `<line x1="${PAD.left}" x2="${CHART_W - PAD.right}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" /><text x="0" y="${(y + 4).toFixed(1)}">${Math.round(max * percent / 100)}</text>`;
    }).join('');
  };
  const layoutXLabels = (svg) => {
    const visible = [...svg.querySelectorAll('.ylt-x-label')].filter((label) => label.textContent);
    if (visible.length < 2) return;
    const firstWidth = visible[0].getComputedTextLength();
    const lastWidth = visible.at(-1).getComputedTextLength();
    const firstCenter = PAD.left + firstWidth / 2;
    const lastCenter = CHART_W - PAD.right - lastWidth / 2;
    visible.forEach((label, index) => {
      const ratio = index / (visible.length - 1);
      if (index === 0) label.setAttribute('x', PAD.left);
      else if (index === visible.length - 1) label.setAttribute('x', CHART_W - PAD.right);
      else label.setAttribute('x', (firstCenter + (lastCenter - firstCenter) * ratio).toFixed(1));
    });
  };
  const drawChain = (period) => {
    const data = D.trend.chain[period];
    const inner = LINE_H - PAD.top - PAD.bottom;
    const base = PAD.top + inner;
    const points = data.values.map((value, index) => ({
      value,
      x: PAD.left + index * (CHART_W - PAD.left - PAD.right) / (data.values.length - 1),
      y: PAD.top + (100 - value) * inner / 100
    }));
    const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
    const area = `${PAD.left},${base} ${line} ${CHART_W - PAD.right},${base}`;
    document.getElementById('chain-chart').innerHTML = `<svg viewBox="0 0 ${CHART_W} ${LINE_H}" role="img" aria-label="产业链发展趋势图"><defs><linearGradient id="chain-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2d73fb" stop-opacity=".28" /><stop offset="100%" stop-color="#2d73fb" stop-opacity="0" /></linearGradient></defs><g class="ylt-grid">${gridLines(LINE_H, 100)}</g><polygon class="ylt-area chain" points="${area}" /><polyline class="ylt-series" points="${line}" />${data.labels.map((label, index) => `<text class="ylt-x-label${index === 0 ? ' ylt-x-label-start' : index === data.labels.length - 1 ? ' ylt-x-label-end' : ''}" x="${points[index].x.toFixed(1)}" y="${LINE_H - 5}">${index % 2 === 0 ? label : ''}</text><circle class="ylt-point" data-index="${index}" cx="${points[index].x.toFixed(1)}" cy="${points[index].y.toFixed(1)}" r="3" />`).join('')}</svg>`;
    const svg = document.querySelector('#chain-chart svg');
    layoutXLabels(svg);
    const guide = document.createElementNS(SVG_NS, 'line');
    guide.setAttribute('class', 'ylt-trend-guide');
    guide.setAttribute('y1', PAD.top);
    guide.setAttribute('y2', base);
    guide.style.display = 'none';
    svg.appendChild(guide);
    svg.addEventListener('pointermove', (event) => {
      const rect = svg.getBoundingClientRect();
      const x = (event.clientX - rect.left) * CHART_W / rect.width;
      const index = Math.max(0, Math.min(points.length - 1, Math.round((x - PAD.left) * (points.length - 1) / (CHART_W - PAD.left - PAD.right))));
      guide.setAttribute('x1', points[index].x.toFixed(1));
      guide.setAttribute('x2', points[index].x.toFixed(1));
      guide.style.display = '';
      svg.querySelectorAll('.ylt-point').forEach((point) => point.classList.toggle('is-highlighted', Number(point.dataset.index) === index));
      showTip(`<b>${escape(data.labels[index])}</b><span>产业发展趋势指数　${data.values[index]}</span>`, event);
    });
    svg.addEventListener('pointerleave', () => {
      guide.style.display = 'none';
      svg.querySelectorAll('.ylt-point').forEach((point) => point.classList.remove('is-highlighted'));
      hideTip();
    });
  };
  const drawInvest = (mode) => {
    const values = D.trend.invest[mode];
    const stages = D.trend.investStages;
    const inner = BAR_H - PAD.top - PAD.bottom;
    const base = PAD.top + inner;
    const max = Math.ceil(Math.max(...values) * 1.15 / 10) * 10;
    const slot = (CHART_W - PAD.left - PAD.right) / values.length;
    const barWidth = 28;
    document.getElementById('invest-chart').innerHTML = `<svg viewBox="0 0 ${CHART_W} ${BAR_H}" role="img" aria-label="招商项目推进趋势图"><g class="ylt-grid">${gridLines(BAR_H, max)}</g>${values.map((value, index) => {
      const height = value / max * inner;
      const x = PAD.left + slot * index + (slot - barWidth) / 2;
      const y = base - height;
      return `<text class="ylt-bar-value" x="${(x + barWidth / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}">${value}</text><rect class="ylt-bar" data-index="${index}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth}" height="${height.toFixed(1)}" rx="2" /><text class="ylt-x-label" x="${(x + barWidth / 2).toFixed(1)}" y="${BAR_H - 5}">${stages[index]}</text><rect class="ylt-bar-band" data-index="${index}" x="${(PAD.left + slot * index).toFixed(1)}" y="${PAD.top}" width="${slot.toFixed(1)}" height="${inner}" />`;
    }).join('')}</svg>`;
    const svg = document.querySelector('#invest-chart svg');
    svg.addEventListener('pointermove', (event) => {
      const band = event.target.closest('.ylt-bar-band');
      if (!band) { svg.querySelectorAll('.ylt-bar').forEach((bar) => bar.classList.remove('is-active')); hideTip(); return; }
      const index = Number(band.dataset.index);
      svg.querySelectorAll('.ylt-bar').forEach((bar) => bar.classList.toggle('is-active', Number(bar.dataset.index) === index));
      showTip(`<b>${escape(stages[index])}</b><span>${escape(mode)}　${values[index]} 个</span>`, event);
    });
    svg.addEventListener('pointerleave', () => {
      svg.querySelectorAll('.ylt-bar').forEach((bar) => bar.classList.remove('is-active'));
      hideTip();
    });
  };

  /* ===== 所属区域 dropdown（复用 approval 的 触发 + 浮层 + 外部点击关闭 结构） ===== */
  const regionWrap = root.querySelector('.ylt-region-wrap');
  const regionButton = regionWrap.querySelector('.ylt-region');
  const regionMenu = regionWrap.querySelector('.ylt-region-menu');
  const regionValue = regionWrap.querySelector('.ylt-region-value');
  const closeRegion = () => { regionMenu.hidden = true; regionButton.setAttribute('aria-expanded', 'false'); };
  registerPopover(regionMenu, regionButton, closeRegion);
  regionButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (regionMenu.hidden) { regionMenu.hidden = false; regionButton.setAttribute('aria-expanded', 'true'); } else closeRegion();
  });
  regionMenu.addEventListener('click', (event) => {
    event.stopPropagation();
    const option = event.target.closest('[data-region]');
    if (!option) return;
    regionValue.textContent = option.dataset.region;
    regionMenu.querySelectorAll('[data-region]').forEach((item) => item.classList.toggle('selected', item === option));
    closeRegion();
  });
  /* Esc 关闭：与 01 / 02 统一。原先只 closeRegion()，表头筛选浮层与「每页条数」菜单按 Esc 关不掉，
     与 docs/WORKBENCH-SHARED-SPEC.md §D「Esc → close」不符；改为关闭浮层注册表内的全部浮层。 */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    popovers.forEach(({ close }) => close());
  });

  /* ===== 交互接线 ===== */
  const landingBodyEl = root.querySelector('.ylt-landing-body');
  initSegment(root.querySelector('.ylt-landing-head .ylt-segment'), (label) => { landingBodyEl.innerHTML = landingBody(label); });
  /* 风险 Tab：切换即换 dataset（chainRiskPages / projectRiskPages），并从该 Tab 第 1 页重新开始 */
  initSegment(root.querySelector('.ylt-risk .ylt-segment'), (label) => { riskState.type = label; riskPager.reset(); });
  /* 重点项目 Tab：切换即换 dataset，并从该 Tab 第 1 页重新开始 */
  initSegment(root.querySelector('.ylt-keyprojects .ylt-segment'), (label) => { keyState.tab = label; keyPager.reset(); });
  initSegment(root.querySelector('.chain-tabs'), (label) => drawChain(label));
  initSegment(root.querySelector('.invest-tabs'), (label) => drawInvest(label));
  /* 督办 Tab：只换 .ylt-supervise-list 内部数据，不重建右栏模块，避免闪动 */
  const superviseList = root.querySelector('.ylt-supervise-list');
  initUnderline(root.querySelector('.ylt-underline-tabs'), (label) => {
    const items = D.rail.superviseSets[label];
    if (items) superviseList.innerHTML = items.map(superviseItem).join('');
  });
  /* 字体到位后文字宽度会变，统一重算所有滑块 */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncAllSliders);

  drawChain('近90天');
  drawInvest('月度累计');
  initScrollIndicator(root.querySelector('.ylt-risk .ylt-risk-table-area'));
  initScrollIndicator(root.querySelector('.ylt-keyprojects .ylt-risk-table-area'));
  riskPager.render();
  keyPager.render();

  root.querySelector('.ylt-fullscreen').addEventListener('click', () => { root.requestFullscreen?.(); });
  const toggle = root.querySelector('.ylt-nav-item.expand');
  toggle.addEventListener('click', () => { const sub = root.querySelector('.ylt-subnav'); const closed = sub.classList.toggle('collapsed'); toggle.classList.toggle('closed', closed); });
  /* 收起 / 展开：只切换 .ylt-shell 上的状态类，几何由 CSS 保证（56 = 40 + 8×2，无溢出） */
  const collapseButton = root.querySelector('.ylt-collapse');
  collapseButton.setAttribute('aria-expanded', 'true');
  collapseButton.addEventListener('click', () => {
    const collapsed = root.querySelector('.ylt-shell').classList.toggle('is-collapsed');
    collapseButton.setAttribute('aria-expanded', String(!collapsed));
  });
  inlineNavIcons(root.querySelector('.ylt-sidebar'));
  /* 「查看全部」/「自定义」/「更多」：保留真实按钮结构与 hover，无跳转目标，不做任何导航 */
  root.querySelectorAll('.ylt-risk-more, .ylt-rail-more').forEach((button) => button.addEventListener('click', () => {}));
  /* Showcase Mode：?mode=showcase → 只隐藏 Sidebar 并释放其横向占用，业务结构不变 */
  if (new URLSearchParams(window.location.search).get('mode') === 'showcase') {
    root.classList.add('is-showcase');
    root.querySelector('.ylt-shell').classList.add('is-showcase');
    fitCanvas();
  }
})();
