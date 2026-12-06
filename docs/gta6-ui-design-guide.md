# GTA 6 系统界面 UI / UX 风格拆解与前端复刻指南

> 版本：v2.1 · 2026-11-22  
> 适用对象：前端工程师、UI/UX 设计师、独立开发者  
> 依据：`C:\Users\Ashenone\Desktop\GTA6风格UI` 中的 12 张实机截图（中文版），含改车行喷漆区局部放大图与大地图  
> 范围：暂停菜单、大地图、概要 / 进度、改车行、武器改装、设置、武器轮盘与 HUD  
> 不含：手机 / iFruit App、社交信息流、游戏内网页

> **v2.1 主要修正（“像不像”的关键）**  
> 1. **标题与数字是粗窄斜体**：部件名用极粗中文（`Noto Sans SC` 900）+ 轻微斜切；“5 / 8”“4.7”等数字用 `Barlow Condensed / Oswald` 700 Italic。v2.0 的“标题用常规字重”结论作废。  
> 2. **色板是带光泽的漆块**：约 120×110，斜向高光 + 柔和渐变 + 内描边，左下角黄色价签；选中项外加 3px 白描边。  
> 3. **色系筛选是斜切梯形 tab**（`skewX(-12deg)`），不是圆角胶囊；激活项白底黑字，未激活深灰斜块，两端是**方形** `L1 / R1` 键帽。  
> 4. **价格行 = 白色圆角“免费”徽章 + 紫色钱包 + 绿色钞票 + 划线原价**，四件套同时出现。  
> 5. **“亮光”用圆形光圈图标**，不用菱形；“折扣”用黄色价签图标；色板下方有一条细进度线。  
> 6. `L1 / R1` 与地图右下提示用**方形深底键帽**；改车行底部的 `✕ / ○` 仍是圆形手柄 glyph。  
> 7. 保留 v2.0 的结构结论：全屏场景 + 局部 scrim、浅色选中条、粉色只做点线边。

> **标注约定**  
> 「实机」= 截图中可直接观察到的细节。  
> 「推断」= 截图未展示、为保证可落地补全的建议。  
> 文中尺寸以 1024×640 截图按比例折算，实际 4K 界面请按 `vw / vh` 等比缩放。

---

## 0. 参考图清单与一句话结论

| 文件 | 界面 | 关键证据 |
| --- | --- | --- |
| `屏幕截图 2026-11-22 180622.png` | 暂停菜单根页（设置选中） | 左侧粉色 VI 线框标；六个一级菜单；选中项为浅色实心条；右侧章节信息；背景为模糊游戏画面 |
| `屏幕截图 2026-11-22 180841.png` | 暂停菜单根页（游戏选中） | 同上，确认选中条是白 / 浅灰，不是粉色 |
| `屏幕截图 2026-11-22 180655.png` | 设置 / 控制方案 | 顶部六段标签，激活段为白色块；左侧预览列表 1/9；中央手柄映射图；底部四组按键提示 |
| `屏幕截图 2026-11-22 180819.png` | 进度 | 顶部 地图 / 概要 / 进度，激活项为粉色；四张摄影卡片；1/12；底部选择 / 退出 |
| `地图.png` | 大地图 | 左侧“抢劫”任务面板；浅色航拍底图；右上双行货币；右下方形键帽提示；左下时钟 |
| `屏幕截图 2026-11-22 181936.png` | 改车行 / 重新喷漆 | 全屏车库；横向漆块（6 块可见 + 右箭头）；免费徽章 + 双货币 + 划线价；“亮光”；斜切色系 tab |
| `屏幕截图 2026-11-22 182001.png` | 改车行 / 外观 | 顶部六标签；左侧四项列表；右下车辆卡；底部“准备好后离开” |
| `屏幕截图 2026-11-22 182018.png` | 改车行 / 性能 | 五项滑杆数值；评级；价格 $390；2/2；“未拥有” |
| `屏幕截图 2026-11-22 182123.png` | 武器轮盘 | 八槽环形；中心武器名；选中槽白边 + 粉条；武器 / 物品标签；左上三条状态条 |
| `屏幕截图 2026-11-22 182213.png` | 武器改装 / 配件 | 与改车行同一骨架；右侧四项属性；右上“已购买” |
| `屏幕截图 2026-11-22 182244.png` | 武器贴膜 | “专属”青色徽章；“现金不足”红色提示；六个贴膜色板 |

> `地图.png` 顶部的弹幕文字属于直播聊天，不是游戏 UI，复刻时忽略。

**一句话配方**：把世界冻结成背景，用一层从左到右淡出的深色遮罩承载导航，用白色实心条表示“当前”，用粉 / 青 / 绿 / 红只标记状态，其余交给摄影与排版。

### 三类界面的分工

| 界面 | 核心任务 | 背景 | 版式母题 |
| --- | --- | --- | --- |
| 暂停菜单 / 地图 | 导航、看世界、设路线 | 模糊游戏画面 / 航拍地图 | 左侧窄导航 + 顶部标签 + 全屏内容 |
| 改车行 / 武器改装 | 选件、比较、购买 | 车库 / 工坊实景 | 左侧列表 + 中央实物 + 右下属性卡 |
| 设置 / 进度 | 快速修改、浏览收藏 | 紫红渐变 + 棕榈剪影 | 顶部分段标签 + 左预览 + 中央图解 / 卡片 |

---

## 1. 设计基因：它为什么看起来像 GTA 6

### 1.1 菜单是“冻结世界的叠加层”

实机中，暂停菜单、设置、武器轮盘都没有把画面切换成纯黑应用页：

- 打开菜单时，游戏画面被冻结并轻度模糊，仍然可见颜色与轮廓。
- 设置与进度使用紫红渐变 + 棕榈树剪影，延续迈阿密的场所感。
- 改车行直接使用车库实景：青绿瓷砖、轮胎架、海报、暖黄顶灯、红色车身。
- 大地图使用浅色航拍影像，而不是抽象示意图。

**前端转译**：每个页面先决定“背景是什么”，再决定“控件放哪里”。背景可以是照片、视频帧、渐变 + 剪影或 SVG 场景，但不应默认使用 `#0b0d11` 铺满。

### 1.2 结构：四层，而不是一堆卡片

| 层 | 内容 | 实机表现 |
| --- | --- | --- |
| 场景层 | 游戏画面 / 车库 / 航拍 / 渐变剪影 | 全屏、无边框、承担氛围 |
| 遮罩层 | 左导航 scrim、顶部标签条、底部提示 scrim | 半透明黑或白，边缘淡出 |
| 内容层 | 列表、车辆、地图、卡片、手柄图 | 直接叠在场景上 |
| 状态层 | 选中条、粉色圆点、白边、徽章、价格 | 小面积、高对比 |

### 1.3 左侧导航：窄、暗、浅色选中

- 宽度约屏宽 **24–29%**（1024 宽截图中约 250–300px）。
- 背景是从左到右淡出的黑色遮罩，透明度约 55% → 0%，**没有右边框**。
- 顶部是粉色 VI 线框标，尺寸约 76×60，距左上 18–20px。
- 菜单项：`地图 / 游戏 / 商店 / 帮助 / 摄影工坊 / 设置`，行高约 38px。
- 选中项是一条 **白色 / 浅灰实心条**，左右各留 8px，高约 34px，圆角 2–4px，文字变为深色。
- 未选中项为白色文字 + 20px 线性图标，图标与文字间距 12px。

**反例**：不要用粉色整行填充、不要给导航加 14px 大圆角卡片、不要让每个菜单项都有独立边框。

### 1.4 顶部标签：两套语法，不要混用

**A. 设置型分段条（实机）**

- 一整条半透明白 / 浅灰底（约 `rgba(255,255,255,.14)`），高 44–48px。
- 激活段是**纯白实心块 + 深色文字**，圆角 4px；未激活段为白字。
- 左侧有 `L1 / U` 类切换图标，右侧有 `R1`，提示还有后续标签。
- 实机可见：`控制方案 / 控制器 / 游戏玩法 / 显示 / 用户界面 / 镜头`；`R1` 说明后面还有标签（音频等，推断）。

**B. 改车行型文字标签（实机）**

