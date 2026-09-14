/* 共享分页规则：与 03-workbench-industry / 02-workbench-approval 的 pagination.js 同源。
 *
 * 纯函数、不依赖 DOM：既被 app.js 的表格共用，也可被 tests 直接加载验证。
 * 行为基准来自 01-workbench-leader 已验收实现；窗口式分页为审批页新增能力。 */
globalThis.YLT_PAGINATION = (() => {
  const WINDOW_THRESHOLD = 7;

  const totalPages = (total, size) => Math.max(1, Math.ceil(total / Math.max(1, size)));

  /* 前往页校验：非法一律返回 null，由调用方回退到当前页。 */
  const normalizeJump = (raw, maxPage) => {
    const value = Number(String(raw).trim());
    if (!Number.isInteger(value) || value < 1 || value > maxPage) return null;
    return value;
  };

  /* 窗口式分页：首页与末页始终保留，中间保留 currentPage ±1，靠近两端向边缘扩展。 */
  const buildPageWindow = (current, pages, sibling = 1) => {
    const total = Math.max(1, Math.trunc(pages));
    const page = Math.min(Math.max(1, Math.trunc(current)), total);
    if (total <= WINDOW_THRESHOLD) {
      return Array.from({ length: total }, (_, index) => ({ type: "page", value: index + 1 }));
    }
    let left;
    let right;
    if (page <= 4) {
      left = 2;
      right = 5;
    } else if (page >= total - 3) {
      left = total - 4;
      right = total - 1;
    } else {
      left = page - sibling;
      right = page + sibling;
    }
    const items = [{ type: "page", value: 1 }];
    if (left > 2) items.push({ type: "ellipsis" });
    for (let value = left; value <= right; value += 1) items.push({ type: "page", value });
    if (right < total - 1) items.push({ type: "ellipsis" });
    items.push({ type: "page", value: total });

    const seen = new Set();
    const unique = [];
    items.forEach((item) => {
      if (item.type === "ellipsis") {
        unique.push(item);
        return;
      }
      if (seen.has(item.value)) return;
      seen.add(item.value);
      unique.push(item);
    });
    return unique;
  };

  return { totalPages, normalizeJump, buildPageWindow, WINDOW_THRESHOLD };
})();
