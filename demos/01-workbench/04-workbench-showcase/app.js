/* 04 Workbench Showcase
   唯一状态：activeRole（industry / project / approval）
   所有联动（按钮 / 角色分析图 / iframe）只能通过 setRole() 完成。

   角色切换 = 双 iframe 横向滑动（不是改 src）：
   .interactive-layer 内始终最多两张同尺寸 iframe ——
     · current：translateX(0)
     · next   ：translateX(100%)（右侧屏外，先完成加载）
   随后同时过渡 → current 滑到 translateX(-100%)、next 滑到 translateX(0)，
   动画结束移除旧帧并交换 current。450ms cubic-bezier(.22,1,.36,1)。

   为避免 iframe 加载时间导致切换重叠，自动轮播使用 setTimeout 链，
   并且在滑动进行中不接受新的切换（点击会排队到本次动画结束后执行）。 */

(() => {
  const DESIGN_WIDTH = 1920;
  const DESIGN_HEIGHT = 3384;
  const ORDER = ['industry', 'project', 'approval'];
  const SLIDE_MS = 450;          // 与 styles.css 的 .is-sliding transition 时长保持一致
  const AUTOPLAY_DELAY = 3000;   // 进入 Showcase 后 / 每次动画结束后的「完整停留时长」
  const LOAD_TIMEOUT = 2500;     // 下一帧加载兜底：超时也照常滑动，避免卡死在旧页面

  const ROLE_CONFIG = {
    industry: {
      label: '产业处角色',
      analysisImage: 'assets/role-industry@2x.png',
      iframeSrc: '../03-workbench-industry/index.html?mode=showcase'
    },
    project: {
      label: '项目经办角色',
      analysisImage: 'assets/role-project@2x.png',
      iframeSrc: '../01-workbench-leader/index.html?mode=showcase'
    },
    approval: {
      label: '审批经办角色',
      analysisImage: 'assets/role-approval@2x.png',
      iframeSrc: '../02-workbench-approval/index.html?mode=showcase'
    }
  };

  const viewport = document.querySelector('.showcase-viewport');
  const canvas = document.querySelector('.showcase-canvas');
  const layer = document.querySelector('.interactive-layer');
  const errorState = document.querySelector('.workbench-error');
  const buttons = Array.from(document.querySelectorAll('.role-switcher button'));
  const analysisImages = Array.from(document.querySelectorAll('.role-analysis'));

  /* 首屏 iframe 写在 index.html 里，src 已是产业处，因此初始状态就是 industry */
  let activeRole = 'industry';
  let currentFrame = layer.querySelector('.workbench-iframe');
  let sliding = false;
  let queuedRole = null;
  let autoplayTimer = null;
  let paused = false;

  /* 只缩放整张设计画布，内部元素一律不做二次响应式。
     缩放基准恒为 1920 设计宽，双向等比：窄于 1920 缩小，宽于 1920 放大（不再封顶为 1）。
     画布高度同步写回 3384 × scale，保证外层占位高度与实际渲染高度一致。 */
  const fitCanvas = () => {
    const width = viewport.clientWidth;
    if (!width) return;                     // 未布局 / 隐藏时，不写入 0 高度
    const scale = width / DESIGN_WIDTH;     // 1366→0.711，1920→1，2160→1.125，2560→1.333
    canvas.style.transform = `scale(${scale})`;
    viewport.style.height = `${DESIGN_HEIGHT * scale}px`;
  };

  /* 按钮 + 角色分析图：切换一开始就同步，点击反馈不等待动画 */
  const applyRoleState = (role) => {
    buttons.forEach((button) => {
      const isActive = button.dataset.role === role;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    analysisImages.forEach((image) => {
      image.classList.toggle('is-active', image.dataset.role === role);
    });
  };

  /* 展示态增强样式：由宿主在 iframe 同源文档内注入，不修改三个工作台任何源文件，
     Full Mode 直开工作台时不会加载本脚本，因此完全不受影响。
     1) 根滚动条改为「不占布局宽度」的隐藏式：Chromium 已移除 overflow:overlay，
        唯二不影响 layout 的原生写法是 ::-webkit-scrollbar 归零 + scrollbar-width:none；
        滚动能力（滚轮 / 触控板 / 键盘 / 拖拽）完整保留，仅不渲染滚动条、不预留 gutter。
        作用域限定在 html，工作台内部 .ylt-table-wrap 等自有滚动容器不受影响。
     2) 未被内容覆盖的区域改用作品集底图实测背景色，避免底部露白。 */
  const frameStyle = `
    html { scrollbar-width: none; background: #f4f5f7; }
    body { margin: 0; background: #f4f5f7; }
    html::-webkit-scrollbar { width: 0; height: 0; }
    html::-webkit-scrollbar-thumb { background: transparent; }
  `;

  /* 幂等注入：同一帧被 load 与兜底路径同时命中时不会重复插入 <style> */
  const enhanceFrame = (frame) => {
    const doc = frame.contentDocument;
    if (!doc || !doc.head) return;
    if (doc.head.querySelector('style[data-showcase-frame]')) return;
    const style = doc.createElement('style');
    style.setAttribute('data-showcase-frame', '');
    style.textContent = frameStyle;
    doc.head.appendChild(style);
    /* 滚动条不再占位后可用宽度变化，触发工作台自身的 fitCanvas 重算缩放基准 */
    if (frame.contentWindow) frame.contentWindow.dispatchEvent(new Event('resize'));
  };

  /* 只绑定事件，不做注入（新帧可能先被创建、后设 src） */
  const bindFrame = (frame) => {
    frame.addEventListener('error', () => { errorState.hidden = false; });
    frame.addEventListener('load', () => {
      errorState.hidden = true;
      enhanceFrame(frame);
    });
  };

  /* 等 next 帧加载完成再开始位移，避免「滑进来的是一块空白」；
     超时兜底保证弱网下也不会卡死在旧页面 */
  const waitForFrame = (frame) => new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      frame.removeEventListener('load', done);
      resolve();
    };
    frame.addEventListener('load', done);
    setTimeout(done, LOAD_TIMEOUT);
  });

  /* 一次完整的横向滑动：next 已在右侧屏外 → current 左滑出、next 左滑入 → 清理旧帧 */
  const slide = (next, role) => new Promise((resolve) => {
    sliding = true;
    applyRoleState(role);
    next.classList.add('is-next');
    next.setAttribute('aria-hidden', 'true');
    layer.appendChild(next);

    waitForFrame(next).then(() => {
      /* 先把滚动条 / 背景治理到位，再启动位移：避免滑动过程中内部缩放再变一次 */
      enhanceFrame(next);
      /* 强制提交初始 transform，防止 is-next 与最终位移被合并成同一帧 */
      next.getBoundingClientRect();
      layer.classList.add('is-sliding');
      next.classList.remove('is-next');
      currentFrame.classList.add('is-leaving');

      const old = currentFrame;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        next.removeEventListener('transitionend', onEnd);
        layer.classList.remove('is-sliding');
        next.removeAttribute('aria-hidden');
        old.remove();
        currentFrame = next;
        sliding = false;
        resolve();
      };
      const onEnd = (event) => { if (event.propertyName === 'transform') finish(); };
      next.addEventListener('transitionend', onEnd);
      /* transitionend 兜底：后台标签页 / 过渡被中断时仍能收尾 */
      setTimeout(finish, SLIDE_MS + 120);
    });
  });

  const setRole = (role) => {
    const config = ROLE_CONFIG[role];
    if (!config || role === activeRole) return;
    stopAutoplay();
    /* 动画进行中不叠加切换：排队到本次结束后立即执行，保证动画始终完整 */
    if (sliding) { queuedRole = role; return; }

    activeRole = role;
    const next = document.createElement('iframe');
    next.className = 'workbench-iframe';
    next.title = '角色工作台';
    bindFrame(next);
    next.src = config.iframeSrc;

    slide(next, role).then(() => {
      if (queuedRole) {
        const queued = queuedRole;
        queuedRole = null;
        setRole(queued);
        return;
      }
      scheduleAutoplay();
    });
  };

  /* ===== 自动轮播：setTimeout 链（切换开始即停表，动画结束才重新起算 5s） ===== */
  const nextRole = () => ORDER[(ORDER.indexOf(activeRole) + 1) % ORDER.length];

  const stopAutoplay = () => {
    if (autoplayTimer) {
      clearTimeout(autoplayTimer);
      autoplayTimer = null;
    }
  };

  const scheduleAutoplay = () => {
    stopAutoplay();
    if (paused || document.hidden) return;
    autoplayTimer = setTimeout(() => {
      autoplayTimer = null;
      setRole(nextRole());
    }, AUTOPLAY_DELAY);
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => setRole(button.dataset.role));
  });

  /* 鼠标进入展示区暂停轮播，离开恢复。
     暂停区只取 .workbench-frame（真正的工作台展示框）：
     1) 不绑定 .showcase-viewport —— 该容器宽度 100%、高度 = 3384×scale，实测在 1920×1200 窗口内
        完全覆盖可视区，指针一旦进入就再也触发不了 pointerleave，"离开恢复"将永远不可达；
     2) 不绑定 .role-switcher —— 若悬停按钮即暂停，点击后的 5s 倒计时会被悬停状态吃掉
        （setRole → scheduleAutoplay 会因 paused 直接返回），与「点击后重新开始 5 秒倒计时」冲突。 */
  const pauseRegion = document.querySelector('.workbench-frame');
  pauseRegion.addEventListener('pointerenter', () => {
    paused = true;
    stopAutoplay();
  });
  pauseRegion.addEventListener('pointerleave', () => {
    paused = false;
    scheduleAutoplay();
  });
  /* 后台标签页不空转重载 iframe */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else scheduleAutoplay();
  });

  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  applyRoleState(activeRole);
  bindFrame(currentFrame);
  /* 首屏 src 写在 HTML 里，可能在脚本执行前已完成加载 */
  if (currentFrame.contentDocument && currentFrame.contentDocument.readyState === 'complete') enhanceFrame(currentFrame);
  /* 进入 Showcase 即开始计时：5s 后切到下一个角色 */
  scheduleAutoplay();
})();
