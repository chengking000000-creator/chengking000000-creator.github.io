import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";

function loadPagination() {
  const source = fs.readFileSync(new URL("../pagination.js", import.meta.url), "utf8");
  const context = { globalThis: {} };
  vm.createContext(context);
  vm.runInContext(source, context);
  return context.globalThis.YLT_PAGINATION;
}

/* vm 沙箱内创建的数组原型与宿主不同，比较前统一转为宿主普通数组。 */
const serialize = (items) => JSON.parse(JSON.stringify(items.map((item) => (item.type === "ellipsis" ? "…" : item.value))));

test("我的待办 28 条：5/10/20 条每页分别对应 6/3/2 页", () => {
  const P = loadPagination();
  assert.equal(P.totalPages(28, 5), 6);
  assert.equal(P.totalPages(28, 10), 3);
  assert.equal(P.totalPages(28, 20), 2);
});

test("最近审批记录 127 条：5/10/20 条每页分别对应 26/13/7 页", () => {
  const P = loadPagination();
  assert.equal(P.totalPages(127, 5), 26);
  assert.equal(P.totalPages(127, 10), 13);
  assert.equal(P.totalPages(127, 20), 7);
});

test("总页数不超过 7 时全部显示且无省略号", () => {
  const P = loadPagination();
  assert.deepEqual(serialize(P.buildPageWindow(1, 6)), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(serialize(P.buildPageWindow(4, 6)), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(serialize(P.buildPageWindow(1, 7)), [1, 2, 3, 4, 5, 6, 7]);
});

test("26 页在开头、中间、结尾的窗口符合已确认算法", () => {
  const P = loadPagination();
  assert.deepEqual(serialize(P.buildPageWindow(1, 26)), [1, 2, 3, 4, 5, "…", 26]);
  assert.deepEqual(serialize(P.buildPageWindow(13, 26)), [1, "…", 12, 13, 14, "…", 26]);
  assert.deepEqual(serialize(P.buildPageWindow(26, 26)), [1, "…", 22, 23, 24, 25, 26]);
});

test("首页与末页始终保留", () => {
  const P = loadPagination();
  for (let page = 1; page <= 26; page += 1) {
    const items = P.buildPageWindow(page, 26);
    assert.equal(items[0].value, 1);
    assert.equal(items[items.length - 1].value, 26);
  }
});

test("省略号不是页码，不携带可点击语义", () => {
  const P = loadPagination();
  const ellipsis = P.buildPageWindow(13, 26).filter((item) => item.type === "ellipsis");
  assert.equal(ellipsis.length, 2);
  assert.ok(ellipsis.every((item) => item.value === undefined));
});

test("任意当前页都不产生重复页码", () => {
  const P = loadPagination();
  for (let page = 1; page <= 26; page += 1) {
    const values = P.buildPageWindow(page, 26).filter((item) => item.type === "page").map((item) => item.value);
    assert.equal(new Set(values).size, values.length);
  }
});

test("前往页只在合法范围内生效", () => {
  const P = loadPagination();
  assert.equal(P.normalizeJump("1", 6), 1);
  assert.equal(P.normalizeJump("3", 6), 3);
  assert.equal(P.normalizeJump("6", 6), 6);
  assert.equal(P.normalizeJump("26", 26), 26);
  [0, -1, 7, 27, "abc", "", " ", "3.5", null, undefined, NaN].forEach((value) => {
    assert.equal(P.normalizeJump(value, 6), null);
  });
});
