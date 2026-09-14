/* 固定模拟数据：不请求后台，所有图表与提示数据来自本文件。 */
globalThis.YLT_DATA = {
  trends: {
    "30": {
      labels: ["04-20", "04-27", "05-05", "05-12", "05-20", "05-27", "06-04", "06-12", "06-19", "06-27", "07-04", "07-12", "07-19"],
      completed: [56, 60, 60, 62, 67, 62, 64, 66, 67, 63, 58, 55, 62],
      blocked: [51, 47, 51, 42, 47, 34, 43, 39, 43, 39, 43, 37, 33]
    },
    "90": {
      labels: ["01-20", "02-03", "02-17", "03-03", "03-17", "03-31", "04-14", "04-28", "05-12", "05-26", "06-09", "06-23", "07-19"],
      completed: [38, 42, 46, 50, 55, 58, 60, 64, 68, 70, 65, 60, 62],
      blocked: [58, 55, 53, 50, 48, 46, 45, 43, 40, 38, 36, 34, 33]
    },
    "180": {
      labels: ["01月", "02月", "03月", "04月", "05月", "06月", "07月"],
      completed: [23, 34, 42, 56, 61, 64, 62],
      blocked: [66, 58, 52, 48, 41, 37, 33]
    }
  },
  status: [
    { name: "正常推进", count: 300, percent: 30, color: "#16b979" },
    { name: "审批中", count: 200, percent: 20, color: "#2d73fb" },
    { name: "存在风险", count: 200, percent: 20, color: "#ff9f32" },
    { name: "暂停 / 退库", count: 100, percent: 10, color: "#7395db" }
  ],
  records: [
    [
      { time: "2025/07/18 10:15", project: "汽车芯片研发与制造项目", task: "项目创建提交", stage: "策划", status: "审批中", statusTone: "orange" },
      { time: "2025/07/18 09:22", project: "新能源充电配套产业园", task: "阶段变更申请", stage: "签约", status: "已通过", statusTone: "green" },
      { time: "2025/07/17 16:13", project: "智能座舱系统集成项目", task: "调度反馈", stage: "储备", status: "已反馈", statusTone: "green" },
      { time: "2025/07/16 14:45", project: "西部智能网联汽车整车基地", task: "风险处置", stage: "开工", status: "处理中", statusTone: "orange" },
      { time: "2025/07/15 12:01", project: "动力电池西南生产中心", task: "退回修改", stage: "策划", status: "已重新提交", statusTone: "blue" }
    ],
    [
      { time: "2025/07/14 15:30", project: "汽车电子芯片项目", task: "资料补充", stage: "开工", status: "待反馈", statusTone: "orange" },
      { time: "2025/07/14 11:08", project: "博奥智能座舱系统集成项目", task: "变更审核", stage: "签约", status: "审批中", statusTone: "orange" },
      { time: "2025/07/13 16:42", project: "高端连接器生产基地项目", task: "项目提级", stage: "储备", status: "已通过", statusTone: "green" },
      { time: "2025/07/12 09:50", project: "新能源汽车零部件产业园项目", task: "材料审核", stage: "策划", status: "已反馈", statusTone: "green" },
      { time: "2025/07/11 14:20", project: "智能座舱系统集成项目", task: "调度确认", stage: "储备", status: "处理中", statusTone: "orange" }
    ],
    [
      { time: "2025/07/10 10:05", project: "西部智能网联汽车整车基地", task: "资料补正", stage: "开工", status: "已重新提交", statusTone: "blue" },
      { time: "2025/07/09 17:15", project: "动力电池材料一体化项目", task: "企业回复", stage: "储备", status: "已反馈", statusTone: "green" },
      { time: "2025/07/09 09:31", project: "新能源充电配套产业园", task: "风险研判", stage: "签约", status: "处理中", statusTone: "orange" },
      { time: "2025/07/08 15:10", project: "汽车芯片研发与制造项目", task: "任务分派", stage: "策划", status: "审批中", statusTone: "orange" },
      { time: "2025/07/08 11:40", project: "高端连接器生产基地项目", task: "回访记录", stage: "投产", status: "已通过", statusTone: "green" }
    ]
  ]
};
