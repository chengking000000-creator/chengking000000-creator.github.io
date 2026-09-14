# Approved Asset Manifest

本清单的 Approved Asset 定义为：Figma 节点中已配置 `exportSettings.length > 0` 的节点自身最终导出结果。运行时代码只能使用此处标记为“已接入”的本地文件；不使用 `rawImages`、Image Fill 或未标记子节点资源。

## 已接入资源

2026-09-05：处理结果筛选图标来自 Figma 实例 `2:3988` 的精确 SVG 资源，保存为 `assets/icons/filter.svg`，仅用于记录表头，显示尺寸 14×14，不改色。按用户本轮指定下载该筛选图标。

| 页面元素 | Figma 节点 | Export Settings | 本地文件 | 页面用途 | 允许缩放 | 允许改变颜色 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 项目全周期预览背景装饰 | `2:3339` · Frame 1142815628 · 928×216 | PNG · SCALE 1 · contentsOnly | `assets/backgrounds/project-cycle-decoration.png` | 容器顶部背景装饰层 | 仅按容器 928×216 尺寸显示 | 否 | 已接入 |
| 策划阶段卡背景 | `107:8167` · Group 2085663121 · 166.4×88 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-planning-background.png` | 策划卡背景装饰层 | 否 | 否 | 已接入 |
| 储备阶段卡背景 | `107:8173` · Group 2085663120 · 166.4×88 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-reserve-background.png` | 储备卡背景装饰层 | 否 | 否 | 已接入 |
| 签约阶段卡背景 | `107:8178` · Group 2085663119 · 166.4×88 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-sign-background.png` | 签约卡背景装饰层 | 否 | 否 | 已接入 |
| 开工阶段卡背景 | `107:8050` · Group 2085663117 · 166.4×88 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-start-background.png` | 开工卡背景装饰层 | 否 | 否 | 已接入 |
| 投产阶段卡背景 | `107:8187` · Group 2085663118 · 166.4×88 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-production-background.png` | 投产卡背景装饰层 | 否 | 否 | 已接入 |
| 开工阶段图标（含 52×52 图标底板） | `2:3449` · Frame 1142817151 · 52×52 | PNG · SCALE 1 · contentsOnly | `assets/stage/stage-start-icon.png` | 开工卡图标槽位 | 否 | 否 | 已接入 |
| 常用视图：全部项目 | `2:4066` · frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/views/view-all-projects.png` | 第一行图标 | 否 | 否 | 已接入 |
| 常用视图：市级重点项目 | `2:4081` · Frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/views/view-city-key-projects.png` | 第二行图标 | 否 | 否 | 已接入 |
| 常用视图：33618重点项目 | `2:4094` · Frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/views/view-33618-projects.png` | 第三行图标 | 否 | 否 | 已接入 |
| 常用视图：存在风险项目 | `2:4107` · Frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/views/view-risk-projects.png` | 第四行图标 | 否 | 否 | 已接入 |
| 常用视图：待审批项目 | `2:4122` · Frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/views/view-pending-approval.png` | 第五行图标 | 否 | 否 | 已接入 |
| 快捷操作：新建项目 | `2:4144` · 项目中心 · 20×20 | PNG · SCALE 1 · contentsOnly | `assets/actions/action-create-project.png` | 第一项图标槽位 | 否 | 否 | 已接入 |
| 快捷操作：项目补录 | `2:4150` · 项目中心 · 20×20 | PNG · SCALE 1 · contentsOnly | `assets/actions/action-project-entry.png` | 第二项图标槽位 | 否 | 否 | 已接入 |
| 快捷操作：暂存项目 | `2:4158` · 项目中心 · 20×20 | PNG · SCALE 1 · contentsOnly | `assets/actions/action-save-draft.png` | 第三项图标槽位 | 否 | 否 | 已接入 |
| 左侧导航右向箭头 | `2:3225` · 10005 3 · 12×12 | PNG · SCALE 1 · contentsOnly | `assets/icons/nav-chevron.png` | 带下级页面入口的一级菜单右侧箭头 | 否 | 否 | 已接入 |
| 顶部：搜索图标 | `2:3300` · Frame · 18×18 | PNG · SCALE 1 · contentsOnly | `assets/top/search.png` | 搜索框内图标 | 否 | 否 | 已接入 |
| 顶部：设置图标 | `2:3305` · Frame 1142815824 · 32×32 | PNG · SCALE 1 · contentsOnly | `assets/top/settings.png` | 设置按钮自身视觉 | 否 | 否 | 已接入 |
| 顶部：通知图标 | `2:3308` · Frame 1142815821 · 32×32 | PNG · SCALE 1 · contentsOnly | `assets/top/notice.png` | 通知按钮自身视觉 | 否 | 否 | 已接入 |
| 顶部：用户头像 | `2:3314` · Group 32 · 34×34 | PNG · SCALE 1 · contentsOnly | `assets/top/user-avatar.png` | 用户区头像 | 否 | 否 | 已接入 |
| 顶部：用户下拉箭头 | `2:3323` · 10005 7 · 12×12 | PNG · SCALE 1 · contentsOnly | `assets/top/user-caret.png` | 用户区下拉箭头 | 否 | 否 | 已接入 |
| 全屏展示图标 | `2:3353` · Frame · 14×14 | PNG · SCALE 1 · contentsOnly | `assets/hero/fullscreen.png` | 全屏展示按钮图标 | 否 | 否 | 已接入 |
| 快捷操作：自定义箭头 | `2:4139` · frame · 14×14 | PNG · SCALE 1 · contentsOnly | `assets/actions/customize-arrow.png` | 快捷操作标题右侧箭头 | 否 | 否 | 已接入 |

