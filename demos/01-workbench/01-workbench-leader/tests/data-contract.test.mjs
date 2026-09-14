import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";

function loadData() {
  const source = fs.readFileSync(new URL("../data.js", import.meta.url), "utf8");
  const context = { globalThis: {} };
  vm.createContext(context);
  vm.runInContext(source, context);
  return context.globalThis.YLT_DATA;
}

test("提供近30、90、180天的成对趋势数据", () => {
  const data = loadData();
  assert.deepEqual(Object.keys(data.trends), ["30", "90", "180"]);
  for (const period of Object.values(data.trends)) {
    assert.equal(period.completed.length, period.blocked.length);
    assert.equal(period.completed.length, period.labels.length);
  }
});

test("提供三页字段一致的项目经办记录", () => {
  const data = loadData();
  assert.equal(data.records.length, 3);
  for (const page of data.records) {
    assert.equal(page.length, 5);
    for (const row of page) {
      assert.deepEqual(Object.keys(row), ["time", "project", "task", "stage", "status", "statusTone"]);
    }
  }
});
