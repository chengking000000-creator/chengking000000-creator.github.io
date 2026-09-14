# 审批经办工作台 Interactive Demo（02）

> 来源：由 `01-workbench/01-workbench-leader/` 整目录复制形成的独立基线占位副本。
> 当前仅完成：作用域隔离改名（`ylt-demo-workbench-approval`）。页面内容、交互与数据仍为 leader 占位内容，待设计交接资料到位后在本副本内开发，禁止回改 leader。
> 下文设计基准等描述均为复制占位信息，将在设计交接资料到达后更新。

## 设计基准

- Figma：<https://www.figma.com/design/eygXTbkMxP4MidVyEHpQYu/%E4%BA%A7%E4%B8%9A%E4%B8%80%E9%93%BE%E9%80%9A-%E4%BA%A4%E4%BA%92?node-id=2-3179&m=dev>
- 节点：`2:3179`（工作台-领导查看员-高保真-全展示-改版-样式二）
- 桌面基准尺寸：1440 × 1446px
- 技术：独立原生 HTML、CSS、JavaScript；无框架、无构建依赖、无接口。
- 资源：所有运行时 Figma 资源均使用本目录的相对路径；按 `assets/icons/`、`assets/images/`、`assets/backgrounds/` 分类。
- 切图规则：仅可引用 [asset-manifest.md](asset-manifest.md) 中状态为“已确认”的 `assets/approved/` 资源；未确认 Figma 导出物仅作设计参考。

## 启动与预览

在本目录运行：

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

本地预览地址：<http://127.0.0.1:4173>

## 已实现交互

- 左侧导航 Hover，以及“分析研判”二级菜单展开/收起。
- 五阶段卡片、项目推进行、表格行、右侧常用视图/快捷操作/动态的克制 Hover 与 Pressed。
- 长项目名称 Tooltip。
- 近30天、近90天、近180天趋势 Tab；每档使用固定一致的数据。
- 折线数据点 Tooltip。
- 环形图及图例 Hover 联动与 Tooltip。
- 三页固定数据的表格分页。
- “全屏展示”调用浏览器 Fullscreen API；可用 Esc 退出。

## 明确未实现

真实搜索、产业/用户下拉、通知浮层、表格筛选和每页条数下拉、抽屉、详情页、项目创建/补录/暂存流程、左侧真实路由、后台接口、数据库与任何新增业务页面均未实现。

## 嵌入作品集注意事项

- 最外层 Root Container 为 `.ylt-demo.ylt-demo-workbench-approval`，所有 Demo 样式均限定在该作用域内。
- 资源、样式与脚本均为相对路径，`assets/` 只服务本 Demo。
- 当前保持 Figma 的 1440px 桌面基准；页面内置 Fit-to-Viewport 整体缩放，小于 1440px 时等比缩小、不重排；嵌入作品集时不应直接改变本 Demo 基线布局。
- 以 iframe 嵌入可获得最强隔离；若直接嵌入 DOM，请保留 Root Container 并载入本目录的 `styles.css`、`data.js`、`app.js`。
