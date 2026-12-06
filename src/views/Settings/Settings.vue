<template>
  <div class="settings-page">
    <div class="container">
      <h1 class="page-title">设置</h1>
      <p class="page-desc">
        本站为静态网页，外观选项在代码中预设，不提供在线修改。
        以下列出项目包含的全部可设置选项，并标记当前应用的选项；
        点击任意选项可在右侧预览其效果，预览不会影响实际设置。
      </p>

      <!-- 主题色 -->
      <section class="settings-section">
        <h2 class="section-title">主题色</h2>
        <div class="section-body">
          <ul class="option-list">
            <li
              v-for="color in primaryColorOptions"
              :key="color.value"
              class="option-item color-item"
              :class="{ active: isActiveColor(color.value), previewing: isPreviewColor(color.value) }"
              @click="previewColor = color.value"
            >
              <span class="color-swatch" :style="{ backgroundColor: color.value }"></span>
              <span class="option-name">{{ color.name }}</span>
              <span class="option-value">{{ color.value }}</span>
              <span v-if="isActiveColor(color.value)" class="current-badge">当前</span>
              <span v-else-if="isPreviewColor(color.value)" class="previewing-badge">预览中</span>
            </li>
            <!-- 当前颜色不在预设列表中时（如历史遗留的自定义值），追加展示 -->
            <li v-if="isCustomColor" class="option-item color-item active">
              <span class="color-swatch" :style="{ backgroundColor: settings.primaryColor }"></span>
              <span class="option-name">自定义</span>
              <span class="option-value">{{ settings.primaryColor }}</span>
              <span class="current-badge">当前</span>
            </li>
          </ul>

          <!-- 主题色预览：示例控件跟随所选颜色变化 -->
          <div class="preview-panel">
            <div class="preview-head">
              <span class="preview-label">效果预览</span>
              <button
                v-if="!isPreviewColor(settings.primaryColor)"
                class="preview-reset"
                @click="previewColor = settings.primaryColor"
              >恢复为当前应用</button>
            </div>
            <div class="ctrl-row">
              <span class="ctrl-btn-primary" :style="{ background: previewColor }">主要按钮</span>
              <span class="ctrl-btn-outline" :style="{ color: previewColor, borderColor: previewColor }">描边按钮</span>
              <span class="ctrl-tag" :style="{ background: previewColorAlpha(0.12), color: previewColor, borderColor: previewColorAlpha(0.3) }">标签</span>
            </div>
            <a class="ctrl-link" :style="{ color: previewColor }" @click.prevent>示例链接文字</a>
            <div class="ctrl-progress">
              <div class="ctrl-progress-bar" :style="{ width: '65%', background: previewColor }"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- 字体设置 -->
      <section class="settings-section">
        <h2 class="section-title">字体设置</h2>
        <div class="section-body">
          <div class="font-groups">
            <div class="font-group">
              <h3 class="font-group-title">正文字体</h3>
              <ul class="option-list">
                <li
                  v-for="font in bodyFontOptions"
                  :key="font.name"
                  class="option-item font-item"
                  :class="{ active: settings.bodyFont === font.value, previewing: previewBodyFont === font.value }"
                  @click="previewBodyFont = font.value"
                >
                  <span class="option-name">{{ font.name }}</span>
                  <span v-if="settings.bodyFont === font.value" class="current-badge">当前</span>
                  <span v-else-if="previewBodyFont === font.value" class="previewing-badge">预览中</span>
                </li>
              </ul>
            </div>
            <div class="font-group">
              <h3 class="font-group-title">标题字体</h3>
              <ul class="option-list">
                <li
                  v-for="font in titleFontOptions"
                  :key="font.name"
                  class="option-item font-item"
                  :class="{ active: settings.titleFont === font.value, previewing: previewTitleFont === font.value }"
                  @click="previewTitleFont = font.value"
                >
                  <span class="option-name">{{ font.name }}</span>
                  <span v-if="settings.titleFont === font.value" class="current-badge">当前</span>
                  <span v-else-if="previewTitleFont === font.value" class="previewing-badge">预览中</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- 字体预览：标题与正文跟随所选字体变化 -->
          <div class="preview-panel">
            <div class="preview-head">
              <span class="preview-label">效果预览</span>
              <button
                v-if="previewBodyFont !== settings.bodyFont || previewTitleFont !== settings.titleFont"
                class="preview-reset"
                @click="resetFontPreview"
              >恢复为当前应用</button>
            </div>
            <h3 class="preview-title" :style="{ fontFamily: previewTitleFont }">示例标题 Sample Title</h3>
            <p class="preview-text" :style="{ fontFamily: previewBodyFont }">
              这是一段正文示例文本，用于预览所选字体的实际渲染效果。
              The quick brown fox jumps over the lazy dog. 0123456789
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import {
  settingsStore,
  PRIMARY_COLOR_OPTIONS,
  BODY_FONT_OPTIONS,
  TITLE_FONT_OPTIONS
} from '@/constants/theme'