- 一级分类没有整条底板，标签直接排在页头下方。
- `L1 专业改装套组 | 外观 | 车身 | 性能 | 车轮 | 内饰 R1`。
- 激活项通过**纯白文字 + 加粗**（可加 2px 白色下划线）区分，未激活为白 55%；不要做成六个白色大按钮。
- 二级筛选（喷漆色系）是另一套语法：**斜切梯形实心块**，见下条。

**B2. 斜切梯形筛选条（局部放大图，实机）**

- `L1 [推荐] [黑色] [灰色] [白色] [红色] [蓝色] [绿色] R1`。
- 每项是平行四边形：左右斜边约 12°，高 32–36px，块与块之间留 3–4px 缝。
- 激活项：纯白底 + 黑字 + `700`；未激活：`rgba(52,54,58,.82)` 深灰底 + 白字。
- 文字要反向斜切校正，保证字是正立的。
- 两端 `L1 / R1` 是**方形深色键帽**（约 26×22，圆角 3px），不是圆形 glyph。
- 这组筛选**不需要整条底板**，也不需要圆角胶囊。

**C. 进度型文字标签（实机）**

- `地图 / 概要 / 进度` 居中排列，激活项为**粉色文字**，可加 2px 粉色下划线。
- 适合少量一级视图切换，不适合超过 5 项。

### 1.5 选中态语法：浅色条 > 粉色填充

实机中“当前”几乎都用浅色实心条表达：

| 场景 | 选中表现 |
| --- | --- |
| 暂停菜单 | 白色 / 浅灰条，深色文字 |
| 改车行左侧列表 | 白色半透明条，深色文字 |
| 设置预设行 | 浅灰条，右侧 `1 / 3 ‹ ›` |
| 预览列表 | 粉色实心圆点，未选中为空心圆 |
| 武器轮盘 | 选中槽放大、白边、上下粉色细条 |
| 进度标签 | 粉色文字 + 下划线 |

**规则**：粉色只做“点、线、边”，不做“面”。整面高亮交给白色 / 浅灰。

### 1.6 品牌层要克制

- 暂停菜单的 VI 是**粉色线框**，面积很小，不参与信息层级。
- 改车行右下有 Vapid 手写体水印与轮播圆点，透明度低。
- 设置背景的棕榈剪影是**场景纹理**，不是装饰边框。
- 不要把 VI、Vapid、棕榈纹铺进列表行或按钮。

---

## 2. 视觉系统：可直接落地的 Token

### 2.1 色彩

#### UI 中性色

| Token | 建议值 | 用途 |
| --- | --- | --- |
| `--ui-white` | `#F4F1EA` | 主文字、选中条文字反色 |
| `--ui-white-pure` | `#FFFFFF` | 激活标签、武器槽边 |
| `--ui-ink` | `#14161C` | 浅色选中条上的文字 |
| `--ui-ink-soft` | `#3A3F4A` | 浅色条上的次级文字 |
| `--ui-dim` | `rgba(255,255,255,.62)` | 说明、未选中 |
| `--ui-dimmer` | `rgba(255,255,255,.38)` | 禁用、单位 |
| `--scrim-left` | `rgba(0,0,0,.62)` | 左导航遮罩起点 |
| `--scrim-panel` | `rgba(10,12,16,.62)` | 车辆卡 / 属性卡 |
| `--tab-strip` | `rgba(255,255,255,.14)` | 顶部分段条底 |
| `--selected-bar` | `rgba(255,255,255,.88)` | 选中条 |
| `--hairline` | `rgba(255,255,255,.18)` | 分隔线 |

#### 语义色

| Token | 建议值 | 唯一语义 | 实机证据 |
| --- | --- | --- | --- |
| `--accent-pink` | `#FF2E88` | 激活、焦点、选中槽边 | VI 标、进度激活字、预览圆点、武器槽粉条 |
| `--accent-cyan` | `#4FE3EA` | 专属 / 高级内容 | 武器贴膜的“专属”徽章 |
| `--accent-green` | `#5BE08A` | 金钱、已拥有 | 货币图标、“已购买” |
| `--accent-red` | `#FF4D4D` | 现金不足、危险 | “现金不足” |
| `--accent-amber` | `#F1A109` | 任务目标 / 暖光提示（少量） | 车库暖光、部分标记 |
| `--accent-blue` | `#4DA3FF` | 地图服务 / 信息点 | 地图部分图标 |
| `--accent-violet` | `#A06BFF` | 专注 / 银行图标 | 地图钱包图标、专注条 |

**配比**：场景与摄影 60%、白色信息层 30%、语义色 10%。语义色一旦跨语义复用，整套界面会立刻失去辨识度。

#### 场景调色板（实机）

| 场景 | 主色 | 辅助色 | 说明 |
| --- | --- | --- | --- |
| 暂停根页 | 蓝紫模糊 `#2A2550` | 粉 `#FF2E88` | 冻结画面 + 高斯模糊 |
| 设置 / 进度 | 紫红 `#6B3FA0 → #C05A9E` | 深紫棕榈 `#3A2048` | 渐变 + 剪影，上亮下暗 |
| 改车行 | 青绿瓷砖 `#1E4A46` | 车红 `#B8432F`、暖黄 `#F1C46A` | 实景车库，色彩丰富 |
| 大地图 | 浅绿 `#8FAE7A` | 水蓝 `#5FA9C4`、路白 `#E8E4D8` | 低饱和航拍 |
| 武器工坊 | 近黑 `#0A0B0D` | 枪灰 `#6C7178` | 聚光灯只照产品 |
| 武器轮盘 | 冻结画面 | 黑蒙层 55% | 保留环境色，压暗对比 |

### 2.2 字体：粗窄斜体是“像不像”的第一决定因素

v2.0 把标题写成常规字重的中文无衬线，这与实机不符。局部放大图里，“罪恶红”是**极粗、偏窄、略斜**的展示字；“5 / 8”“$400”是**窄体斜体数字**；只有说明与列表正文保持中常规字重。

| 用途 | 推荐字体 | 规格 |
| --- | --- | --- |
| 中文大标题 / 部件名 | `Noto Sans SC` 900（思源黑体 Heavy） | 900 + `skewX(-6deg)` + 字距 `-0.01em`，行高 1.05 |
| 拉丁展示字 / 数字 | `Barlow Condensed` / `Oswald` 700 Italic | 700 italic，`tabular-nums`，字距 `0.01em` |
| 金额 | `Barlow Condensed` 700（直立） | 18–22px；金额不倾斜，保持“票据感” |
| 页码计数 | `Barlow Condensed` 700 Italic | 24–30px，`5 / 8` 的斜杠两侧留 4px |
| 正文 / 列表 / 说明 | `Noto Sans SC` 500 | 13–16px，行高 1.45–1.55 |
| 标签 / 徽章 | `Noto Sans SC` 700 + `Barlow Condensed` 700 | 11–13px，字距 `0.04em` |
| 品牌 VI / 装饰 | 自绘 SVG 线框 | 仅用于 Logo，不用于正文 |

**字号阶梯（1024×640 折算）**

| 层级 | 字号 / 行高 | 字重 / 字形 | 示例 |
| --- | --- | --- | --- |
| 部件名（主标题） | 34–46 / 1.05 | 900 + skew −6° | 罪恶红 |
| 页面标题 | 26–32 / 1.15 | 900 + skew −6° | 海岸汽车护理 |
| 金额 | 18–22 / 1 | 700 italic 或直立 | $400 |
| 页码计数 | 24–30 / 1 | 700 italic | 5 / 8 |
| 列表 / 导航 | 15–17 / 1.4 | 500 | 重新喷漆 |
| 状态 / 徽章 | 12–13 / 1.2 | 700 | 免费、未拥有 |
| 说明 / 元信息 | 13–14 / 1.55 | 500 | 提升远程伤害。 |

**排版规则**

