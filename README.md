# 烬途 | Ashpath

![build](https://img.shields.io/badge/build-passing-brightgreen) ![license](https://img.shields.io/badge/license-MIT-blue)

> 基于 Vue 3 + TypeScript + Vite 的 Steam 风格个人博客，追求极速、优雅与现代化内容展示。

## 1. 特性 (Features)

- ⚡ 极速：Vue 3 组合式 API + Vite 4，HMR 毫秒级热更新
- 📦 零配置：内置 TypeScript、ESLint、Prettier、自动引入，克隆即可开发
- 🎨 主题随心：CSS 变量 + UnoCSS 原子化，一键切换亮色 / 暗色 / Steam 经典绿
- 🧩 组件即页面：Markdown 渲染、Shiki 代码高亮、Giscus 评论、标签云、归档、友链、记录热力图、学习进度等全部封装为 `<Blog*>` 组件
- 📱 多端适配：响应式布局，完美支持桌面与移动端
- 📚 依赖精简：仅保留核心依赖，Tree-Shaking 后产物 < 150 kB（gzip）

## 2. 历史版本变化

v1版本
> 基于纯 HTML + CSS 的静态页面，功能较为简单只具备基础功能，仅支持桌面端浏览  
![v1 首页](./src/assets/images/showPic/index_v1.png)

v2版本
> 迁移至 Vue 2，引入响应式布局，**重构多个页面逻辑和布局**，仅支持桌面端浏览
![v2 首页](./src/assets/images/showPic/index_v2.png)

v3版本（最新版）
> 优化多个页面的样式布局和交互，**新增移动端适配（重大更新）**
移动端：  
![v3 移动端](./src/assets/images/showPic/index_v3_1.jpeg)  
桌面端：  
![v3 桌面端](./src/assets/images/showPic/index_v3_2.jpeg)

v4版本
> 全站更名 **烬途 | Ashpath**：全新篝火 Favicon、站点标题与描述更新、专属 404 页面  
> ![v4 导航 Logo](./src/assets/images/showPic/Logo_v4.png)  
> **记录页 UI 现代化重构**：时间线归档布局、主题色联动热力图，移动端自适应  
> 桌面端：  
> ![v4 记录页桌面端](./src/assets/images/showPic/Records_v4.png)  
> 移动端：  
> ![v4 记录页移动端](./src/assets/images/showPic/Records_v4_mobile.png)

</details>

## 3. 更新

### 3.1 功能更新
> 新增记录页的热力图展示  
> ![记录页热力图](./src/assets/images/showPic/Records_v2.jpeg)  
> 新增LEARNING页，展示个人学习记录   
> 重构汽车详情页，优化信息层级与视觉动线，提升浏览体验  
> ![汽车详情页](./src/assets/images/showPic/carDetailShow.png)

### 3.2 问题修复
> 路由模式调整：为兼容 GitHub Pages 的静态托管，将 history 模式改为 hash 模式，避免刷新 404；同时统一 base 路径为 `/`，解决子资源加载失败问题

### 3.3 v4.0 版本更新

**站点更名：烬途 | Ashpath**
> 踏灰烬而行，记录代码实践、技术思考与旅途札记。

- 站点标题、导航 Logo 更新为「烬途 · Ashpath」，新增搜索引擎描述的 meta description
- 新增单线篝火 `favicon.svg`（深/浅双主题描边配色），替换原 tiger 图标
- 新增 404 页面，文案「前路断绝，唯有余烬尚存。」；页脚更新为 Ashpath © 2026

**记录页（Records）UI 现代化重构**
> 功能零变更，仅重做视觉与信息层级。

- 文章列表改为**时间线归档**：左侧日期列（日 + 月份缩写）+ 连续时间轴 + 节点圆点，hover 高亮联动
- 卡片化设计：统一圆角、细边框与主题色辉光，保留入场动画与全部筛选交互
- 侧栏改为吸顶布局：统计卡 + 筛选卡（胶囊化筛选按钮、区块虚线分隔）
- **配色接入全局主题变量**：热力图色阶跟随设置页主题色实时联动（原为硬编码蓝）
- 移动端：时间线收起为行内日期，筛选抽屉 / 遮罩 / 触发按钮行为保持不变

### 3.4 v4.1 版本更新

**汽车模块**

- **品牌库扩充**：新增劳斯莱斯、宾利、法拉利、兰博基尼、迈凯伦、阿斯顿·马丁 6 个超豪华品牌，以及自主豪华品牌红旗，品牌总数达到 32 个
- 每个品牌补齐简介、品牌历史、核心技术、经典车型、在售车型与「品牌&车型架构图」，品牌详情页同步重构信息层级与展示样式
- 品牌列表按「超豪华 / 一线豪华 / 二线豪华 / 主流」分组展示，并新增英系车、意系车地区标签配色
- **车型库更新**：新增红旗 H5 / H9 / 国礼、小米澎程 N70 / N90 等车型；更新小米 SU7（2026 款 Pro）、宝马 i3（新世代）等车型数据；修正沃尔沃 XC90 配图
- **详情页重构**：图片轮播指示器改为圆形描边样式，参数网格支持悬停高亮、点击跳转对应基础知识章节，特殊款入口按钮重新设计
- **标签体系统一**：能源 / 车身 / 尺寸标签采用低饱和度配色，插混并入混动，尺寸标签按小型到大型采用由浅至深的灰色阶
- **汽车主页**：品牌介绍卡片启用真实车标合集封面；新增懂车帝销量抓取接口（本地 dev server），支持「更新数据」一键刷新全球 / 中国 TOP10、价格段与近半年 TOP50 图表
- **汽车基础知识**：分类体系重构为「资料」，新增《汽车文化入门》科普文档，并补充数据加载逻辑注释

**学习与记录**

- 学习页新增「理财」选项卡与独立理财学习页面，路由为 `/learning/finance`
- Learning、MySpace 页面字体统一为 MotivaSans（本地 @font-face 引入），中文回退 AlibabaPuHuiTi，标题加粗、正文常规
- 记录页重构为「左侧记录列表 + 右侧吸顶侧栏（统计 / 热力图 / 筛选）」，新增列表与网格视图切换，热力图改为单色梯度

**界面与工程**

- 引入 GTA 6 风格视觉：设置页重做（字体与主题预览面板）、记录页筛选与选中态、汽车模块卡片与交互样式统一
- 引入 Barlow Condensed / Noto Sans SC 展示字体（异步加载，离线自动回退系统字体），简化导航 Logo 悬浮动效
- 新增车型筛选下拉组件（FilterSelect）与销量抓取脚本，补充本地数据接口配置，构建产物同步更新

## 4. 安装 (Installation)

Node.js ≥ 18 与 pnpm ≥ 8 为推荐环境；npm / yarn 亦可。

```bash
# 克隆项目
git clone https://github.com/AshenoneZJX/AshenoneZJX.github.io.git

# 进入目录
cd AshenoneZJX.github.io

# 安装依赖
npm install

# 开发启动
npm run serve

# 同步部署到 GitHub Pages
sh deploy.sh
```