function hexToRgb (hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim())
  if (!m) return null
  const num = parseInt(m[1], 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

export default {
  name: 'Settings',
  data() {
    return {
      primaryColorOptions: PRIMARY_COLOR_OPTIONS,
      bodyFontOptions: BODY_FONT_OPTIONS,
      titleFontOptions: TITLE_FONT_OPTIONS,
      // 预览状态：初始与当前应用的设置一致，点击选项仅改变预览，不写入实际设置
      previewColor: settingsStore.settings.primaryColor,
      previewBodyFont: settingsStore.settings.bodyFont,
      previewTitleFont: settingsStore.settings.titleFont
    }
  },
  computed: {
    settings() {
      return settingsStore.settings
    },
    isCustomColor() {
      const current = this.settings.primaryColor.toLowerCase()
      return !this.primaryColorOptions.some(c => c.value.toLowerCase() === current)
    }
  },
  methods: {
    isActiveColor(value) {
      return this.settings.primaryColor.toLowerCase() === value.toLowerCase()
    },
    isPreviewColor(value) {
      return this.previewColor.toLowerCase() === value.toLowerCase()
    },
    previewColorAlpha(alpha) {
      const rgb = hexToRgb(this.previewColor)
      if (!rgb) return this.previewColor
      return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
    },
    resetFontPreview() {
      this.previewBodyFont = this.settings.bodyFont
      this.previewTitleFont = this.settings.titleFont
    }
  }
}
</script>

<style scoped>
.settings-page {
  min-height: calc(100vh - 80px);
  padding: 40px 0 80px;
}

/* 与其他页面一致的最大显示宽度 */
.settings-page .container {
  max-width: 1200px;
  padding: 0 20px;
  box-sizing: border-box;
}

.page-title {
  font-size: 28px;
  font-weight: 300;
  color: var(--c-text-title);
  letter-spacing: 2px;
  margin-bottom: 8px;
}

.page-desc {
  font-size: 14px;
  color: var(--c-text-muted);
  margin-bottom: 32px;
  line-height: 1.7;
}

.settings-section {
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--c-border-default);
  border-radius: 0;
  padding: 20px 0;
  margin-bottom: 20px;
}

.settings-section:last-of-type {
  border-bottom: none;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--c-text-emphasis);
  letter-spacing: 1px;
  margin-bottom: 16px;
}

/* 左选项列表 + 右预览面板的双栏布局 */
.section-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

/* 选项列表：点击仅切换预览 */
.option-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--c-bg-l1);
  border: 1px solid var(--c-border-default);
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.15s ease;
}

.option-item:hover {
  border-color: var(--c-border-hover);
}

/* 当前应用选项的标记：主题色描边 + 浅底色 + 「当前」徽章 */
.option-item.active {
  border-color: var(--c-primary);
  background: var(--c-primary-alpha-10);
}

/* 预览中（但未应用）的选项：虚线描边加以区分 */
.option-item.previewing:not(.active) {
  border-color: var(--c-text-muted);
  border-style: dashed;
}

.option-name {
  font-size: 14px;
  color: var(--c-text-emphasis);
  flex-shrink: 0;
}