- 中文没有真正的窄体：用 **900 字重 + 轻微斜切 + 负字距** 模拟；斜切只作用于标题块，**正文任何时候都不斜**。
- 拉丁与数字才用真正的 Condensed Italic；金额保持直立，页码与计数用斜体。
- **全局数字统一走 `--font-num`**：金额、属性值、评级、页码、`L1 / R1`、色板计数、列表价格全都不例外；除金额外统一 `700 italic`，并且必须开启 `tabular-nums`。
- 不要在组件里回退到 Inter、系统默认数字或 `font-weight: 400` 的读数；数字是这套 UI 的“仪表盘”，字重和斜度必须一致。
- 中文旁边的状态词（`已拥有`、`色板`）保持中文无衬线，不要为了统一而把汉字也斜切。
- 大标题必须带**向右下的硬阴影**（`text-shadow: 2px 3px 0 rgba(0,0,0,.55)`）再叠一层柔和外阴影，否则在车库实景上会糊。
- 标题的字号要明显大于列表（≥ 2.2 倍），层级靠**字号 + 字重 + 斜切**，不要靠彩色。
- 不要给中文标题加宽字距，不要用 300/400 细体当大标题，不要用全大写拼音冒充英文。
- Inter 只适合说明正文与表单，不要再用它渲染大标题、金额和页码。

### 2.3 栅格与安全区

| 项目 | 实机折算（1024×640） | 建议实现 |
| --- | --- | --- |
| 左侧导航宽 | 250–300px | `clamp(240px, 26vw, 320px)` |
| 顶部标签高 | 44–48px | `clamp(42px, 6vh, 52px)` |
| 底部提示高 | 44–48px | `clamp(42px, 6vh, 52px)` |
| 页面左右内边距 | 16–24px | `clamp(16px, 2vw, 28px)` |
| 列表行高 | 34–38px | `36px` |
| 属性卡宽 | 300–320px | `clamp(280px, 30vw, 340px)` |
| 摄影卡片宽 | 约 245px，4 列 | `repeat(4, 1fr)`，间距 8px |
| 色板尺寸 | 约 120×110，一屏可见 6 块 | 横向 flex 轨道，`flex: 0 0 calc((100% - 5*10px)/6)`，最小 88px |
| 色系 tab | 高 32–36px，斜边 12° | `transform: skewX(-12deg)` + 内层反向 `skewX(12deg)` |
| 按键键帽 | 26×22 | `border-radius: 3px`，深底白字 |
| 武器槽 | 92×80，选中 150×100 | 按容器缩放 |

- 左侧导航与内容之间**不加分隔线**，靠遮罩淡出即可。
- 底部提示不占布局高度，使用绝对定位叠在场景上。
- 内容区必须给底部留 56–64px，避免被提示栏遮挡。

### 2.4 形状、材质与光影

| 元素 | 圆角 | 说明 |
| --- | --- | --- |
| 选中条 | 2–4px | 接近直角，保留工具感 |
| 激活标签 | 4px | 白色实心 |
| 属性卡 / 车辆卡 | 6–8px | 深色半透明 |
| 色板 / 贴膜块 | 3–4px | 渐变漆面 + 1px 内描边；选中外加 3px 白描边 |
| 色系 tab | 斜切平行四边形 | `skewX(-12deg)`，无圆角，无外框 |
| 摄影卡片 | 0–2px | 2px 黑边，像冲印照片 |
| 武器槽 | 4px | 选中 2px 白边 |
| 按键键帽 | 3px（方形） | 26×22，深底 + 白字，不用圆形 |
| 徽章（免费） | 4px | 白底黑字，左右内边距 8px |

**表面配方**

```css
.scrim-left {
  background: linear-gradient(90deg, rgba(0,0,0,.72), rgba(0,0,0,.42) 62%, transparent);
}

.panel {
  background: rgba(10, 12, 16, .62);
  border: 1px solid rgba(255, 255, 255, .16);
  border-radius: 8px;
  backdrop-filter: blur(10px) saturate(115%);
}

.selected-bar {
  background: rgba(255, 255, 255, .88);
  border-radius: 3px;
  color: #14161c;
}

/* 漆块：高光 + 渐变 + 内描边，靠 --c 换色 */
.swatch {
  --c: #a83228;
  border-radius: 4px;
  background:
    linear-gradient(118deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.10) 18%, transparent 40%),
    radial-gradient(120% 100% at 8% 0%, rgba(255,255,255,.22), transparent 58%),
    linear-gradient(180deg, rgba(0,0,0,.02), rgba(0,0,0,.34)),
    var(--c);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.22);
}
.swatch.is-active {
  box-shadow:
    0 0 0 3px #fff,
    0 0 0 5px rgba(0,0,0,.45),
    0 8px 18px rgba(0,0,0,.5);
}

/* 斜切筛选 */
.family-tab {
  transform: skewX(-12deg);
  background: rgba(52, 54, 58, .82);
  color: #fff;
  padding: 7px 14px;
}
.family-tab > span { display: inline-block; transform: skewX(12deg); }
.family-tab.is-active { background: #fff; color: #14161c; font-weight: 700; }

/* 方形键帽 */
.keycap {
  display: inline-grid; place-items: center;
  min-width: 26px; height: 22px; padding: 0 5px;
  border-radius: 3px;
  background: rgba(12,13,16,.86);
  border: 1px solid rgba(255,255,255,.28);
  color: #fff;
  font: 700 10px/1 "Barlow Condensed", sans-serif;
  letter-spacing: .04em;
}
```

- 模糊只用于左导航边缘、属性卡、武器槽；**不要全屏 `backdrop-filter`**。
- 阴影以黑色大扩散为主，不用彩色辉光；粉色只在选中槽边缘出现。
- 色板的高光方向统一从左上来，**不要每块随机**，否则像彩色玻璃而不是车漆。
- 场景上叠一层 5–8% 的胶片颗粒（`feTurbulence`），这是“实机摄影感”的重要来源。

### 2.5 图标、货币与按键

- 线性图标 20–24px，线宽 1.6–1.8px；当前项图标与文字同为白色。
- **货币图标两套，同时出现**：紫色钱包（`#A06BFF`，主货币 / 银行）+ 绿色钞票（`#5BE08A`，现金）。钱包是圆角矩形 + 翻盖 + 右侧圆扣；钞票是矩形 + 中心椭圆 + 四角短线，尺寸 18–20px。
- **价格行固定四件套**：`免费` 白色圆角徽章（白底黑字，高 22px、左右内边距 8px、圆角 4px）→ 紫色钱包 → 绿色钞票 → 金额。折扣时金额加**白色 2px 删除线**，透明度 70%。
- **黄色价签**（`#F1A109`）是独立语义：色板左下角标价、底部 `折扣` 行都用它。形状是 45° 旋转的标签 + 5px 圆孔，尺寸 16–20px，不要用 Unicode 的 `🏷`。
- **“亮光”用圆形光圈图标**：圆环 + 4 片扇形缺口（像快门 / 抛光机），18px，白色 70%；不要用菱形，菱形只表示“专属 / 高级件”。
- 专属内容用青色菱形 / “专属”徽章，不要用金色。
- **按键提示两套形状**：`L1 / R1` 与地图右下提示用**方形键帽**（26×22，圆角 3px，深底白字）；改车行底部的 `✕ / ○` 保持圆形手柄 glyph，不要把所有 glyph 都换成方块。
- 翻页统一 `5 / 8`、`1 / 12`、`2 / 2`：**窄体斜体数字**，右对齐；色板页的计数放在标题行右侧，不要塞进底部小字。
- 色板下方加一条 **3px 细进度线**（白 25% 轨道 + 白色填充），用来表示当前色板页位置；它比页码更快被读到。
- 状态必须“颜色 + 文字”双编码：`未拥有` 灰字，`现金不足` 红字，`已购买` 绿勾。
- 图标统一 2px 圆角端点，不做 1px 细线；在实景背景上细线会消失。

### 2.6 动效

| 场景 | 时长 | 缓动 | 说明 |
| --- | --- | --- | --- |
| 选中条移动 | 140–180ms | `ease-out` | 位移 + 淡入，不要弹跳 |
| 标签切换 | 160–200ms | `ease-out` | 白块滑动 / 下划线展开 |
| 列表进入 | 200–240ms | `cubic-bezier(.2,.8,.2,1)` | 6–10px 位移 + 透明度 |
| 车辆切换 | 260–320ms | `ease-in-out` | 交叉淡化 + 轻微缩放 |
| 武器轮盘 | 200–260ms | `cubic-bezier(.2,.8,.2,1)` | 选中槽 `scale(1.06)` |
| 卡片 hover | 140–180ms | `ease-out` | `translateY(-2px)` + 图片轻微放大 |
| 背景 | 静态 | — | 不在背景上做持续动画 |

