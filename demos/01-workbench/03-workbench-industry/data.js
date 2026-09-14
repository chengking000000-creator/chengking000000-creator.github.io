/* 03 产业处工作台｜本页数据
   来源：docs/FIGMA-SPEC.md §3.2 / §3.3.2 / §3.4.1（Figma 2:939 已确认数值）
   blocks.partial 为「不足一格」的内部填充宽度（px，基于 18×18 方块 1px 边框内的 16px 可用宽度）。 */
/* Demo 行展开器：把「4 组 × 5 条」的演示数据按组循环铺满所有可点击页码，
   风险编号按全局序号递增映射（CQ-FX-001 → 500），避免翻到循环页又回到 001。
   不制造 236 条各自不同的真实数组，只循环取用同一批演示数据。 */
const YLT_BUILD_DEMO_ROWS = (groups, count, prefix = 'CQ-FX') => Array.from({ length: count }, (_, index) => {
  const row = groups[Math.floor(index / 5) % groups.length][index % 5];
  return Object.assign({}, row, { code: `${prefix}-${String(index + 1).padStart(3, '0')}` });
});

/* 分页数据展开器（重点项目表用）：
   每页取 groupsPerPage 个「5 条一组」的演示数据，页号递增时起始组向后错一位，
   保证任何可点击页都返回满页数据；不制造声明总数的真实数组。 */
window.YLT_BUILD_PAGED_ROWS = (groups, groupsPerPage, pageCount) => {
  const rows = [];
  for (let page = 0; page < pageCount; page += 1) {
    for (let slot = 0; slot < groupsPerPage; slot += 1) {
      groups[(page + slot) % groups.length].forEach((row) => rows.push(row));
    }
  }
  return rows;
};