.option-value {
  font-size: 12px;
  color: var(--c-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.current-badge {
  margin-left: auto;
  flex-shrink: 0;
  background: var(--c-primary);
  color: #fff;
  font-size: 11px;
  line-height: 1;
  padding: 4px 8px;
  border-radius: 4px;
  letter-spacing: 1px;
}

.previewing-badge {
  margin-left: auto;
  flex-shrink: 0;
  background: transparent;
  border: 1px solid var(--c-text-muted);
  color: var(--c-text-muted);
  font-size: 11px;
  line-height: 1;
  padding: 3px 7px;
  border-radius: 4px;
  letter-spacing: 1px;
}

/* 主题色选项 */
.color-swatch {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

/* 字体分组 */
.font-groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.font-group-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--c-text-muted);
  letter-spacing: 1px;
  margin: 0 0 12px;
}

/* 预览面板 */
.preview-panel {
  background: var(--c-bg-l1);
  border: 1px solid var(--c-border-default);
  border-radius: 6px;
  padding: 20px 24px 24px;
  position: sticky;
  top: 100px;
}

.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.preview-label {
  font-size: 12px;
  color: var(--c-text-muted);
  letter-spacing: 1px;
}

.preview-reset {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 12px;
  color: var(--c-primary);
  cursor: pointer;
}

.preview-reset:hover {
  text-decoration: underline;
}

/* 主题色预览控件 */
.ctrl-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.ctrl-btn-primary {
  color: #fff;
  border-radius: 6px;
  padding: 8px 18px;
  font-size: 14px;
}

.ctrl-btn-outline {
  background: transparent;
  border: 1px solid;
  border-radius: 6px;
  padding: 7px 17px;
  font-size: 14px;
}

.ctrl-tag {
  border: 1px solid;
  border-radius: 4px;
  padding: 4px 10px;
  font-size: 12px;
  letter-spacing: 1px;
}

.ctrl-link {
  display: inline-block;
  font-size: 14px;
  text-decoration: underline;
  margin-bottom: 16px;
  cursor: default;
}

.ctrl-progress {
  height: 6px;
  border-radius: 3px;
  background: var(--c-border-default);
  overflow: hidden;
}

.ctrl-progress-bar {
  height: 100%;
  border-radius: 3px;
  transition: background 0.15s ease;
}

/* 字体预览内容 */
.preview-title {
  font-size: 22px;
  font-weight: 300;
  color: var(--c-text-title);
  letter-spacing: 2px;
  margin: 0 0 12px;
}

.preview-text {
  font-size: 15px;
  line-height: 1.7;
  color: var(--c-text-body);
  margin: 0;
}

@media (max-width: 768px) {
  /* 移动端预览面板置于选项下方，不再吸附 */
  .section-body {
    grid-template-columns: 1fr;
  }

  .preview-panel {
    position: static;
  }
}

@media (max-width: 480px) {
  .settings-page {
    padding: 24px 0 60px;
  }

  .settings-section {
    padding: 16px 0;
  }
}

/* ============================================================
   GTA 6 视觉层（依据 docs/gta6-ui-design-guide.md v2.1）
   参考游戏设置界面：白色选中条、单选圆点、发丝分隔、玻璃预览面板。
   仅覆盖视觉表现，主题色仍由 --c-primary 提供。
   ============================================================ */
.settings-page {
  --gta-ui: #f4f1ea;
  --gta-ink: #14161c;
  --gta-dim: rgba(255, 255, 255, 0.62);
  --gta-dimmer: rgba(255, 255, 255, 0.38);
  --gta-hairline: rgba(255, 255, 255, 0.16);
  --gta-selected: rgba(255, 255, 255, 0.90);
  --gta-font-ui: "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --gta-font-num: "Barlow Condensed", "Oswald", "Noto Sans SC", system-ui, sans-serif;
  position: relative;
  font-family: var(--gta-font-ui);
  background:
    radial-gradient(120% 80% at 8% 0%, var(--c-primary-alpha-10) 0%, transparent 58%),
    linear-gradient(180deg, rgba(0, 0, 0, 0) 55%, rgba(0, 0, 0, 0.28) 100%);
}

.settings-page .container {
  max-width: 1280px;
}

.page-title {
  font-size: 34px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: var(--gta-ui);
  text-shadow: 2px 3px 0 rgba(0, 0, 0, 0.45);
}

.page-desc {
  max-width: 780px;
  margin-bottom: 36px;
  color: var(--gta-dim);
  font-size: 13px;
  line-height: 1.85;
  letter-spacing: 0.01em;
}

.settings-section {
  padding: 0 0 26px;
  margin-bottom: 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
}

.section-title {
  display: block;
  margin-bottom: 18px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 21px;
  font-weight: 900;
  letter-spacing: 0.01em;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
}

/* 左右两栏：中间一条发丝分隔线，呼应设置界面的列分隔 */
.section-body {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0;
  align-items: start;
}
.section-body > :first-child {
  padding-right: 28px;
  border-right: 1px solid rgba(255, 255, 255, 0.12);
}
.section-body > .preview-panel {
  margin-left: 28px;
}

/* 选项行：透明行 + 右侧单选圆点；当前应用为白色选中条 */
.option-list {
  gap: 0;
}

.option-item {
  position: relative;
  gap: 12px;
  padding: 12px 44px 12px 12px;
  background: transparent;
  border: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0;
  transition: background-color 0.14s ease-out, color 0.14s ease-out;
}
.option-item::after {
  content: '';
  position: absolute;
  top: 50%;
  right: 14px;
  width: 12px;
  height: 12px;
  margin-top: -6px;
  border: 1px solid rgba(255, 255, 255, 0.30);
  border-radius: 50%;
  box-sizing: border-box;
  pointer-events: none;
}
.option-item:hover {
  background: rgba(255, 255, 255, 0.10);
  border-bottom-color: rgba(255, 255, 255, 0.16);
}
.option-item:hover::after {
  border-color: rgba(255, 255, 255, 0.55);
}
.option-item.active {
  padding-left: 14px;
  border-bottom-color: transparent;
  border-radius: 3px;
  background: var(--gta-selected);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
}
.option-item.active::after {
  border-color: rgba(20, 22, 28, 0.22);
  background: var(--c-primary);
}
.option-item.active .option-name {
  color: var(--gta-ink);
  font-weight: 700;
}
.option-item.active .option-value {
  color: rgba(20, 22, 28, 0.60);
}
.option-item.previewing:not(.active) {
  border-bottom-color: var(--c-primary-alpha-30);
  border-style: solid;
}
.option-item.previewing:not(.active)::after {
  border-color: var(--c-primary);
}

.option-name {
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.01em;
}
.option-value {
  color: var(--gta-dimmer);
  font-family: var(--gta-font-num);
  font-size: 13px;
  font-style: italic;
  font-weight: 700;
  letter-spacing: 0.04em;
}

/* 徽章：小号方角键帽 */
.current-badge {
  margin-right: 22px;
  padding: 3px 7px;
  border-radius: 2px;
  background: var(--c-primary);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.previewing-badge {
  margin-right: 22px;
  padding: 2px 6px;
  border: 1px solid var(--c-primary-alpha-30);
  border-radius: 2px;
  background: transparent;
  color: var(--c-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

/* 色板改为方角小键帽，与单选圆点区分 */
.color-swatch {
  width: 18px;
  height: 18px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 3px;
}
.option-item.active .color-swatch {
  border-color: rgba(20, 22, 28, 0.28);
}

/* 字体分组标题：半透明标签条 */
.font-groups {
  gap: 18px;
}
.font-group-title {
  display: inline-flex;
  align-items: center;
  margin: 0 0 10px;
  padding: 5px 12px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.10);
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

/* 预览面板：深色玻璃 + 顶边高光 */
.preview-panel {
  padding: 18px 22px 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 4px;
  background:
    radial-gradient(120% 90% at 10% 0%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 40%, transparent 66%),
    rgba(14, 16, 20, 0.66);
  box-shadow:
    0 22px 52px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(12px) saturate(115%);
  -webkit-backdrop-filter: blur(12px) saturate(115%);
}
.preview-head {
  margin-bottom: 18px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
}
.preview-label {
  color: var(--gta-dimmer);
  font-family: var(--gta-font-ui);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.preview-reset {
  color: var(--c-primary);
  font-family: var(--gta-font-ui);
  font-size: 11px;
  letter-spacing: 0.04em;
}
.preview-reset:hover {
  text-decoration: none;
  color: #ffffff;
}

/* 预览控件：方角键帽语法 */
.ctrl-btn-primary {
  border-radius: 3px;
  padding: 8px 16px;
  font-family: var(--gta-font-ui);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
}
.ctrl-btn-outline {
  border-radius: 3px;
  padding: 7px 15px;
  font-family: var(--gta-font-ui);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ctrl-tag {
  border-radius: 2px;
  padding: 4px 9px;
  font-family: var(--gta-font-ui);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.ctrl-link {
  color: inherit;
  font-size: 13px;
  text-decoration-color: var(--c-primary-alpha-40);
  text-underline-offset: 3px;
}
.ctrl-progress {
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.10);
}
.ctrl-progress-bar {
  border-radius: 2px;
}

/* 字体预览内容：仅调整字号节奏，字体仍由所选字体决定 */
.preview-title {
  font-size: 24px;
  font-weight: 400;
  letter-spacing: 0.01em;
  color: var(--gta-ui);
}
.preview-text {
  color: rgba(244, 241, 234, 0.78);
  font-size: 14px;
  line-height: 1.8;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 26px;
  }
  .section-title {
    font-size: 18px;
  }
  .section-body > :first-child {
    padding-right: 0;
    border-right: none;
  }
  .section-body > .preview-panel {
    margin-left: 0;
    margin-top: 20px;
  }
  .section-body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .option-item {
    padding: 11px 40px 11px 10px;
  }
  .option-name {
    font-size: 14px;
  }
  .preview-panel {
    padding: 16px 16px 18px;
  }
}
</style>