## 项目全周期预览：Figma 矢量图标接入

以下节点由“项目全周期预览”设计上下文直接提供其精确 SVG 矢量导出；按本轮要求本地化并仅用于对应阶段图标。52px 图标底板为 Figma 同级矩形的原始渐变参数，保留为 DOM 基础图形。

| 页面元素 | Figma 节点 | 本地文件 | 页面用途 | 状态 |
| --- | --- | --- | --- | --- |
| 策划阶段主图标 | `2:3389` · ri-building-fill · 26.918×26.918 | `assets/stage/stage-planning-icon.svg` | 策划图标底板中心 | 已接入 |
| 储备阶段主图标 | `2:3409` · Frame · 24×24 | `assets/stage/stage-reserve-icon.svg` | 储备图标底板中心 | 已接入 |
| 签约阶段主图标 | `2:3430` · ri-building-fill · 26.918×26.918 | `assets/stage/stage-sign-icon.svg` | 签约图标底板中心 | 已接入 |
| 投产阶段主图标 | `2:3471` · ri-building-fill · 26.918×26.918（内层图形 24×24） | `assets/stage/stage-production-icon.svg` | 投产图标底板中心 | 已接入 |

## Export Settings 扫描索引

以下为 `2:3179` 子树中发现的全部 Export Settings 节点。均为 PNG、SCALE 1、contentsOnly；未列入“已接入资源”的节点本轮不使用。

| 节点 | 名称 | 类型 | 尺寸 | 所属区域 |
| --- | --- | --- | --- | --- |
| `2:3179` | 工作台-领导查看员-高保真-全展示-改版-样式二 | FRAME | 1440×1446 | 整页 |
| `2:3186`、`2:3196`、`2:3203` | 导航菜单-图标、产业链图谱、分析研判 | INSTANCE | 20×20 | 左侧导航 |
| `2:3205`、`2:3225`、`2:3293` | 10005 2、10005 3、Frame | FRAME | 12×12、12×12、16×16 | 左侧箭头/收起 |
| `2:3300`、`2:3305`、`2:3308`、`2:3314`、`2:3323` | Frame、Frame 1142815824、Frame 1142815821、Group 32、10005 7 | FRAME/GROUP | 18×18、32×32、32×32、34×34、12×12 | 顶部导航 |
| `2:3339` | Frame 1142815628 | FRAME | 928×216 | 项目全周期预览 |
| `2:3353` | Frame | FRAME | 14×14 | 全屏展示 |
| `107:8167`、`107:8173`、`107:8178`、`107:8050`、`107:8187` | Group 2085663121/20/19/17/18 | GROUP | 166.4×88 | 五阶段卡背景 |
| `2:3449` | Frame 1142817151 | FRAME | 52×52 | 开工阶段图标 |
| `2:3493`、`2:3644`、`2:4139` | frame | FRAME | 14×14 | 更多箭头 |
| `2:4066`、`2:4081`、`2:4094`、`2:4107`、`2:4122` | frame / Frame | FRAME | 18×18 | 常用视图 |
| `2:4144`、`2:4150`、`2:4158` | 项目中心 | FRAME | 20×20 | 快捷操作 |