window.YLT_INDUSTRY_DATA = {
  title: '智能网联新能源汽车产业链',
  region: { label: '所属区域', value: '重庆市' },
  updatedAt: '2025-01-16 10:52',
  metrics: [
    { tone: 'blue', bg: 'metric-1-bg.png', title: '产业链完整度', value: '87.3', unit: '%',
      deltas: [{ label: '同比', text: '+5.2%', dir: 'up' }, { label: '环比', text: '-1.8%', dir: 'down' }] },
    { tone: 'blue', bg: 'metric-2-bg.png', title: '链上企业总数', value: '1286', unit: '家',
      deltas: [{ label: '同比', text: '+12.3%', dir: 'up' }, { label: '环比', text: '+3.1%', dir: 'up' }] },
    { tone: 'green', bg: 'metric-3-bg.png', title: '项目落地转化率', value: '48.6', unit: '%',
      deltas: [{ label: '同比', text: '+6.8%', dir: 'up' }, { label: '环比', text: '+2.3%', dir: 'up' }] },
    { tone: 'orange', bg: 'metric-4-bg.png', title: '招商项目总数', value: '214', unit: '个',
      deltas: [{ label: '同比', text: '+22.7%', dir: 'up' }, { label: '环比', text: '+8.4%', dir: 'up' }] },
    { tone: 'orange', bg: 'metric-5-bg.png', title: '合同投资总额', value: '862.5', unit: '亿元',
      deltas: [{ label: '同比', text: '+31.5%', dir: 'up' }, { label: '环比', text: '+10.2%', dir: 'up' }] },
    { tone: 'red', bg: 'metric-6-bg.png', title: '风险预警总数', value: '12', unit: '条',
      deltas: [{ label: '同比', text: '-15.4%', dir: 'down' }, { label: '环比', text: '-4.2%', dir: 'down' }] }
  ],
  tabs: ['月度', '季度', '年度'],
  /* 招商落地指标：三个 Tab 联动三套模拟数据（进度块 / 百分比 / 目标值 / 同比 / 状态标签均不同）。
     blocks.partial 为不足一格的内部填充宽度（基于 18×18 方块去掉 1px 边框后的 16px 可用宽度）。 */
  landingByTab: {
    '月度': [
      { row: 'row-a', name: '签约完成率', percent: '82.6%', target: '目标值: 80.0%', delta: { text: '+7.1%', dir: 'up' },
        tag: { text: '已达标', type: 'ok' }, blocks: { total: 10, full: 8, partial: 4 } },
      { row: 'row-b', name: '资金到位率', percent: '36.8%', target: '目标值: 60.0%', delta: { text: '+4.5%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 3, partial: 11 } },
      { row: 'row-c', name: '项目开工率', percent: '71.9%', target: '目标值: 90.0%', delta: { text: '-3.4%', dir: 'down' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 7, partial: 3 } },
      { row: 'row-d', name: '项目投产率', percent: '39.0%', target: '目标值: 50.0%', delta: { text: '+3.6%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 3, partial: 14 } }
    ],
    '季度': [
      { row: 'row-a', name: '签约完成率', percent: '88.4%', target: '目标值: 85.0%', delta: { text: '+9.3%', dir: 'up' },
        tag: { text: '已达标', type: 'ok' }, blocks: { total: 10, full: 8, partial: 13 } },
      { row: 'row-b', name: '资金到位率', percent: '52.7%', target: '目标值: 60.0%', delta: { text: '+6.2%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 5, partial: 4 } },
      { row: 'row-c', name: '项目开工率', percent: '79.5%', target: '目标值: 90.0%', delta: { text: '+2.1%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 7, partial: 15 } },
      { row: 'row-d', name: '项目投产率', percent: '46.3%', target: '目标值: 50.0%', delta: { text: '+5.8%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 4, partial: 10 } }
    ],
    '年度': [
      { row: 'row-a', name: '签约完成率', percent: '93.1%', target: '目标值: 90.0%', delta: { text: '+12.6%', dir: 'up' },
        tag: { text: '已达标', type: 'ok' }, blocks: { total: 10, full: 9, partial: 5 } },
      { row: 'row-b', name: '资金到位率', percent: '68.2%', target: '目标值: 60.0%', delta: { text: '+8.9%', dir: 'up' },
        tag: { text: '已达标', type: 'ok' }, blocks: { total: 10, full: 6, partial: 13 } },
      { row: 'row-c', name: '项目开工率', percent: '86.7%', target: '目标值: 90.0%', delta: { text: '+7.4%', dir: 'up' },
        tag: { text: '未达标', type: 'warn' }, blocks: { total: 10, full: 8, partial: 11 } },
      { row: 'row-d', name: '项目投产率', percent: '57.9%', target: '目标值: 50.0%', delta: { text: '+9.1%', dir: 'up' },
        tag: { text: '已达标', type: 'ok' }, blocks: { total: 10, full: 5, partial: 13 } }
    ]
  },

  /* ===== Figma 2:1448 风险表格 =====
     列宽 131+146+131+115+215+158 = 896（Figma 给定，不等分、不推导）。
     declaredTotal = Figma 标注总数 236；rows 为 Figma 当前明确给出的 5 行，未虚构其余数据。 */
  risk: {
    tabs: [{ text: '产业链风险', active: true }, { text: '项目风险' }],
    columns: [
      { key: 'code', title: '风险编号', width: 131 },
      { key: 'type', title: '风险类型', width: 146 },
      { key: 'level', title: '风险等级', width: 131, filter: true },
      { key: 'status', title: '处置状态', width: 115, filter: true },
      { key: 'target', title: '涉及企业/环节', width: 215 },
      { key: 'owner', title: '责任单位', width: 158 }
    ],
    levelMeta: {
      high: { text: '高危', icon: 'risk-level-high.svg' },
      medium: { text: '中危', icon: 'risk-level-medium.svg' },
      warning: { text: '预警', icon: 'risk-level-warning.svg' },
      info: { text: '提示', icon: 'risk-level-info.svg' }
    },
    statusMeta: {
      done: { text: '已协调' },
      doing: { text: '处置中' },
      pending: { text: '待推进' },
      todo: { text: '待处置' }
    },
    levelOptions: ['高危', '中危', '预警', '提示'],
    statusOptions: ['已协调', '处置中', '待推进', '待处置'],
    /* 两个 Tab 各自独立的模拟业务总量 / 视觉页数 / 编号前缀（与真实 Demo 数据条数解耦） */
    declaredTotals: { '产业链风险': 236, '项目风险': 128 },
    declaredPages: { '产业链风险': 50, '项目风险': 13 },
    codePrefixes: { '产业链风险': 'CQ-FX', '项目风险': 'XM-FX' },
    /* 默认每页 10 条：表体可视区 200px 恰好容纳 5 行，只有 >5 行时滚动容器才有内容可滚 */
    pageSize: 10,
    /* ===== 产业链风险：链 / 企业 / 环节 / 供给能力维度，3 组 × 5 条 ===== */
    chainRiskPages: [
      [
        { code: 'CQ-FX-001', type: '链上企业外迁', level: 'high', status: 'done', target: '重庆XX零部件有限公司', owner: '九龙坡区经信委' },
        { code: 'CQ-FX-002', type: '核心环节缺失', level: 'medium', status: 'doing', target: '车载芯片配套环节', owner: '市经信委汽车处' },
        { code: 'CQ-FX-003', type: '配套能力不足', level: 'medium', status: 'doing', target: '动力电池回收环节', owner: '两江新区经信局' },
        { code: 'CQ-FX-004', type: '产能下滑预警', level: 'warning', status: 'pending', target: '重庆XX整车制造企业', owner: '涪陵区经信委' },
        { code: 'CQ-FX-005', type: '用工缺口预警', level: 'info', status: 'todo', target: '重庆XX新能源车企', owner: '北碚区经信委' }
      ],
      [
        { code: 'CQ-FX-006', type: '上游材料供应紧张', level: 'high', status: 'pending', target: '动力电池正极材料环节', owner: '长寿区经信委' },
        { code: 'CQ-FX-007', type: '供应商集中度过高', level: 'medium', status: 'doing', target: '汽车电子核心零部件环节', owner: '渝北区经信委' },
        { code: 'CQ-FX-008', type: '核心技术人才流失', level: 'medium', status: 'doing', target: '智能驾驶研发环节', owner: '两江新区经信局' },
        { code: 'CQ-FX-009', type: '关键设备依赖偏高', level: 'warning', status: 'todo', target: '汽车芯片制造环节', owner: '沙坪坝区经信委' },
        { code: 'CQ-FX-010', type: '物流成本持续上升', level: 'info', status: 'done', target: '新能源汽车物流配套', owner: '江北区经信委' }
      ],
      [
        { code: 'CQ-FX-011', type: '研发投入下降', level: 'medium', status: 'doing', target: '重庆XX汽车软件企业', owner: '市经信委汽车处' },
        { code: 'CQ-FX-012', type: '产业链协同效率偏低', level: 'warning', status: 'pending', target: '智能座舱配套环节', owner: '两江新区经信局' },
        { code: 'CQ-FX-013', type: '核心企业订单下滑', level: 'high', status: 'doing', target: '重庆XX汽车电子有限公司', owner: '渝北区经信委' },
        { code: 'CQ-FX-014', type: '海外订单波动', level: 'info', status: 'done', target: '新能源汽车出口环节', owner: '市经信委汽车处' },
        { code: 'CQ-FX-015', type: '关键零部件库存偏低', level: 'medium', status: 'todo', target: '电驱系统配套环节', owner: '九龙坡区经信委' }
      ]
    ],
    /* ===== 项目风险：项目从招商 → 建设 → 投产全过程维度，3 组 × 5 条，编号前缀 XM-FX ===== */
    projectRiskPages: [
      [
        { code: 'XM-FX-001', type: '建设进度滞后', level: 'high', status: 'pending', target: '西部智能网联汽车整车基地', owner: '九龙坡区经信委' },
        { code: 'XM-FX-002', type: '资金到位滞后', level: 'medium', status: 'doing', target: '动力电池西南生产中心', owner: '永川区经信委' },
        { code: 'XM-FX-003', type: '用地协调未完成', level: 'medium', status: 'doing', target: '新能源汽车配套产业园', owner: '两江新区经信局' },
        { code: 'XM-FX-004', type: '审批材料待补充', level: 'warning', status: 'todo', target: '汽车芯片研发与制造项目', owner: '市经信委汽车处' },
        { code: 'XM-FX-005', type: '投产节点延期', level: 'info', status: 'done', target: '智能座舱系统集成项目', owner: '渝北区经信委' }
      ],
      [
        { code: 'XM-FX-006', type: '施工许可延期', level: 'high', status: 'pending', target: '智能汽车零部件产业基地', owner: '九龙坡区经信委' },
        { code: 'XM-FX-007', type: '设备到场延期', level: 'medium', status: 'doing', target: '动力电池生产线扩建项目', owner: '永川区经信委' },
        { code: 'XM-FX-008', type: '环评手续未完成', level: 'warning', status: 'todo', target: '新能源汽车核心部件项目', owner: '长寿区经信委' },
        { code: 'XM-FX-009', type: '签约条件待确认', level: 'info', status: 'done', target: '智能驾驶研发中心', owner: '两江新区招商局' },
        { code: 'XM-FX-010', type: '建设周期延长', level: 'medium', status: 'doing', target: '新能源汽车检测中心', owner: '北碚区经信委' }
      ],
      [
        { code: 'XM-FX-011', type: '阶段任务逾期', level: 'medium', status: 'doing', target: '车载芯片封测基地', owner: '沙坪坝区经信委' },
        { code: 'XM-FX-012', type: '建设资金缺口', level: 'high', status: 'pending', target: '新能源汽车核心部件基地', owner: '江津区经信委' },
        { code: 'XM-FX-013', type: '投资计划调整', level: 'warning', status: 'done', target: '智能网联软件产业园', owner: '两江新区招商局' },
        { code: 'XM-FX-014', type: '竣工验收延期', level: 'info', status: 'todo', target: '汽车电子制造基地', owner: '渝北区经信委' },
        { code: 'XM-FX-015', type: '试生产计划延期', level: 'medium', status: 'doing', target: '新能源驱动系统项目', owner: '涪陵区经信委' }
      ]
    ]
  },

  /* ===== Figma 2:1574 趋势图区 =====
     序列仅为「视觉曲线结构」服务，固定写死（不使用随机数），Figma 未给出逐点业务数值。 */
  trend: {
    chainTabs: [{ text: '近30天' }, { text: '近90天', active: true }, { text: '近180天' }],
    chain: {
      '近30天': { labels: ['06/01', '06/06', '06/11', '06/16', '06/21', '06/26', '06/30'], values: [62, 65, 63, 70, 74, 78, 82] },
      '近90天': { labels: ['04/02', '04/16', '04/30', '05/14', '05/28', '06/11', '06/30'], values: [55, 58, 62, 61, 68, 74, 81] },
      '近180天': { labels: ['01/02', '02/01', '03/02', '04/01', '05/01', '06/01', '06/30'], values: [40, 46, 52, 58, 63, 72, 86] }
    },
    chainNote: '稳步上行，产业配套持续完善',
    chainUpdated: '2025/06/30 12:00更新',
    investTabs: [{ text: '月度累计', active: true }, { text: '季度累计' }, { text: '年度累计' }],
    investStages: ['策划', '储备', '签约', '开工', '投产'],
    invest: {
      '月度累计': [16, 12, 8, 6, 8],
      '季度累计': [42, 31, 22, 17, 19],
      '年度累计': [128, 96, 68, 52, 58]
    }
  },

  /* ===== Figma 2:1876 重点项目表 =====
     列宽 201+126+163+122+90.5+90.5+103 = 896（Figma 给定，不等分）。 */
  keyProjects: {
    tabs: [{ text: '市级重点', active: true }, { text: '33618 集群重点项目' }, { text: '智博会项目' }],
    columns: [
      { key: 'name', title: '项目名称', width: 201 },
      { key: 'pstate', title: '项目状态', width: 126, filter: true },
      { key: 'chain', title: '所属产业链', width: 163 },
      { key: 'owner', title: '责任单位', width: 122 },
      { key: 'amount', title: '总投资额', width: 90.5 },
      { key: 'progress', title: '推进进度', width: 90.5 },
      { key: 'astate', title: '推进状态', width: 103, filter: true }
    ],
    /* 状态 Tag 语义键不动（status-done/doing/pending/todo、state-normal/focus/lag），
       只换展示文案以承载本轮业务数据，CSS 与配色完全不变。 */
    pstateMeta: {
      done: { text: '投产运营' },
      doing: { text: '开工建设' },
      pending: { text: '签约待开工' },
      todo: { text: '储备洽谈' }
    },
    astateMeta: {
      normal: { text: '正常' },
      focus: { text: '停滞' },
      lag: { text: '滞后' }
    },
    pstateOptions: ['投产运营', '开工建设', '签约待开工', '储备洽谈'],
    astateOptions: ['正常', '停滞', '滞后'],
    /* 模拟业务总量（作品集 Demo）：与真实演示数据条数解耦，只用于「共计 XXX 条」 */
    declaredTotals: { '市级重点': 224, '33618 集群重点项目': 168, '智博会项目': 96 },
    pageSize: 10,
    /* 三个 Tab 各自独立数据集：每个 Tab 2 组 × 5 条，按页循环取用，任何页码都有满页数据 */
    datasets: {
      '市级重点': [
        [
          { name: '西部智能网联汽车整车基地', pstate: 'doing', chain: '智能网联新能源汽车', owner: '九龙坡区经信委', amount: '32亿元', progress: '72.2%', astate: 'focus' },
          { name: '动力电池西南生产中心', pstate: 'pending', chain: '智能网联新能源汽车', owner: '永川区经信委', amount: '20亿元', progress: '35.6%', astate: 'normal' },
          { name: '汽车芯片研发与制造项目', pstate: 'done', chain: '智能制造业', owner: '两江新区经信委', amount: '18亿元', progress: '46.7%', astate: 'normal' },
          { name: '新能源汽车配套产业园', pstate: 'todo', chain: '生物医药', owner: '涪陵区经信委', amount: '11亿元', progress: '18.3%', astate: 'lag' },
          { name: '智能座舱系统集成项目', pstate: 'doing', chain: '先进材料', owner: '渝北区经信委', amount: '10亿元', progress: '66.2%', astate: 'lag' }
        ],
        [
          { name: '新能源汽车核心部件制造基地', pstate: 'doing', chain: '智能网联新能源汽车', owner: '江津区经信委', amount: '28亿元', progress: '58.4%', astate: 'normal' },
          { name: '智能驾驶研发中心', pstate: 'pending', chain: '智能网联新能源汽车', owner: '两江新区经信局', amount: '15亿元', progress: '42.8%', astate: 'normal' },
          { name: '车载芯片封测产业园', pstate: 'todo', chain: '智能制造业', owner: '沙坪坝区经信委', amount: '13亿元', progress: '26.5%', astate: 'lag' },
          { name: '新能源驱动系统生产基地', pstate: 'doing', chain: '智能网联新能源汽车', owner: '北碚区经信委', amount: '21亿元', progress: '61.3%', astate: 'normal' },
          { name: '高性能汽车材料项目', pstate: 'pending', chain: '先进材料', owner: '长寿区经信委', amount: '16亿元', progress: '38.9%', astate: 'focus' }
        ]
      ],
      '33618 集群重点项目': [
        [
          { name: '智能网联新能源汽车产业基地', pstate: 'doing', chain: '智能网联新能源汽车', owner: '两江新区经信局', amount: '45亿元', progress: '78.5%', astate: 'normal' },
          { name: '先进动力电池产业集群项目', pstate: 'doing', chain: '智能网联新能源汽车', owner: '璧山区经信委', amount: '38亿元', progress: '69.4%', astate: 'normal' },
          { name: '集成电路汽车芯片产业园', pstate: 'pending', chain: '新一代电子信息制造业', owner: '西永微电园', amount: '30亿元', progress: '41.7%', astate: 'lag' },
          { name: '高端装备智能制造基地', pstate: 'doing', chain: '智能装备及智能制造', owner: '九龙坡区经信委', amount: '26亿元', progress: '63.2%', astate: 'normal' },
          { name: '先进材料产业化基地', pstate: 'todo', chain: '先进材料', owner: '长寿区经信委', amount: '19亿元', progress: '31.6%', astate: 'focus' }
        ],
        [
          { name: '新能源汽车软件生态中心', pstate: 'pending', chain: '软件和信息服务', owner: '两江新区经信局', amount: '12亿元', progress: '48.6%', astate: 'normal' },
          { name: '汽车电子核心零部件基地', pstate: 'doing', chain: '智能网联新能源汽车', owner: '渝北区经信委', amount: '24亿元', progress: '67.9%', astate: 'normal' },
          { name: '高端传感器产业化项目', pstate: 'todo', chain: '新一代电子信息制造业', owner: '沙坪坝区经信委', amount: '14亿元', progress: '29.5%', astate: 'lag' },
          { name: '绿色低碳材料生产基地', pstate: 'doing', chain: '先进材料', owner: '涪陵区经信委', amount: '22亿元', progress: '55.8%', astate: 'normal' },
          { name: '智能机器人产业基地', pstate: 'pending', chain: '智能装备及智能制造', owner: '永川区经信委', amount: '18亿元', progress: '44.3%', astate: 'normal' }
        ]
      ],
      '智博会项目': [
        [
          { name: '智能驾驶创新示范项目', pstate: 'pending', chain: '智能网联新能源汽车', owner: '两江新区招商局', amount: '18亿元', progress: '45.2%', astate: 'normal' },
          { name: 'AI 智能座舱联合研发中心', pstate: 'doing', chain: '软件和信息服务', owner: '渝北区经信委', amount: '12亿元', progress: '63.7%', astate: 'normal' },
          { name: '工业机器人智能制造基地', pstate: 'pending', chain: '智能装备及智能制造', owner: '永川区经信委', amount: '16亿元', progress: '39.8%', astate: 'lag' },
          { name: '车路云一体化示范项目', pstate: 'doing', chain: '智能网联新能源汽车', owner: '市经信委汽车处', amount: '25亿元', progress: '70.3%', astate: 'normal' },
          { name: '汽车大模型应用中心', pstate: 'todo', chain: '软件和信息服务', owner: '两江新区经信局', amount: '9亿元', progress: '22.6%', astate: 'normal' }
        ],
        [
          { name: '智能网联汽车测试示范区', pstate: 'doing', chain: '智能网联新能源汽车', owner: '九龙坡区经信委', amount: '14亿元', progress: '65.4%', astate: 'normal' },
          { name: 'AI 视觉感知芯片项目', pstate: 'pending', chain: '新一代电子信息制造业', owner: '西永微电园', amount: '20亿元', progress: '36.7%', astate: 'lag' },
          { name: '数字孪生工业平台项目', pstate: 'todo', chain: '软件和信息服务', owner: '渝北区经信委', amount: '8亿元', progress: '27.9%', astate: 'normal' },
          { name: '智能物流机器人项目', pstate: 'doing', chain: '智能装备及智能制造', owner: '江津区经信委', amount: '11亿元', progress: '59.1%', astate: 'normal' },
          { name: '新能源汽车数字化工厂', pstate: 'pending', chain: '智能网联新能源汽车', owner: '两江新区经信局', amount: '23亿元', progress: '43.5%', astate: 'focus' }
        ]
      ]
    }
  },

  /* ===== Figma 2:1992 右侧栏 ===== */
  rail: {
    superviseTabs: [{ text: '风险督办', active: true }, { text: '项目督办' }, { text: '审批待办' }],
    /* 三个 Tab 各自独立的督办数据；结构 / 字段 / 紧急态规则与风险督办完全一致 */
    superviseSets: {
      风险督办: [
        { tone: 'alert', alert: true, title: '重庆XX零部件有限公司拟外迁', owner: '九龙坡区经信委', remain: '剩余 4小时' },
        { tone: 'plain', alert: false, title: '重庆XX电池企业产能下滑预警', owner: '永川区经信委', remain: '剩余 3天' },
        { tone: 'plain', alert: false, title: '重庆 XX 汽车芯片关键原料短缺', owner: '长寿区经信委', remain: '剩余 3天' }
      ],
      项目督办: [
        { tone: 'alert', alert: true, title: '西部智能网联汽车整车基地建设进度滞后', owner: '九龙坡区经信委', remain: '剩余 8小时' },
        { tone: 'plain', alert: false, title: '动力电池西南生产中心用地协调待完成', owner: '两江新区招商局', remain: '剩余 1天' },
        { tone: 'plain', alert: false, title: '汽车芯片研发与制造项目开工资料待补充', owner: '永川区经信委', remain: '剩余 2天' }
      ],
      审批待办: [
        { tone: 'alert', alert: true, title: '新能源汽车配套产业园阶段变更待审批', owner: '涪陵区经信委', remain: '剩余 3小时' },
        { tone: 'plain', alert: false, title: '智能座舱系统集成项目提级申请待处理', owner: '渝北区经信委', remain: '剩余 1天' },
        { tone: 'plain', alert: false, title: '汽车零部件产业园退库申请待审批', owner: '北碚区经信委', remain: '剩余 2天' }
      ]
    },
    get supervise() { return this.superviseSets['风险督办']; },
    quick: [
      { icon: 'assets/actions/action-create-project.png', text: '新建项目' },
      { icon: 'assets/approval/quick-approval-center.png', text: '审批中心' },
      { icon: 'assets/industry/quick-assessment-center.png', text: '考评中心' },
      { icon: 'assets/industry/quick-risk-report.png', text: '风险上报' },
      { icon: 'assets/industry/quick-policy-publish.png', text: '政策发布' }
    ],
    /* 2:2086 最新业务动态：Figma 2:939 当前可见 5 条，逐条照录 */
    dynamics: [
      { title: '重庆红宇零部件有限公司拟外迁责任单位：九龙坡区经信委', tag: '预警', tone: 'alert', label: '高危预警', time: '2025/07/12 09:30' },
      { title: '新能源汽车整车基地项目资金到位滞后，责任单位：永川区招商局', tag: '预警', tone: 'alert', label: '项目预警', time: '2025/07/11 08:15' },
      { title: '重庆市 2025 年新能源汽车产业补贴细则正式发布', tag: '政策', tone: 'blue', label: '市级政策', time: '2025/07/11 18:22' },
      { title: '动力电池西南生产中心签约落地两江新区', tag: '项目', tone: 'blue', label: '33618重点项目', time: '2025/07/11 16:14' },
      { title: '2025 年10月各区县招商考核排名出炉', tag: '考评', tone: 'blue', label: '月度通报', time: '2025/07/10 14:00' }
    ]
  },

  /* 所属区域下拉：仅使用本页已出现过的区域，不引入额外业务 */
  regions: ['重庆市', '九龙坡区', '两江新区', '永川区', '涪陵区', '北碚区', '长寿区']
};