原则：只动画 `transform / opacity`；同一屏幕同时运动不超过 3 组；提供 `prefers-reduced-motion` 降级。

---

## 3. 核心组件与界面规格

### 3.1 系统界面共同骨架

```text
┌──────────────────────────────────────────────────────────┐
│ [VI]                 [顶部分段标签 / 视图标签]       R1  │
│ ┌──────────────┐                                         │
│ │ 导航 / 列表   │              场景 / 内容               │
│ │ █ 选中浅色条  │                                         │
│ │              │                          ┌───────────┐  │
│ │              │                          │ 属性卡     │  │
│ └──────────────┘                          └───────────┘  │
│ 1 / 12              准备好后离开           购买 ✕ 返回 ○  │
└──────────────────────────────────────────────────────────┘
```

| 区域 | 必须 | 可选 |
| --- | --- | --- |
| 左上 | VI 标或页面标题 | 返回上级面包屑 |
| 顶部 | 一级标签 / 视图标签 | L1 / R1 提示 |
| 左侧 | 导航或子分类列表 | 预览列表（设置） |
| 中央 | 场景、地图、实物 | — |
| 右下 | 属性卡 / 车辆卡 | 品牌水印、轮播点 |
| 底部左 | 翻页 | 操作说明 |
| 底部中 | 状态文案 | — |
| 底部右 | 购买 / 返回 | 其他动作 |

### 3.2 暂停菜单根页（实机）

**布局**

- 左侧 250–300px 导航，顶部 VI 标。
- 右侧顶部：`第1章`（小、灰）、`垂钓`（粉、18px、600）、分隔线、`重试检查点`、`重新开始任务`。
- 右上角：任务目标提示（实机为“要求里”，属于上下文信息）。
- 底部右：`摄影工坊 ◯  选择 ✕  返回 ◯`。

**菜单项**

`地图 / 游戏 / 商店 / 帮助 / 摄影工坊 / 设置`

每项：20px 线性图标 + 16px 文字；选中时整行浅色条，图标与文字转深色。

**交互**

- 上下键移动，选中条用 140–180ms 跟上。
- `✕` 进入，`○` 返回游戏。
- 根页不显示复杂数据，右侧只放当前章节与两个恢复动作。

### 3.3 大地图（实机）

**结构**

```text
┌──────────────┬───────────────────────────────────────────┐
│ 抢劫          │               地图 / 概要 / 进度           │
│ ▸ 给摩西偷载具 │                                           │
│ ▸ 邓的抢劫提示 │            浅色航拍地图                    │
│ 目标          │                                           │
│ █ 查看据点     │                                           │
│   打砸抢       │                                    $16,868│
│   持枪抢劫     │                                     $2,554│
│ 交付地点(载具) │                                           │
│   摩西         │                                           │
│ 交付地点(货物) │                                           │
│   驻地板房     │                                           │
│   车库         │                                           │
│ 1:51:29       │        重新居中 R3 / 2D视角 / 添加标记 ... │
└──────────────┴───────────────────────────────────────────┘
```

**左侧任务面板**

- 背景：`linear-gradient(90deg, rgba(0,0,0,.78), rgba(0,0,0,.46) 70%, transparent)`。
- 标题“抢劫”32–36px / 900 + 轻微斜切；分组标题“目标”“交付地点（载具）”“交付地点（货物）”16–18px / 700。
- 行：图标 + 文案 + 右侧 `›`；行高 38–40px。
- 选中行：白色 88% 实心条 + 深色文字；左侧可保留 3px 粉色指示条。
- 最左侧有一列小图标轨道（实机可见三角、竖条、星形等），**激活项用粉色 `#FF2E88`**，其余白色 40%；前端可简化为彩色小方块。
- 面板宽度约 27vw（1024 截图约 280px），右侧不封边，直接淡出到地图。

**地图底图**

- 浅色航拍：陆地 `#8FAE7A`、水 `#5FA9C4`、道路 `#E8E4D8`、建筑 `#B9BDB4`、沙滩 `#D8C9A3`。
- 道路用白色 2–3px 线，高速用 5–6px；水域可加极轻噪点。
- 玩家箭头白色，任务点用图标而非纯色圆点。
- 地图整体亮度高于 UI 文字，保证“照片感”。

**顶部与货币**

- 顶部居中 `地图 / 概要 / 进度`，激活项粉色文字 + 下划线。该组标签在进度页清晰可见；地图页顶部被弹幕遮挡，推断为同一组。
- 右上角双货币：紫色钱包 `$16,868`、绿色钞票 `$2,554`，两行右对齐；金额用 `Barlow Condensed` 700、20–22px、`tabular-nums`，金额右侧可跟一个紫色银行小方块。
- 左下角时钟 `1:51:29`，13px，带时钟图标，窄体数字。

**右下提示（竖排）**

`重新居中 R3` / `2D 视角 R3` / `添加标记 □` / `设置目的地 ✕` / `关闭菜单 Esc`

- 文字在左、键帽在右，右对齐，行距 9px。
- 键帽是**深底方形**（26×22，圆角 3px，白 28% 边），文字用 `Barlow Condensed` 700、13px。
- 文案不换行，整组离右边缘 18–24px、离底边 16–20px。

**交互**

- 选中任务点后，右下角出现目的地；`✕` 设置路线，路线为粉色，带轻微辉光。
- 设置后底部中央出现 `目的地：xxx` 状态条（推断，参考图中未展示）。
- `□` 添加自定义标记，标记用白色菱形，不用图钉。

### 3.4 改车行 / 武器改装（实机）

两者共用同一骨架，只是中央实物与右侧属性不同。

**页头**

- 左上两行：小字面包屑 `外观 /`、大字当前页 `重新喷漆`（32–36px）。
- 或店名：`海岸汽车护理` + 六个标签：`专业改装套组 / 外观 / 车身 / 性能 / 车轮 / 内饰`。
- 右上角余额：`$442` + 钱包图标。
- 标签切换用 `L1 / R1` 提示。

**左侧列表**

- 宽 250–300px，透明遮罩，列表项 36px。
- 选中项浅色实心条 + 深色文字。
- 带菱形图标的项表示专属 / 高级件，菱形用青色。
- 底部 `1 / 10` 翻页。

**中央实物**

- 车辆 / 枪械占画面中心 55–65%，不使用卡片框。
- 背景是实景（车库 / 工坊），不要给实物加发光描边。
- 切换部件时用 260–320ms 交叉淡化，避免旋转。

**右下属性卡**

```text
┌────────────────────────────┐
│ 威皮                        │
│ 杰森的'70劲牛               │
│ 速度          ▬▬▬▬▬●   4.7 │
│ 加速          ▬▬▬▬▬●   5.3 │
│ 柏油路操控性  ▬▬▬●     3.6 │
│ 越野操控性    ▬▬▬▬●    4.5 │
│ 刚度          ▬▬●       3.0 │
│ ─────────────────────────  │
│ 评级          330  ↑458     │
└────────────────────────────┘
```

- 卡片：`rgba(10,12,16,.62)` + 8px 圆角 + 1px 白 16% 边 + 10px 模糊。
- 行：标签 15px 白、滑杆 140–180px、数值 18px / 600 右对齐。
- 滑杆：4px 轨道 + 白色填充 + 10×18px 竖向拇指；不要用彩色渐变。
- 评级行：左侧“评级”，右侧大数字 + 对比值（实机 `330` 与 `↑458`）。
- 武器改装用四项：`伤害 / 精准度 / 操控 / 射程`，底部一行“改装”图标。

**左下价格块（局部放大图的核心）**

```text
[ 免费 ]  (钱包)(钞票)  $̶4̶0̶0̶
罪恶红                                  5 / 8        ← 34–46px / 900 / skew -6°；计数 700 italic
◎ 亮光                                                ← 圆形光圈图标 + 14px 白 70%
[漆块1][漆块2][漆块3][漆块4][漆块5][漆块6]  ›        ← 约 120×110，6 块可见
━━━━━━━━░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░            ← 3px 进度线
L1 [推荐][黑色][灰色][白色][红色][蓝色][绿色] R1        ← 斜切梯形 tab + 方形键帽
🏷 折扣                                    未拥有      ← 黄色价签；状态色字
```

