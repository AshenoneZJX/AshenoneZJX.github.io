# 烬途 | Ashpath

> 踏灰烬而行，记录代码实践、技术思考与旅途札记。

烬途是用 Vue 2 构建的个人博客。这里收录技术笔记、生活随笔和汽车知识，也提供个人经济看板和学习专题。文章与内置数据随站点构建，页面通过 GitHub Pages 静态发布。

[访问博客](https://ashenonezjx.github.io/) · [核心功能](#核心功能) · [快速开始](#快速开始) · [内容维护](#内容维护) · [构建与部署](#构建与部署) · [版本历史](#版本历史) · [AI 开发约定](./AGENTS.md)

**维护入口**　[写一篇日志](#新增记录) · [引用文章附件](#文章附件) · [添加汽车资料](#汽车知识与文档) · [维护车型与品牌](#维护车型与品牌) · [更新销量](#更新销量数据)

## 核心功能

站点采用深色界面和响应式布局。[Vue Router](./src/router/index.js) 使用 Hash 模式，下面的路径可以直接接在站点域名或本地服务地址后。

| 页面 | 路径 | 可以做什么 |
| --- | --- | --- |
| 首页 Home | `/#/` | 查看个人资料、社交链接和各模块的快捷入口 |
| 记录 Records | `/#/records` | 按分类、年份或日期范围筛选文章，查看每周发文热力图 |
| 个人空间 MySpace | `/#/mySpace` | 进入汽车主页、数码、摄影或个人经济 |
| 个人经济 Finance | `/#/mySpace/finance` | 切换月份和年度，查看示例收支、投资和资产配置趋势 |
| 学习 Learning | `/#/learning` | 进入雅思 `/#/learning/ielts` 或理财学习 `/#/learning/finance`，浏览主题卡片 |
| 设置 Settings | `/#/settings` | 预览 6 种主题色以及标题、正文字体，预览不会更改全站设置 |

### 阅读与写作

日志按日期倒序排列，可切换卡片、网格和紧凑视图。浏览器会记住上次选择。卡片视图将日期与分类放在标题后，摘要最多显示两行。打开文章后，可以通过目录跳转到小节、复制代码块，或切换到上一篇和下一篇。

桌面端右侧显示统计、每周发文热力图和筛选条件，移动端通过抽屉打开。热力图最早可切换至 2023 年。切换热力图年份只影响图表，筛选文章请使用分类、日期范围或快捷年份按钮。

文章以 Markdown 文件保存在仓库中。构建时自动收集文章，页面加载时读取元数据并生成列表，无需单独维护文章索引。写作示例见[新增记录](#新增记录)。

### 个人经济

[个人经济看板](./src/views/MySpace/Finance/Finance.vue) 包含财务总览、工作收入、副业与投资、消费分析、五险一金、资产配置和年度报告。点击指标卡可切换趋势图，月度视图可比较近 6 个月或 12 个月的数据。

目前仅展示 [2025 至 2026 年的虚构月报](./src/data/finance/demo.js)。年度卡片显示各月比例的算术平均值，资产配置取年末数据。各指标的统计口径见 [sections.js](./src/views/MySpace/Finance/sections.js)。

**隐私边界**　看板尚未接入外部文件导入、身份验证或私人账本。后续计划从已有记账系统导入月度汇总，文件格式待定。公开页面只展示比例和趋势，请将真实金额、交易明细及账本备份保存在项目目录之外。

### 汽车模块

从 `/#/mySpace/cars-home` 进入汽车主页，查看全球和中国销量 TOP10、各价格区间榜单与近半年 TOP50。**只有本地开发服务器提供「更新数据」接口**，静态站点展示构建时打包的数据。

| 入口 | 功能 |
| --- | --- |
| 车型总览 `/#/mySpace/cars` | 按能源、车身、品牌和尺寸筛选。详情页支持图片轮播、查看大图、从参数跳转到知识章节，部分车型有特殊款入口 |
| 品牌介绍 `/#/mySpace/brands` | 按超豪华、一线豪华、二线豪华和主流分组。各品牌提供历史和技术介绍，经典车型、在售车型和架构图按资料完整度展示 |
| 汽车基础知识 `/#/mySpace/car-basics` | 按分类阅读车身尺寸、动力传动、底盘悬架及汽车文化等文章 |
| 相关资料 `/#/mySpace/car-docs` | 浏览资料卡片，打开 PDF 阅读弹窗。当前文档清单为空，见[登记方法](#汽车知识与文档) |

当前数据包含 **32 个品牌、94 条车型记录**。品牌库还收录了暂无关联车型的品牌，因此品牌列表与车型筛选中的品牌数量可能不同。

## 技术栈

| 用途 | 技术 |
| --- | --- |
| 页面与路由 | Vue 2.7、JavaScript、Options API、Vue Router 3 |
| 开发与构建 | Vue CLI 4、Webpack 4、Babel、ESLint |
| 文章加载与渲染 | raw-loader、gray-matter、markdown-it、markdown-it-mark |
| 图表与品牌架构图 | ECharts 5、Mermaid 8 |
| 外观与排版 | CSS 变量、组件样式、媒体查询、本地字体和 Google Fonts |

依赖声明见 [package.json](./package.json)，具体版本见 [package-lock.json](./package-lock.json)。

## 项目结构

```text
├── public/                  # 直接发布的静态资源、站点图标和 404 页面
│   ├── brand-logos/         # 汽车品牌标志
│   └── docs/car/            # 汽车资料及封面，首次添加文件时创建
├── scripts/                 # 汽车销量抓取与表格转换脚本
├── src/
│   ├── assets/              # 字体、图片、全局样式
│   ├── components/Shared/   # 导航、文章目录、Markdown 阅读器等
│   ├── constants/           # 外观预设和响应式布局配置
│   ├── content/             # Markdown 原文和文章附件
│   │   ├── records/         # 日志，可按子目录归档
│   │   ├── car-basics/      # 汽车知识文章
│   │   └── assets/          # 文章共用的图片等附件
│   ├── data/                # 文章加载逻辑、车型、品牌及销量数据
│   │   ├── records/         # 日志解析
│   │   ├── car/             # 汽车数据、资料清单与文章解析
│   │   └── finance/         # 公开看板的虚构数据
│   ├── router/              # 页面路由
│   ├── views/               # 首页、记录、个人空间、学习、设置
│   ├── App.vue              # 全局页面布局
│   └── main.js              # 应用入口
├── AGENTS.md                # AI 开发约定与验证清单
├── vue.config.js            # 开发接口与 Webpack 配置
└── deploy.sh                # GitHub Pages 发布脚本
```

## 快速开始

准备 Git、Node.js 和 npm。销量抓取脚本使用 Node.js 内置的 `fetch`，建议使用 Node.js 18 或更高版本。

```bash
git clone https://github.com/AshenoneZJX/AshenoneZJX.github.io.git
cd AshenoneZJX.github.io
npm install
npm run serve
```

打开终端输出的本地地址。只浏览文章和内置图表时，无需运行销量脚本或准备 Excel 文件。

| 命令 | 用途 |
| --- | --- |
| `npm run serve` | 启动开发服务器及本地销量接口 |
| `npm run lint -- --no-fix` | 检查代码，保留源文件原样 |
| `npm run lint` | 检查代码并自动修复可修复的问题 |
| `npm run build` | 构建静态站点，输出到 `dist/` |

## 内容维护

### 新增记录

在 [src/content/records/](./src/content/records/) 下创建 Markdown 文件，例如 `Dev/first-note.md`。可以用子目录整理文件，但请让文件名在整个记录目录中保持唯一。详情页用去掉扩展名的文件名作为 ID，示例文章的地址为 `/#/records/first-note`。

```markdown
---
date: 2026-03-17
category: Dev
excerpt: 记录第一次搭建博客时遇到的路由问题。
---

# 我的第一篇记录

## 为什么使用 Hash 路由

刷新文章详情页时，浏览器仍然请求站点根目录。
```

[文章加载器](./src/data/records/records.js) 取正文中第一个一级标题作为标题，未找到时使用文件名。分类字段用单数 `category`，缺省为 `Dev`。省略 `excerpt` 时，可以用 `<!-- more -->` 标记摘要的结束位置。建议写明日期，避免缺省日期随加载时间变化。

### 文章附件

把图片等本地资源放入 [src/content/assets/](./src/content/assets/)，可按 `records/`、`car-basics/` 等子目录分类。Markdown 中使用以 `/content/assets/` 开头的站点根路径，并保留子目录和文件名大小写。

```markdown
![自动挡位示意图](/content/assets/automatic_gear_positions.svg)
```

[vue.config.js](./vue.config.js) 通过 `copy-webpack-plugin` 将附件复制到 `dist/content/assets/`，跳过各层目录中的 `*.md` 和 `.DS_Store`。例如，上面的图片来自 [automatic_gear_positions.svg](./src/content/assets/automatic_gear_positions.svg)。新增附件后，在文章详情页检查图片能否加载。

### 汽车知识与文档

**知识文章**　将 Markdown 直接放在 [src/content/car-basics/](./src/content/car-basics/) 下。[加载器](./src/data/car/carBasics.js) 只读取这一层的 `.md` 文件。标题和摘要沿用日志写法，缺省分类为「资料」，列表按标题排序。

**资料文件**　先将 PDF、Word 等文件和可选封面放到 `public/docs/car/`，目录不存在时创建。再在 [carDocs.js](./src/data/car/carDocs.js) 的默认导出数组中添加条目。每个条目使用唯一的 `id`，`file` 与 `cover` 只填写该目录下的文件名。

```js
{
  id: 1,
  title: '汽车产品手册',
  description: '车型配置与参数说明',
  file: '汽车产品手册.pdf',
  type: 'pdf',        // pdf | word | other
  cover: '封面图.png', // 可选，自定义封面
  words: '1.2万',     // 可选，手动统计
  pages: 36,          // 可选，手动填写
  size: '2.3 MB'      // 可选，例如服务器未返回文件大小时填写
}
```

在 `/#/mySpace/car-docs` 检查卡片。省略 `cover` 时，PDF 使用浏览器内嵌预览，其他类型显示文件类型标识。省略 `size` 时，页面尝试通过 `HEAD` 请求读取 `Content-Length`。当前 [CarDocs.vue](./src/views/MySpace/Car/CarDocs.vue) 只为 PDF 提供阅读弹窗和新窗口入口，Word 等文件仅展示资料信息。

重新构建并发布后，文件可通过 `/docs/car/文件名` 访问。即使没有登记到清单，`public/` 中的文件也会随站点发布。

### 维护车型与品牌

1. 在 [cars.json](./src/data/car/cars.json) 中添加车型，使用唯一的 `id`。按现有条目填写 `brand`、`title`、`images`、`energy`、`body`、`sizeClass` 和 `specs` 等字段。标题采用「品牌 车型」格式，例如「丰田 卡罗拉」，便于品牌详情页关联车型。
2. 在 [brandDetails.json](./src/data/car/brandDetails.json) 中用相同的品牌名作为键。品牌标志放入 [public/brand-logos/](./public/brand-logos/)，通过 `brandLogo` 引用。架构图可使用 `mermaid` 或 `sub_brands.list` 数据。
3. 在 [BrandList.vue](./src/views/MySpace/Car/BrandList.vue) 的 `brandCategoryMap` 中检查分组。没有单独指定分组的品牌默认归入「主流品牌」。

### 更新销量数据

**本地预览**　运行 `npm run serve`，进入汽车主页并点击「更新数据」。[开发服务器](./vue.config.js) 通过 `POST /api/car-data/update` 调用[销量抓取脚本](./scripts/car-sales-fetcher.js)，将带时间戳的快照和 `latest.json` 写入 `src/data/car/`。再次打开页面时，`GET /api/car-data/latest` 会读取最近一次快照。

**发布到静态站点**　[汽车主页](./src/views/MySpace/Car/CarsHome.vue) 在本地接口不可用时读取下表中的内置文件。只更新 `latest.json` 不会改变 GitHub Pages 上的图表。更新内置文件后，需要重新构建并发布。

| 图表 | 本地「更新数据」的来源 | 静态站点使用的数据 |
| --- | --- | --- |
| 全球 TOP10 | 沿用内置数据 | [sales.json](./src/data/car/sales.json) 的 `global_top10` |
| 中国 TOP10 | 懂车帝近一年销量 | `sales.json` 的 `china_top10` |
| 价格区间榜 | 最近可用月份，缺少月度数据时回退到近一年 | `sales.json` 的 `price_segments` |
| 近半年 TOP50 | 懂车帝滚动近半年销量 | [dcd_half_year_top50.json](./src/data/car/dcd_half_year_top50.json) |

如需把本地快照中的中国榜和价格区间榜发布到静态站点，将 `latest.json` 的 `chinaTop10` 和 `priceSegments` 分别同步到 `sales.json` 的对应字段。请保留文件中的其他数据。

另有两个独立的维护命令，都会写入 `src/data/car/`。

- `npm run fetch:dcd-sales` 从懂车帝抓取近半年榜单，覆盖 `dcd_half_year_top50.json`。本地已有快照时，页面仍优先展示快照。
- `npm run convert:sales2025` 读取 `2025_dcd_sales_rank.xlsx` 的第一个工作表，生成同名 JSON。仓库未附带原始 Excel 文件，运行前需将其放入上述目录。

## 构建与部署

执行 `npm run build` 后，将 `dist/` **目录内的文件**发布到静态站点根路径。文章附件、品牌标志和部分页面链接使用以 `/` 开头的路径，部署到子目录时需检查这些引用。

Hash 路由让浏览器在刷新 `/#/records` 等页面时仍请求站点根目录。[public/404.html](./public/404.html) 供静态托管服务处理不存在的文件路径，未匹配的 Hash 路由不会触发该页面。

> [!WARNING]
> [deploy.sh](./deploy.sh) 会重新构建站点，在 `dist/` 中初始化 Git 仓库并提交产物，然后**强制推送**到 `AshenoneZJX/AshenoneZJX.github.io` 的 `gh-pages` 分支，可能覆盖远端分支历史。脚本写死了目标地址，修改本地 `origin` 不会改变推送目标。

如需使用该脚本，请先核对目标仓库、分支和写入权限，并在 GitHub Pages 中选择 `gh-pages` 分支的根目录作为发布来源。确认后在项目根目录运行 `sh deploy.sh`。

## 版本历史

以下版本号记录站点的界面和功能演进，与 `package.json` 中的包版本分别维护。截图保留各阶段的页面样式。

### 近期改动（未编号）

- 个人空间新增独立的个人经济看板。学习区保留原有的理财学习入口。
- 日志列表改为简洁的文章索引，更新三种视图的排版、侧栏筛选和热力图年份范围。
- 站点图标改用火焰与小径图案，[SVG 主图标](./public/favicon.svg) 与 [ICO 备用图标](./public/favicon.ico) 同步更新，404 页复用 SVG。

### v4.1 · 汽车、学习和记录

- 新增劳斯莱斯、宾利、法拉利、兰博基尼、迈凯伦、阿斯顿·马丁和红旗。品牌库扩展至 32 个品牌，按四个级别分组，补充品牌历史、经典车型、在售车型和架构图。
- 新增红旗 H5、H9、国礼和小米澎程 N70、N90，更新小米 SU7、宝马 i3 等车型资料，修正沃尔沃 XC90 配图。
- 统一能源、车身和尺寸标签，引入 `FilterSelect` 筛选组件。调整图片轮播、参数交互及特殊款入口，支持从参数跳转到知识章节。
- 汽车主页更新品牌封面，接入本地销量抓取和快照。汽车基础知识补充《汽车文化入门》。
- 学习模块新增理财页面。记录页采用左侧文章列表和右侧吸顶侧栏，增加视图切换，热力图改为单色梯度。
- 设置页增加字体与主题色预览。部分页面引入 GTA 6 风格的标题和选中态，搭配 MotivaSans、阿里巴巴普惠体、Barlow Condensed 和 Noto Sans SC。

### v4.0 · 站点更名与记录页改版

![烬途 · Ashpath 导航标志](./src/assets/images/showPic/Logo_v4.png)

全站更名为「烬途 | Ashpath」，更新站点标题、描述、篝火图标和页脚，新增专属 404 页面。记录页在这一阶段采用时间线布局、随主题色变化的热力图和吸顶筛选侧栏，移动端保留抽屉式筛选。

<details>
<summary>查看 v4.0 记录页历史截图</summary>

| 桌面端 | 移动端 |
| --- | --- |
| ![v4.0 记录页桌面端](./src/assets/images/showPic/Records_v4.png) | ![v4.0 记录页移动端](./src/assets/images/showPic/Records_v4_mobile.png) |

</details>

### v3 · 移动端适配

调整多个页面的布局与交互，增加移动端支持。后续更新加入发文热力图和学习入口，重构汽车详情页，并切换到 Hash 路由以适配 GitHub Pages。

<details>
<summary>查看 v3 首页及早期功能截图</summary>

| 桌面端首页 | 移动端首页 |
| --- | --- |
| ![v3 桌面端首页](./src/assets/images/showPic/index_v3_2.jpeg) | ![v3 移动端首页](./src/assets/images/showPic/index_v3_1.jpeg) |

![早期记录页热力图](./src/assets/images/showPic/Records_v2.jpeg)

![早期汽车详情页](./src/assets/images/showPic/carDetailShow.png)

</details>

### v2 · 迁移至 Vue 2

重构多个页面的逻辑和布局，开始引入响应式设计，主要面向桌面端。

<details>
<summary>查看 v2 首页</summary>

![v2 首页](./src/assets/images/showPic/index_v2.png)

</details>

### v1 · 静态首页

使用 HTML 和 CSS 搭建最初的桌面端页面。

<details>
<summary>查看 v1 首页</summary>

![v1 首页](./src/assets/images/showPic/index_v1.png)

</details>

## 许可证

仓库目前未附带 `LICENSE` 文件。字体、车标和图片等第三方资源的使用条件请参照各自来源。
