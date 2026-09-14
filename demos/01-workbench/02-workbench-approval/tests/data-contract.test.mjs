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

/* vm 沙箱内创建的对象原型与宿主不同，比较前统一转为宿主普通对象。 */
const plain = (value) => JSON.parse(JSON.stringify(value));

test("我的待办提供 28 条数据且分类计数自洽", () => {
  const data = loadData();
  assert.equal(data.todoItems.length, 28);
  const actual = {};
  plain(data.todoCategories).filter((category) => category.key !== "all").forEach((category) => {
    actual[category.key] = data.todoItems.filter((row) => row.type === category.key).length;
  });
  assert.deepEqual(actual, { "项目创建": 13, "阶段变更": 8, "项目提级": 5, "退库": 2, "重启": 0 });
  assert.equal(Object.values(actual).reduce((sum, value) => sum + value, 0), data.todoItems.length);
  data.todoItems.forEach((row) => {
    assert.deepEqual(Object.keys(row), ["name", "code", "type", "stage", "focus", "submittedAt", "applicant"]);
  });
});

test("最近审批记录提供 127 条字段一致的记录", () => {
  const data = loadData();
  assert.equal(data.recentRecords.length, 127);
  data.recentRecords.forEach((row) => {
    assert.deepEqual(Object.keys(row), ["time", "project", "type", "applicant", "result", "summary"]);
  });
});

test("两次加载数据完全一致，未使用随机数据", () => {
  assert.equal(JSON.stringify(loadData().recentRecords), JSON.stringify(loadData().recentRecords));
});

test("趋势提供近30、90、180天成对数据，近90天与设计稿一致", () => {
  const data = loadData();
  assert.deepEqual(Object.keys(data.trends), ["30", "90", "180"]);
  for (const period of Object.values(data.trends)) {
    assert.equal(period.added.length, period.labels.length);
    assert.equal(period.processed.length, period.labels.length);
    assert.equal(period.fullLabels.length, period.labels.length);
  }
  assert.deepEqual(plain(data.trends["90"].labels), ["06-18", "06-23", "06-28", "07-03", "07-08", "07-13", "07-18"]);
  assert.equal(data.trends["90"].added[1], 58);
  assert.equal(data.trends["90"].processed[1], 50);
});

test("图表默认时间档位：趋势近90天、结果预览近30天", () => {
  const data = loadData();
  assert.deepEqual(plain(data.defaultPeriods), { trend: "90", results: "30" });
});

test("趋势默认设计态输出 06-18～07-18，且不残留 leader 月份标签", () => {
  const data = loadData();
  const designLabels = ["06-18", "06-23", "06-28", "07-03", "07-08", "07-13", "07-18"];
  assert.deepEqual(plain(data.trends[data.defaultPeriods.trend].labels), designLabels);
  const allLabels = Object.values(data.trends).flatMap((period) => plain(period.labels));
  assert.equal(allLabels.filter((label) => /月$/.test(label)).length, 0);
  assert.equal(allLabels.filter((label) => /^0[1-7]月$/.test(label)).length, 0);
  assert.equal(allLabels.includes("01月"), false);
});

test("审批结果预览提供三档四分类数据，近30天重提通过为 12", () => {
  const data = loadData();
  assert.deepEqual(Object.keys(data.approvalResults), ["30", "90", "180"]);
  for (const period of Object.values(data.approvalResults)) {
    assert.equal(period.categories.length, 4);
    assert.deepEqual(plain(period.categories.map((item) => item.name)), ["已通过", "已驳回", "重提通过", "处理中"]);
  }
  assert.equal(data.approvalResults["30"].categories.find((item) => item.name === "重提通过").value, 12);
});

test("概览卡、核验提醒、审批类型分布、动态数据完整", () => {
  const data = loadData();
  assert.deepEqual(plain(data.metrics.map((item) => [item.label, item.value, item.unit])), [
    ["待我审批", 28, "项"],
    ["今日新增", 6, "项"],
    ["重点待办", 5, "项"],
    ["本周已处理", 35, "项"]
  ]);
  assert.equal(data.verificationAlerts.length, 3);
  assert.equal(data.typeDistribution.length, 5);
  assert.equal(data.latestDynamics.length, 4);
  assert.equal(data.quickActions.length, 3);
  assert.deepEqual(plain(data.focusOptions), ["重新提交", "33618重点", "关联风险", "阶段预警", "市级重点"]);
  assert.deepEqual(plain(data.resultOptions), ["审批中", "已通过", "已驳回"]);
});