- 第一行固定四件套，顺序不可换：**白色圆角“免费”徽章 → 紫色钱包 → 绿色钞票 → 划线金额**。徽章只在价格为 0 时出现，此时金额是原价并加删除线。
- 部件名是整块视觉重心：34–46px、900 字重、`skewX(-6deg)`、负字距，白色 + 右下硬阴影。
- 计数 `5 / 8` 放在部件名同一行的最右侧，`Barlow Condensed` 700 Italic、24–30px，`tabular-nums`；它表示“当前色 / 可选色总数”，不是页面页码。
- 质地行：圆形光圈图标 + `亮光 / 哑光 / 金属`，14px 白 62%；**不要菱形**。
- 色板：一屏 6 块，横向可滚动；每块约 120×110、圆角 4px、统一左上高光、左下黄色价签；选中块外加 3px 白描边与 2px 深色缝。
- 色板下方 3px 进度线，白色填充比例 = `(当前序号 + 1) / 总数`。
- 色系筛选：斜切梯形块 + 两端方形 `L1 / R1`；激活白底黑字。
- 底部左侧：黄色价签 + `折扣`；右侧状态字（`未拥有` 灰 / `现金不足` 红 / `已拥有` 绿）。
- 整个价格块不加深色卡片底；它直接叠在场景上，靠文字阴影与局部渐变保证可读。
- 价格块的宽度建议 `clamp(360px, 42vw, 560px)`，色板区不能换行。

**底部**

- 中央：`准备好后离开`（14px，白 70%）。
- 右侧：`购买 ✕  返回 ○`。
- 车辆卡右下可放品牌水印与 3 个轮播点，透明度 ≤ 25%。

**状态与反馈**

| 状态 | 表现 |
| --- | --- |
| 可购买 | 价格白色，购买按钮可用 |
| 免费 | 显示“免费”徽章，价格可划线 |
| 已购买 | 绿色 `已购买 ✓`，按钮变“已装备” |
| 未拥有 | 部件名下方灰字“未拥有” |
| 现金不足 | 红色 `$` + “现金不足”，购买禁用 |
| 专属 | 青色“专属”徽章 + 青色菱形 |
| 已装备 | 左侧列表行加 2px 粉色竖条（推断） |

### 3.5 设置（实机）

**背景**：紫红渐变 + 棕榈剪影，上亮下暗；不要用纯黑。

**顶部**

- 半透明浅色分段条，激活段纯白 + 深色文字。
- 可见标签：`控制方案 / 控制器 / 游戏玩法 / 显示 / 用户界面 / 镜头`。
- 右侧 `R1` 提示还有后续（音频等，推断）。

**左侧预览面板**

- 宽 280–300px，浅灰半透明底（`rgba(255,255,255,.10)`）。
- `控制方案` 标题 20px。
- 预设行：`默认 1 / 3 ‹ ›`，浅色实心条。
- `预览` 小标题；列表：`徒步 / 瞄准 / 近战 / 陆地 / 水上载具 / 飞行载具`。
- 选中项：粉色实心圆点；未选中：空心圆；禁用项整体 40% 透明。
- 底部 `1 / 9`。

**中央**

- 当前预览名 `徒步` 居中。
- 手柄 / 键鼠示意图居中，映射标签分布在两侧。
- 标签格式：`动作名 + 圆形按键 glyph`；左右两列对齐。

**其他标签页（推断）**

- 使用“左标签 + 右当前值”的行，选中行浅色条 + 深色文字。
- 值类型：`On / Off`、百分比、`‹ 选项 ›`、滑杆。
- 说明放在左侧面板底部或底部中央，不要每行展开一段长文。

**底部**

`R3 暂停预览` / `△ 全部还原` / `□ 还原默认设置` / `✕ 返回`

- “全部还原”指当前预设；“还原默认设置”指整页，语义必须区分。
- 建议“还原默认设置”使用按住 800ms 或二次确认，避免误触（推断的可用性改进）。

### 3.6 进度 / 图鉴（实机）

- 顶部 `地图 / 概要 / 进度`，激活项粉色。
- 内容为 4 张竖版摄影卡片，占满宽度，间距 8px。
- 卡片：2px 黑边、0–2px 圆角、图片填满、底部黑色渐变 + 左下角 20px 标签。
- 标签：`统计数据 / 载具 / 武器 / 动物`。
- 左下 `1 / 12`；右下 `选择 ✕  退出 ○`。
- hover：图片 `scale(1.03)`，卡片上移 2px；不要加彩色边框。
- 移动端：2 列或 1 列，保留 2px 黑边与标签。

### 3.7 武器轮盘与 HUD（实机）

**轮盘**

- 八个深色半透明槽围成一圈，槽约 92×80；选中槽放大到约 150×100。
- 选中槽：2px 白边 + 上下各 3px 粉色细条。
- 中心：武器名 28px / 600，下方“手持 / 双手”12px 灰字。
- 顶部：`武器 / 物品` 两个标签，激活项白色实心块 + 深色文字。
- 槽内：武器剪影 + 弹药数（如 `4 | 68`），数字等宽。
- 背景：冻结游戏画面 + 55% 黑蒙层；槽体局部模糊 8px。

**HUD**

- 左上：三条细状态条（粉 / 青 / 紫），每条 4–6px 高，宽 120–150px，圆角 2px；实机不显示角色名。
- 右上：金钱 `$481` + 绿色钞票图标。实机截图中右上角的细橙色横线属于视频播放进度，不是 HUD，勿复刻。
- 右下：情境提示，圆形 glyph + 文案。
- 底部中央：任务目标或交互提示，单行、白色、14px。
- 通缉、命中反馈沿用 v1 的“颜色 + 形状 + 文字”三重编码。

### 3.8 提示栏语法

| 位置 | 内容 | 规格 |
| --- | --- | --- |
| 右下 | 购买 / 返回 / 设置目的地 | 竖排或横排，glyph 18–22px |
| 左下 | 翻页 / 时钟 | `1 / 12`、`1:51:29` |
| 底部中央 | 状态（准备好后离开） | 14px，白 70% |
| 列表内 | `›`、`✓`、`$`、菱形 | 16–18px，颜色承担语义 |

- glyph 用圆形描边 + 字母 / 符号，不要只画一个无法识别的圆点。
- 同屏最多 5 条提示；超过时合并为“更多”。
- 提示文字用动词开头：`购买`、`返回`、`设置目的地`。

---

## 4. 前端落地

### 4.1 推荐架构

```text
App
├─ SceneBackground        场景层：照片 / 视频帧 / 渐变 + 剪影
├─ SystemShell            遮罩、导航、标签、底部提示
│  ├─ LeftRail            一级导航 / 子分类
│  ├─ TopTabs             分段条 / 文字标签
│  ├─ Content
│  │  ├─ MapView
│  │  ├─ ModShopView
│  │  ├─ SettingsView
│  │  └─ GalleryView
│  └─ PromptBar
└─ Overlay                轮盘、确认、Toast
```

- 路由切换只替换 `Content` 与 `SceneBackground`，外壳保持稳定。
- 选中态由单一 `activeId` 派生，避免每行各自维护。
- 背景图使用 `object-fit: cover`，并为每个路由提供主色 `--scene-tint`。

### 4.2 设计 Token（CSS）

```css
:root {
  /* 中性 */
  --ui-white: #f4f1ea;
  --ui-white-pure: #fff;
  --ui-ink: #14161c;
  --ui-dim: rgba(255, 255, 255, .62);
  --ui-dimmer: rgba(255, 255, 255, .38);
  --hairline: rgba(255, 255, 255, .18);
  --tab-strip: rgba(255, 255, 255, .14);
  --selected-bar: rgba(255, 255, 255, .88);
  --scrim-left: rgba(0, 0, 0, .62);
  --panel: rgba(10, 12, 16, .62);

  /* 语义 */
  --pink: #ff2e88;
  --cyan: #4fe3ea;
  --green: #5be08a;
  --red: #ff4d4d;
  --amber: #f1a109;
  --blue: #4da3ff;
  --violet: #a06bff;

  /* 尺寸 */
  --rail-w: clamp(240px, 26vw, 320px);
  --tab-h: clamp(42px, 6vh, 52px);
  --row-h: 36px;
  --pad-x: clamp(16px, 2vw, 28px);
  --card-w: clamp(280px, 30vw, 340px);
  --radius-bar: 3px;
  --radius-panel: 8px;
  --radius-swatch: 4px;

  /* 展示字：粗窄斜体 */
  --font-cn: "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-display: "Barlow Condensed", "Oswald", "Noto Sans SC", sans-serif;
  --font-num: "Barlow Condensed", "Oswald", "Noto Sans SC", sans-serif;
  --skew-title: -6deg;
  --skew-tab: -12deg;

  /* 组件尺寸 */
  --swatch-h: 110px;
  --keycap-w: 26px;
  --keycap-h: 22px;

  --ease-out: cubic-bezier(.2, .8, .2, 1);
}
```

**字体加载（Google Fonts）**

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,600;1,700&family=Noto+Sans+SC:wght@400;500;700;900&display=swap"
  rel="stylesheet"
/>
```

- 中文没有真正的 Condensed 字面，靠 `font-weight:900` + `skewX(-6deg)` 近似；不要为此引入体积巨大的整字库窄体。
- 离线环境回退到 `PingFang SC` / `Microsoft YaHei` 的 `900`，斜切仍然保留。
- 数字统一 `font-variant-numeric: tabular-nums`，`5 / 8` 这类计数用斜体。

```css
.title-display {
  font-family: var(--font-cn);
  font-weight: 900;
  letter-spacing: -0.01em;
  line-height: 1.05;
  display: inline-block;
  transform: skewX(var(--skew-title));
  transform-origin: left bottom;
  text-shadow: 2px 3px 0 rgba(0, 0, 0, .55), 0 0 20px rgba(0, 0, 0, .55);
}

.count-display {
  font-family: var(--font-num);
  font-weight: 700;
  font-style: italic;
  font-variant-numeric: tabular-nums;
}
```

### 4.3 外壳骨架

```html
<div class="scene" style="--scene-tint:#6b3fa0">
  <div class="scene__image" aria-hidden="true"></div>
</div>

<div class="shell">
  <aside class="rail" aria-label="主菜单">
    <div class="rail__logo">VI</div>
    <nav class="rail__nav">
      <button class="rail__item is-active"><span class="ico">◈</span>地图</button>
      <button class="rail__item"><span class="ico">▣</span>设置</button>
    </nav>
  </aside>

  <header class="topbar">
    <div class="tabs" role="tablist">
      <button class="tab is-active" role="tab">控制方案</button>
      <button class="tab" role="tab">控制器</button>
      <button class="tab" role="tab">游戏玩法</button>
    </div>
    <span class="topbar__hint">R1</span>
  </header>

  <main class="content">…</main>

  <footer class="prompts">
    <span class="prompts__status">准备好后离开</span>
    <span class="prompt"><i class="glyph">✕</i>购买</span>
    <span class="prompt"><i class="glyph">○</i>返回</span>
  </footer>
</div>
```

```css
.scene { position: fixed; inset: 0; overflow: hidden; }
.scene__image {
  position: absolute; inset: 0;
  background: radial-gradient(120% 90% at 50% 0%, #c05a9e, #6b3fa0 45%, #2a1838);
  filter: saturate(1.05);
}
.scene__image::after {
  content: ""; position: absolute; inset: 0;
  background: url("./palm-silhouette.svg") bottom right / 42% no-repeat;
  opacity: .35;
}

.shell { position: relative; min-height: 100dvh; display: grid;
  grid-template-columns: var(--rail-w) 1fr;
  grid-template-rows: var(--tab-h) 1fr;
  grid-template-areas: "rail top" "rail content"; }

.rail {
  grid-area: rail;
  padding: 18px 8px;
  background: linear-gradient(90deg, rgba(0,0,0,.78), rgba(0,0,0,.42) 68%, transparent);
}

.topbar { grid-area: top; display: flex; align-items: center; justify-content: space-between; padding: 0 var(--pad-x); }
.content { grid-area: content; min-height: 0; }

.rail__item {
  display: flex; align-items: center; gap: 12px;
  width: 100%; height: var(--row-h);
  padding: 0 12px;
  color: var(--ui-white);
  font: 500 16px/1 var(--font-cn);
  border-radius: var(--radius-bar);
  transition: background .16s var(--ease-out), color .16s var(--ease-out);
}
.rail__item.is-active {
  background: var(--selected-bar);
  color: var(--ui-ink);
}

.tabs {
  display: inline-flex; gap: 2px; padding: 3px;
  background: var(--tab-strip);
  border-radius: 6px;
}
.tab {
  padding: 7px 14px; border-radius: 4px;
  color: var(--ui-white);
  font: 500 15px/1 var(--font-cn);
}
.tab.is-active {
  background: var(--ui-white-pure);
  color: var(--ui-ink);
}
```

### 4.4 大地图实现

```css
.map {
  display: grid;
  grid-template-columns: var(--rail-w) 1fr;
  height: 100%;
}
.map__panel {
  background: linear-gradient(90deg, rgba(0,0,0,.8), rgba(0,0,0,.45) 70%, transparent);
  padding: 18px 14px;
}
.map__row {
  display: flex; align-items: center; gap: 10px;
  height: var(--row-h); padding: 0 10px;
  border-radius: var(--radius-bar);
  color: var(--ui-white);
  font-size: 16px;
}
.map__row.is-active {
  background: var(--selected-bar);
  color: var(--ui-ink);
}
.map__canvas {
  position: relative;
  background:
    radial-gradient(120% 100% at 70% 30%, #a9c48f, #8fae7a 55%, #7d9c6c);
}
```

- 地图底图建议用一张真实航拍 / 卫星图（授权素材）+ 半透明道路层，而不是纯 SVG 色块。
- 水体、道路、建筑分别用独立图层，便于做昼夜和滤镜。
- 双货币固定在右上角，`font-variant-numeric: tabular-nums`。
- 提示竖排在右下角，离边缘 18–24px。

### 4.5 改车行实现

```html
<aside class="rail rail--list">
  <h2>外观</h2>
  <button class="row is-active">重新喷漆 <em>色板</em></button>
  <button class="row">可定制涂装 <em>$425</em></button>
  <button class="row">精选涂装 <em>$1,450</em></button>
  <button class="row">车牌 <em>已拥有</em></button>
  <footer class="pager">2 / 8</footer>
</aside>

<div class="stage">
  <img class="stage__car" src="./car.webp" alt="杰森的'70劲牛" />

  <div class="priceblock">
    <div class="priceblock__top">
      <span class="badge">免费</span>
      <svg class="coin coin--wallet">…</svg>
      <svg class="coin coin--cash">…</svg>
      <s>$400</s>
    </div>

    <div class="priceblock__title-row">
      <h2 class="title-display">罪恶红</h2>
      <span class="paintcount">5 / 8</span>
    </div>

    <p class="finish"><svg class="aperture">…</svg>亮光</p>

    <div class="swatch-rail">
      <div class="swatches">…</div>
      <button class="swatch-next" aria-label="查看更多颜色">›</button>
    </div>
    <div class="swatch-progress"><i style="width: 62.5%"></i></div>

    <div class="families">
      <span class="keycap">L1</span>
      <button class="family-tab is-active"><span>推荐</span></button>
      <button class="family-tab"><span>黑色</span></button>
      <button class="family-tab"><span>白色</span></button>
      <button class="family-tab"><span>红色</span></button>
      <span class="keycap">R1</span>
    </div>

    <div class="priceblock__meta">
      <span class="deal"><svg class="pricetag">…</svg>折扣</span>
      <span class="tag">未拥有</span>
    </div>
  </div>

  <aside class="statcard">
    <p class="statcard__brand">威皮</p>
    <h3>杰森的'70劲牛</h3>
    <div class="stat"><span>速度</span><i style="--v:.47"></i><b>4.7</b></div>
    <div class="stat"><span>加速</span><i style="--v:.53"></i><b>5.3</b></div>
    <div class="stat"><span>柏油路操控性</span><i style="--v:.36"></i><b>3.6</b></div>
    <div class="stat"><span>越野操控性</span><i style="--v:.45"></i><b>4.5</b></div>
    <div class="stat"><span>刚度</span><i style="--v:.30"></i><b>3.0</b></div>
    <div class="rating"><span>评级</span><b>330</b></div>
  </aside>
</div>
```

> `.swatch`、`.family-tab`、`.keycap`、`.badge` 的完整配方见 2.4；色板数据只切换 `--c`，不要改整段 `background`。

```css
.stat {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 40px;
  align-items: center; gap: 10px;
  font-size: 15px;
}
.stat i {
  position: relative; height: 4px; border-radius: 2px;
  background: rgba(255,255,255,.24);
}
.stat i::before {
  content: ""; position: absolute; inset: 0;
  background: var(--ui-white-pure);
  transform: scaleX(var(--v)); transform-origin: left;
}
.stat i::after {
  content: ""; position: absolute; top: 50%; left: calc(var(--v) * 100%);
  width: 3px; height: 14px; background: var(--ui-white-pure);
  transform: translate(-50%, -50%);
}
.stat b {
  text-align: right;
  font: 700 18px/1 var(--font-num);
  font-style: italic;
  font-variant-numeric: tabular-nums;
}
```

- 部件数据模型：`{ id, name, price, originalPrice, owned, exclusive, stats, paint, finish }`。
- 预览态与已购态分开计算；切换部件只改变预览，确认购买后才写入配置。
- `现金不足` 时禁用购买，但不要隐藏价格，让玩家知道差多少。

### 4.6 设置实现

```js
const rows = [
  { key: 'preset', type: 'choice', label: '默认', options: ['默认', '经典', '自定义'], value: 0 },
  { key: 'look', type: 'slider', label: '视角灵敏度', min: 0, max: 100, step: 5, value: 55 },
  { key: 'invert', type: 'toggle', label: '反转 Y 轴', value: false },
  { key: 'subtitle', type: 'choice', label: '字幕大小', options: ['小', '中', '大'], value: 1 },
];
```

- 行渲染为“左标签 + 右当前值”，选中行加 `.is-active` 浅色条。
- 设置值变化后立即写入 `localStorage`，并广播 `settings:change`。
- 还原默认拆成两个动作：`全部还原`（当前预设）与`还原默认设置`（整页）。
- 还原默认建议二次确认；实机未展示确认框，这是可用性补强。

### 4.7 进度卡片

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  padding: 0 var(--pad-x);
}
.card {
  position: relative;
  aspect-ratio: 0.62;
  border: 2px solid #000;
  border-radius: 1px;
  overflow: hidden;
  background: #000;
}
.card img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform .18s var(--ease-out);
}
.card:hover img { transform: scale(1.03); }
.card__label {
  position: absolute; left: 12px; bottom: 10px;
  font: 600 20px/1.2 var(--font-cn);
  color: #fff;
  text-shadow: 0 2px 12px rgba(0,0,0,.7);
}
```

### 4.8 武器轮盘

```css
.wheel {
  position: relative;
  width: min(62vh, 560px);
  aspect-ratio: 1;
  margin: auto;
}
.wheel__slot {
  position: absolute; left: 50%; top: 50%;
  width: 16%; aspect-ratio: 1.15;
  transform:
    translate(-50%, -50%)
    rotate(var(--a))
    translateY(calc(-1 * var(--r)))
    rotate(calc(-1 * var(--a)));
  background: rgba(10, 12, 16, .62);
  border: 2px solid transparent;
  border-radius: 4px;
  backdrop-filter: blur(8px);
  transition: transform .22s var(--ease-out), border-color .16s;
}
.wheel__slot.is-active {
  border-color: var(--ui-white-pure);
  box-shadow: inset 0 3px 0 var(--pink), inset 0 -3px 0 var(--pink);
  transform:
    translate(-50%, -50%)
    rotate(var(--a))
    translateY(calc(-1 * var(--r)))
    rotate(calc(-1 * var(--a)))
    scale(1.06);
}
```

- 八个槽用 `--a: 0 / 45 / 90 …`，`--r` 控制半径。
- 中心文字固定不旋转。
- 轮盘打开时给场景加 55% 黑蒙层，并暂停背景视频。

### 4.9 可访问性

- 浅色选中条上的文字用 `#14161C`，对比度 ≥ 7:1。
- 粉色文字只用于激活标签，且同时有下划线或字重变化。
- `未拥有 / 现金不足 / 已购买` 不能只靠颜色，必须有文字。
- 焦点环：2px 白色外描边 + 2px 深色内描边，在照片背景上仍可见。
- 中文正文 ≥ 14px，移动端 ≥ 15px；行高 ≥ 1.5。
- 提供“减少动态效果”开关，并尊重 `prefers-reduced-motion`。
- 左右键修改设置时，必须同步更新 `aria-valuenow` / `aria-checked`。

### 4.10 性能

- 背景图使用 AVIF / WebP，按视口尺寸提供 `srcset`。
- 模糊只作用于小面积面板；不要对整屏背景做动态 `filter` 动画。
- 摄影卡片使用 `loading="lazy"`，预加载下一张。
- 地图瓦片按需加载；静态截图可直接用一张大图 + CSS 缩放。
- 轮盘打开时才挂载槽体，关闭后卸载模糊层。

### 4.11 响应式

| 断点 | 变化 |
| --- | --- |
| ≥ 1200px | 左导航 26vw，属性卡右下，4 列卡片 |
| 900–1199px | 左导航 240px，属性卡宽 280px，4 列卡片 |
| 640–899px | 左导航变顶部横向滚动；属性卡改为底部抽屉；2 列卡片 |
| < 640px | 导航变汉堡 / 横向标签；列表全宽；卡片 1 列；提示精简为 2 条 |

移动端不要把左侧导航压缩成图标条而不给文字，实机的可读性依赖文字标签。

---

## 5. 页面蓝图：把风格用在一个 Web 产品上

| 页面 | 对应实机 | 背景 | 结构 |
| --- | --- | --- | --- |
| 首页 / 控制台 | 暂停菜单根页 | 产品截图模糊 + 品牌色 | 左导航 + 右侧章节 / 快捷动作 |
| 数据地图 | 大地图 | 浅色地图 / 卫星图 | 左侧筛选 + 全屏地图 + 右上指标 + 右下操作 |
| 详情 / 配置器 | 改车行 | 产品实景 / 3D 渲染 | 左侧分类 + 中央预览 + 右下参数卡 + 左下价格 |
| 设置中心 | 设置 | 品牌渐变 + 纹理剪影 | 顶部分段标签 + 左侧预览 + 中央示意 + 底部动作 |
| 收藏 / 案例 | 进度 | 品牌渐变 | 4 列摄影卡片 + 翻页 |
| 快捷轮盘 | 武器轮盘 | 当前页面冻结 | 八槽环形 + 中心当前项 |

**适配建议**

- 把“暂停菜单”做成产品的全局导航层，而不是独立设置页。
- 把“改车行”抽象成通用配置器：车辆、硬件、套餐、皮肤都能复用。
- 把“进度卡片”抽象成案例墙 / 成就墙，图片必须真实、统一比例。
- 把“双货币”抽象成主指标 + 次指标，右上角两行右对齐。

---

## 6. 验收清单

### 视觉

- [ ] 系统界面有全屏场景背景，不是纯黑画布。
- [ ] 左侧导航宽度 24–29%，遮罩向右淡出，无硬边框。
- [ ] 当前项是白色 / 浅灰实心条 + 深色文字。
- [ ] 顶部标签符合两套语法之一，激活段为白色或粉色文字。
- [ ] 粉色只出现在焦点、激活、选中边，没有大面积粉色块。
- [ ] 部件名是 900 字重 + 轻微斜切，字号 ≥ 列表的 2.2 倍。
- [ ] 金额、计数、滑杆数值使用窄体数字；计数 `5 / 8` 是斜体。
- [ ] 色板有统一左上高光、左下黄色价签、选中 3px 白描边。
- [ ] 色系筛选是斜切梯形块，两端是方形 `L1 / R1` 键帽。
- [ ] 价格行同时出现免费徽章、紫色钱包、绿色钞票、划线金额。
- [ ] `亮光` 用圆形光圈图标，`折扣` 用黄色价签图标。
- [ ] 摄影卡片有 2px 黑边与左下角标签。

### 交互

- [ ] 上下键移动时，选中条 140–180ms 跟随。
- [ ] 左右键修改设置时，当前值即时更新。
- [ ] 改车行切换部件只预览，确认后才扣款。
- [ ] 现金不足时按钮禁用，并显示红色文字。
- [ ] 免费 / 已购买 / 未拥有 / 专属四种状态可区分。
- [ ] 还原默认有二次确认或按住确认。
- [ ] 地图设置目的地后，路线与距离同步更新。
- [ ] 武器轮盘选中槽放大并显示白边 + 粉条。

### 可访问性

- [ ] 浅色条文字对比度 ≥ 7:1。
- [ ] 所有状态都有文字，不只靠颜色。
- [ ] 键盘焦点在照片背景上可见。
- [ ] 支持 `prefers-reduced-motion`。
- [ ] 移动端点击目标 ≥ 44×44px。

### 性能

- [ ] 背景图按视口提供合适尺寸。
- [ ] 没有全屏动态模糊。
- [ ] 卡片图片懒加载。
- [ ] 轮盘关闭后卸载模糊层。

---

## 7. 常见坑（Do & Don't）

| Do | Don't |
| --- | --- |
| 用场景照片 / 渐变剪影做背景 | 用纯黑或纯灰铺满全屏 |
| 用浅色实心条表示当前 | 用大面积粉色填充表示当前 |
| 粉色只做点、线、边 | 粉色同时表示生命、金钱、警告、选中 |
| 顶部标签用白色激活段 | 七个深色胶囊按钮排成一行 |
| 中文标题用 900 字重 + 轻微斜切 | 大标题用 400/500 常规字重或 Inter |
| 数字用 Condensed Italic，`5 / 8` 斜体 | 所有数字都用正体等宽，失去速度感 |
| 色板做统一高光渐变 + 黄色价签 | 色板做成纯色方块 / 彩色玻璃 |
| 色系筛选用斜切梯形 + 方形键帽 | 用圆角胶囊 chip + 圆形 glyph |
| 价格行同时给徽章、双货币、划线价 | 只换颜色表达免费 / 收费 |
| 属性卡用 6–8px 圆角 | 每个列表项都做成 14px 圆角卡片 |
| 摄影卡片保留 2px 黑边 | 给卡片加大圆角、彩色描边、阴影 |
| `L1/R1` 与地图提示用方形键帽 | 把所有按键都画成同一种圆点 |
| 地图用浅色航拍 | 地图用纯黑底 + 霓虹线框 |
| 品牌标记小面积、低透明度 | 把 VI / Vapid / 棕榈纹铺满内容区 |
| 动效 140–240ms、只动 transform | 长时间缩放、弹跳、全屏模糊动画 |

---

## 8. 版权与素材

- 本文是非官方设计分析，不隶属 Rockstar Games / Take-Two Interactive。
- 参考截图来自游戏画面，仅用于学习与风格分析，**不要直接用于商业产品**。
- `Grand Theft Auto`、`GTA VI`、VI 标、Vapid 及相关视觉资产归 Rockstar Games 所有。
- 复刻时请使用自有摄影、3D 渲染、图标与字体；不要嵌入游戏截图、Logo、`GTAArtDeco` / `Pricedown` 字体文件或角色形象。
- 替代字体：展示字 `Barlow Condensed` / `Oswald`（700 Italic），中文 `Noto Sans SC` / `Source Han Sans SC`（900），正文 `Inter` / `IBM Plex Sans`；品牌线框标请自绘 SVG。

---

## 9. 参考资料

- 本地实机参考图：`C:\Users\Ashenone\Desktop\GTA6风格UI`（11 张，中文版）。
- 公开报道与试玩描述：Rockstar Games 官方预告、2026 年 11 月发售后媒体试玩与系统界面截图。
- 说明：本文所有尺寸、色值、动效时长均为按截图折算的**复刻建议值**，不是官方设计规范。

---

## 附录 A：Token JSON（供设计工具导入）

```json
{
  "color": {
    "ui": {
      "white": "#F4F1EA",
      "whitePure": "#FFFFFF",
      "ink": "#14161C",
      "inkSoft": "#3A3F4A",
      "dim": "rgba(255,255,255,0.62)",
      "dimmer": "rgba(255,255,255,0.38)",
      "hairline": "rgba(255,255,255,0.18)",
      "tabStrip": "rgba(255,255,255,0.14)",
      "selectedBar": "rgba(255,255,255,0.88)",
      "scrimLeft": "rgba(0,0,0,0.62)",
      "panel": "rgba(10,12,16,0.62)"
    },
    "semantic": {
      "pink": "#FF2E88",
      "cyan": "#4FE3EA",
      "green": "#5BE08A",
      "red": "#FF4D4D",
      "amber": "#F1A109",
      "blue": "#4DA3FF",
      "violet": "#A06BFF"
    },
    "scene": {
      "pauseBlur": "#2A2550",
      "settingsPurple": "#6B3FA0",
      "settingsMagenta": "#C05A9E",
      "garageTeal": "#1E4A46",
      "garageCarRed": "#B8432F",
      "mapLand": "#8FAE7A",
      "mapWater": "#5FA9C4",
      "mapRoad": "#E8E4D8",
      "mapBuilding": "#B9BDB4",
      "mapSand": "#D8C9A3",
      "workshopBlack": "#0A0B0D"
    }
  },
  "font": {
    "cn": "Noto Sans SC",
    "cnDisplayWeight": 900,
    "latinDisplay": "Barlow Condensed",
    "numeric": "Barlow Condensed",
    "numericStyle": "italic",
    "titleSkew": "-6deg",
    "tabSkew": "-12deg",
    "size": {
      "partName": "40px",
      "pageTitle": "30px",
      "sectionTitle": "23px",
      "nav": "16px",
      "row": "16px",
      "value": "18px",
      "price": "22px",
      "count": "26px",
      "meta": "13px",
      "badge": "12px"
    }
  },
  "layout": {
    "railWidth": "clamp(240px, 26vw, 320px)",
    "topBarHeight": "clamp(42px, 6vh, 52px)",
    "rowHeight": "36px",
    "pagePaddingX": "clamp(16px, 2vw, 28px)",
    "statCardWidth": "clamp(280px, 30vw, 340px)",
    "photoCardAspect": "0.62",
    "photoCardGap": "8px",
    "swatchSize": "120x110",
    "swatchGap": "10px",
    "swatchVisible": 6,
    "swatchProgressHeight": "3px",
    "keycap": "26x22",
    "priceBlockWidth": "clamp(360px, 42vw, 560px)"
  },
  "radius": {
    "selectedBar": "3px",
    "tab": "4px",
    "panel": "8px",
    "card": "1px",
    "weaponSlot": "4px",
    "swatch": "4px",
    "keycap": "3px",
    "badge": "4px"
  },
  "motion": {
    "selection": "160ms",
    "tab": "180ms",
    "listEnter": "220ms",
    "vehicleSwap": "300ms",
    "wheel": "240ms",
    "easeOut": "cubic-bezier(.2,.8,.2,1)"
  }
}
```

---

## 附录 B：Demo 与本规范的对应关系（v2.1）

`docs/gta6-ui-demo/` 是按本版规范维护的**单界面**验证件（改车行配置器），可直接用静态服务器打开。

已落实：

1. 标题 900 字重 + `skewX(-6deg)`；金额、页码、计数使用 `Barlow Condensed` 窄体数字。
2. 色板改为横向漆块轨道：左上高光渐变、左下黄色价签、选中 3px 白描边、下方 3px 进度线。
3. 色系筛选改为斜切梯形块，两端为方形 `L1 / R1` 键帽。
4. 价格行改为：白色圆角“免费”徽章 → 紫色钱包 → 绿色钞票 → 划线原价。
5. `亮光` 改为圆形光圈图标；`折扣` 改为黄色价签图标；`5 / 8` 计数回到标题行右侧。
6. 保留 v2.0 的场景结论：车库实景、左侧浅色选中条、右下五项滑杆卡、底部方形键帽。

有意未包含（保持单界面）：

- 大地图、设置、进度摄影卡片、武器轮盘与 HUD。
- 如需扩展，按第 3、4 章逐页添加，不要在同一界面里塞入第二套导航。
