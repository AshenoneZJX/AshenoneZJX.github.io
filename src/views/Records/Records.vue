<!--
功能：展示所有日志记录
- 从本地 records 数据渲染记录列表
- 每个记录项包含日期、标题、分类及摘要
- 点击记录项可跳转至详情页
- 支持卡片 / 网格 / 紧凑三种列表视图切换（localStorage 记忆选择）
UI：左侧记录列表 + 右侧吸顶侧栏（统计 / 热力图 / 筛选）
配色全部取自全局主题变量（--c-*），跟随设置页主题色实时联动
-->

<template>
  <div class="container page-records">
    <header class="section-header">
      <div class="header-title-group">
        <h2>日志记录</h2>
      </div>
      <div class="header-actions">
        <button class="filter-btn filter-toggle mobile-only" @click="toggleFilters">筛选</button>
      </div>
    </header>

    <div class="content-2col">
      <div class="col-left">
        <div class="list-toolbar">
          <span class="record-count">共 {{ filteredRecords.length }} 篇</span>
          <div class="view-switch" role="group" aria-label="视图切换">
            <button
              v-for="v in viewOptions"
              :key="v.key"
              class="view-btn"
              :class="{ active: viewMode === v.key }"
              :title="v.label"
              :aria-label="v.label"
              :aria-pressed="String(viewMode === v.key)"
              @click="setViewMode(v.key)"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <g v-if="v.key === 'card'">
                  <rect x="2" y="2.5" width="12" height="4.5" rx="1" />
                  <rect x="2" y="9" width="12" height="4.5" rx="1" />
                </g>
                <g v-else-if="v.key === 'grid'">
                  <rect x="2" y="2" width="5" height="5" rx="1" />
                  <rect x="9" y="2" width="5" height="5" rx="1" />
                  <rect x="2" y="9" width="5" height="5" rx="1" />
                  <rect x="9" y="9" width="5" height="5" rx="1" />
                </g>
                <g v-else>
                  <rect x="2" y="3.2" width="2" height="2" rx="0.6" />
                  <rect x="6" y="3.2" width="8" height="1.6" rx="0.8" />
                  <rect x="2" y="7.2" width="2" height="2" rx="0.6" />
                  <rect x="6" y="7.2" width="8" height="1.6" rx="0.8" />
                  <rect x="2" y="11.2" width="2" height="2" rx="0.6" />
                  <rect x="6" y="11.2" width="8" height="1.6" rx="0.8" />
                </g>
              </svg>
            </button>
          </div>
        </div>
        <div class="record-list" :class="`view-${viewMode}`">
        <div
          class="record-item clickable"
          v-for="(rec, index) in filteredRecords"
          :key="rec.id"
          :style="{ animationDelay: Math.min(index, 12) * 45 + 'ms' }"
          @click="goDetail(rec)"
        >
          <div class="record-body">
            <div class="record-head">
              <div class="record-title">{{ rec.title }}</div>
              <span class="record-arrow" aria-hidden="true">&rarr;</span>
            </div>
            <div class="record-excerpt">
              {{ rec.excerpt || toExcerpt(rec.content) }}
            </div>
            <div class="record-footer">
              <span class="tag tag-date">{{ formatYMD(rec.date) }}</span>
              <span class="tag tag-cat">{{ rec.category }}</span>
            </div>
          </div>
        </div>
        <div v-if="!filteredRecords.length" class="empty-state">
          <span class="empty-icon" aria-hidden="true">
            <img :src="filterIcon" width="28" height="28" alt="">
          </span>
          <div class="empty-title">没有符合条件的记录</div>
          <div class="empty-desc">试试调整分类或日期范围</div>
          <button class="filter-btn empty-clear" @click="clearDateFilters">清除筛选</button>
        </div>
        </div>
      </div>
      <aside class="filters-panel col-right mobile-sheet" :class="{ active: filterOpen }">
        <div class="panel-section stats-card">
          <div class="stats-row">
             <div class="stat-item">
                <span class="stat-num">{{ totalNoteCount }}</span>
                <span class="stat-label">笔记数</span>
             </div>
             <div class="stat-item">
                <span class="stat-num">{{ totalTagCount }}</span>
                <span class="stat-label">标签数</span>
             </div>
          </div>
          <div class="stats-divider"></div>
          <div class="heatmap-container">
             <div class="heatmap-header">
                <button class="heatmap-nav" @click="changeYear(-1)">&lt;</button>
                <span class="heatmap-year">{{ heatmapYear }}</span>
                <button class="heatmap-nav" @click="changeYear(1)">&gt;</button>
             </div>
             <div class="heatmap-grid">
                <div v-for="(week, index) in currentYearWeeks" :key="index"
                     class="week-box"
                     :class="`intensity-${week.intensity}`"
                     :title="week.title">
                </div>
             </div>
          </div>
        </div>
        <div class="filter-card">
          <div class="panel-header">
            <span class="filter-icon" aria-hidden="true">
              <img :src="filterIcon" width="16" height="16" alt="">
            </span>
            <span class="panel-title">筛选</span>
            <div class="panel-actions">
              <button class="filter-btn clear-btn" @click="clearDateFilters">clear</button>
            </div>
          </div>
          <div class="panel-section">
            <div class="panel-subtitle">分类</div>
            <div class="panel-buttons compact">
              <button
                v-for="cat in categories"
                :key="cat"
                class="filter-btn"
                :class="{ active: activeCategory === cat }"
                @click="setCategory(cat)"
              >{{ cat }}</button>
            </div>
          </div>
          <div class="panel-section">
            <div class="panel-subtitle">日期</div>
            <div class="date-range">
              <div class="date-row">
                <span class="date-label">起始日期</span>
                <input type="date" v-model="dateStart" @input="onDateInput" class="date-input">
              </div>
              <div class="date-row">
                <span class="date-label">结束日期</span>
                <input type="date" v-model="dateEnd" @input="onDateInput" class="date-input">
              </div>
            </div>
            <div class="panel-hint" v-if="invalidRange">起止日期不合法</div>
          </div>
          <div class="panel-section" v-if="uniqueYears.length">
            <div class="panel-subtitle">快速筛选</div>
            <div class="panel-buttons compact">
              <button
                v-for="y in uniqueYears"
                :key="y"
                class="filter-btn"
                :class="{ active: dateMode === 'year' && filterYear === y }"
                @click="setYear(y)"
              >{{ y }}</button>
              <button class="filter-btn" :class="{ active: dateMode === 'thisMonth' }" @click="setThisMonth">本月</button>
            </div>
          </div>
        </div>
      </aside>
      <div v-if="filterOpen" class="sheet-mask mobile-only" @click="closeFilters"></div>
    </div>
  </div>
</template>

<script>
import records from '@/data/records/records.js'
import filterIcon from '@/assets/images/shaixuan.svg'

const VIEW_MODES = ['card', 'grid', 'compact']

export default {
  name: 'Records',
  data() {
    return {
      records,
      activeCategory: 'All',
      filterIcon,
      viewMode: 'card',
      viewOptions: [
        { key: 'card', label: '卡片视图' },
        { key: 'grid', label: '网格视图' },
        { key: 'compact', label: '紧凑视图' }
      ],
      dateMode: 'none',
      dateStart: null,
      dateEnd: null,
      filterYear: null,
      filterOpen: false,
      heatmapYear: new Date().getFullYear()
    }
  },
  computed: {
    totalNoteCount() {
      return this.records.length
    },
    totalTagCount() {
      return this.categories.length - 1
    },
    currentYearWeeks() {
      const year = this.heatmapYear
      const counts = new Array(53).fill(0)

      this.records.forEach(r => {
        const dt = this.parseDate(r.date)
        if (dt && dt.getFullYear() === year) {
          const week = this.getWeekNumber(dt)
          if (week >= 1 && week <= 53) {
            counts[week - 1]++
          }
        }
      })

      return counts.map((count, index) => {
        let intensity = 0
        if (count > 0) intensity = 1
        if (count > 1) intensity = 2
        if (count > 2) intensity = 3
        if (count >= 4) intensity = 4

        return {
          count,
          intensity,
          title: `${year} 第 ${index + 1} 周: ${count} 篇`
        }
      })
    },
    categories() {
      const set = new Set(this.records.map(r => r.category))
      return ['All', ...Array.from(set)]
    },
    filteredRecords() {
      const byCat = this.activeCategory === 'All'
        ? this.records
        : this.records.filter(r => r.category === this.activeCategory)
      return byCat.filter(r => this.applyDateFilter(r))
    },
    uniqueYears() {
      const years = []
      for (const r of this.records) {
        const dt = this.parseDate(r.date)
        if (!dt) continue
        years.push(dt.getFullYear())
      }
      const s = Array.from(new Set(years)).sort((a, b) => b - a)
      return s
    },
    invalidRange() {
      if (this.dateMode !== 'range') return false
      if (!this.dateStart || !this.dateEnd) return false
      return this.dateStart > this.dateEnd
    }
  },
  mounted() {
    this.heatmapYear = new Date().getFullYear()
    const savedView = localStorage.getItem('records-view-mode')
    if (VIEW_MODES.includes(savedView)) this.viewMode = savedView
  },
  methods: {
    setViewMode(mode) {
      if (!VIEW_MODES.includes(mode)) return
      this.viewMode = mode
      localStorage.setItem('records-view-mode', mode)
    },
    changeYear(delta) {
      this.heatmapYear += delta
    },
    getWeekNumber(d) {
      d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
      d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7))
      var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1))
      var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7)
      return weekNo
    },
    toExcerpt(text) {
      if (!text) return ''
      const t = String(text).replace(/\n/g, ' ')
      return t.length > 120 ? t.slice(0, 120) + '…' : t
    },
    formatYMD(d) {
      const dt = new Date(d)
      if (!isNaN(dt.getTime())) {
        const y = dt.getFullYear()
        const m = String(dt.getMonth() + 1).padStart(2, '0')
        const day = String(dt.getDate()).padStart(2, '0')
        return `${y}-${m}-${day}`
      }
      const s = String(d)
      return s.length >= 10 ? s.slice(0, 10) : s
    },
    goDetail(rec) {
      this.$router.push({ name: 'RecordDetail', params: { id: rec.id } })
    },
    setCategory(cat) {
      this.activeCategory = cat
    },
    parseDate(d) {
      const dt = new Date(d)
      if (isNaN(dt.getTime())) return null
      return dt
    },
    onDateInput() {
      this.dateMode = 'range'
      this.filterYear = null
    },
    clearDateFilters() {
      this.activeCategory = 'All'
      this.dateMode = 'none'
      this.dateStart = null
      this.dateEnd = null
      this.filterYear = null
    },
    setYear(y) {
      this.filterYear = y
      this.dateMode = 'year'
      this.dateStart = null
      this.dateEnd = null
    },
    setThisMonth() {
      this.dateMode = 'thisMonth'
      this.filterYear = null
      this.dateStart = null
      this.dateEnd = null
    },
    applyDateFilter(rec) {
      if (this.dateMode === 'none') return true
      const dt = this.parseDate(rec.date)
      if (!dt) return false
      if (this.dateMode === 'range') {
        if (this.invalidRange) return true
        const val = this.formatYMD(dt)
        if (this.dateStart && val < this.dateStart) return false
        if (this.dateEnd && val > this.dateEnd) return false
        return true
      }
      if (this.dateMode === 'year') {
        return dt.getFullYear() === this.filterYear
      }
      if (this.dateMode === 'thisMonth') {
        const now = new Date()
        return dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth()
      }
      return true
    },
    toggleFilters() {
      this.filterOpen = !this.filterOpen
    },
    closeFilters() {
      this.filterOpen = false
    }
  }
}
</script>

<style scoped>
/* ===== 页面容器：沿用全局主题变量，主题色 / 标题字体 / 正文字体随设置页联动 ===== */
.page-records {
  --font-title: var(--title-font), 'SourceHanSansSC', sans-serif;
  --font-body: var(--body-font), 'SourceHanSansSC', sans-serif;
  --font-num: 'RobotoMono', 'FiraCode', ui-monospace, monospace;
  --ink: #14161c;
  padding: 48px 20px 72px;
  width: 100%;
  max-width: 1120px;
  margin-left: auto;
  margin-right: auto;
  box-sizing: border-box;
  font-family: var(--font-body);
}

/* ===== 页头：粗体微斜切的展示标题 + 键帽式计数 + 细进度线（GTA6 语法） ===== */
.section-header {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 34px;
  padding-bottom: 18px;
}
/* 1px 发丝线 + 左侧一段主题色进度线 */
.section-header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background:
    linear-gradient(90deg, var(--c-primary) 0 72px, transparent 72px),
    var(--c-border-default);
}
.header-title-group {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
/* GTA6：标题 900 字重 + 轻微斜切，层级靠字号与字重而非颜色 */
.section-header h2 {
  color: var(--c-text-title);
  font-size: 32px;
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: 1px;
  margin: 0;
  font-family: var(--font-title);
  transform: skewX(-6deg);
  transform-origin: left bottom;
}
/* 计数：方形键帽 + 窄体斜体数字 */
.record-count {
  display: inline-flex;
  align-items: center;
  padding: 0;
  border: none;
  background: none;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--c-text-body-alt);
  font-family: var(--font-num);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.filter-icon { display: inline-flex; align-items: center; margin-right: 4px; pointer-events: none; }
.filter-icon img { width: 16px; height: 16px; display: block; filter: brightness(0) invert(0.63); }

/* ===== 页头右侧：视图切换 + 移动端筛选入口 ===== */
.header-actions { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
/* 视图切换：GTA6 分段条——半透明浅底槽，激活段为实心亮块 + 深色图标 */
.view-switch {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--c-border-default);
  border-radius: 5px;
}
.view-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 3px;
  background: transparent;
  color: var(--c-text-muted);
  cursor: pointer;
  transition: color 0.16s ease, background 0.16s ease;
}
.view-btn svg { display: block; width: 16px; height: 16px; fill: currentColor; }
.view-btn:hover { color: var(--c-text-emphasis); background: rgba(255, 255, 255, 0.1); }
.view-btn.active { color: var(--ink); background: var(--c-text-title); }
.view-btn:focus-visible { outline: 2px solid var(--c-primary-alpha-50); outline-offset: 1px; }

/* ===== 筛选按钮：GTA6 选中语法——亮色实心块 + 深色字，未选中透明 + 发丝边 ===== */
.filter-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 4px;
  border: 1px solid var(--c-border-default);
  background: transparent;
  color: var(--c-text-body-alt);
  font-family: var(--font-body);
  font-size: 12px;
  letter-spacing: 0.04em;
  margin: 0;
  cursor: pointer;
  transition: color 0.16s ease, background 0.16s ease, border-color 0.16s ease;
}
.filter-btn:hover {
  color: var(--c-text-emphasis);
  border-color: var(--c-border-hover);
  background: rgba(255, 255, 255, 0.04);
}
.filter-btn.active {
  background: var(--c-text-title);
  border-color: var(--c-text-title);
  color: var(--ink);
  font-weight: 700;
}

/* ===== 双栏布局：左列表右侧栏，侧栏吸顶 ===== */
.content-2col { display: flex; gap: 44px; align-items: flex-start; }
.col-left {
  width: 68%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
/* ===== 列表工具栏：左侧篇幅统计，右侧视图切换 ===== */
.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.col-right {
  width: 32%;
  min-width: 0;
  position: sticky;
  top: 104px;
}

/* ===== 侧栏卡片：GTA6 面板——8px 圆角 + 发丝边 + 顶部微高光 ===== */
.filters-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.stats-card,
.filter-card {
  /* 极简：右侧栏不使用任何背景色填充，只保留发丝边勾勒结构 */
  background: none;
  border: 1px solid var(--c-border-default);
  border-radius: 8px;
  box-shadow: none;
  box-sizing: border-box;
  transition: border-color 0.25s ease;
}
.filter-card { padding: 6px 18px 18px; }

.panel-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 0;
  border-bottom: 1px solid var(--c-border-default);
}
.panel-actions { margin-left: auto; display: flex; align-items: center; }
.panel-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.22em;
  color: var(--c-text-emphasis);
  font-family: var(--font-body);
}
.panel-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 0;
}
.filter-card .panel-section + .panel-section {
  border-top: 1px solid var(--c-border-default);
}
.panel-subtitle {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--c-text-label);
  font-family: var(--font-body);
  display: block;
}
.panel-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
.panel-buttons.compact .filter-btn {
  height: 26px;
  padding: 0 11px;
  font-size: 12px;
  border: 1px solid var(--c-border-default);
  color: var(--c-text-body-alt);
}
.panel-buttons.compact .filter-btn:hover {
  border-color: var(--c-border-hover);
  color: var(--c-text-emphasis);
  background: rgba(255, 255, 255, 0.04);
}
.panel-buttons.compact .filter-btn.active {
  background: var(--c-text-title);
  border-color: var(--c-text-title);
  color: var(--ink);
  font-weight: 700;
}
.date-range { display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
.date-row { display: flex; align-items: center; gap: 10px; }
.date-row .date-label { flex-shrink: 0; width: 52px; }
.date-input {
  flex: 1;
  min-width: 0;
  height: 30px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--c-border-default);
  border-radius: 4px;
  color: var(--c-text-body);
  padding: 0 10px;
  color-scheme: dark;
  font-family: var(--font-num);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.date-input:focus {
  outline: none;
  border-color: var(--c-border-hover);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.10);
}
.date-label { color: var(--c-text-muted); font-size: 12px; font-family: var(--font-body); }
/* 清除按钮：方形键帽 */
.clear-btn {
  height: 20px;
  padding: 0 7px;
  border-radius: 3px;
  font-family: var(--font-num);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--c-text-muted);
  background: transparent;
  border-color: var(--c-border-default);
}
.clear-btn:hover {
  color: var(--c-text-emphasis);
  border-color: var(--c-border-hover);
  background: rgba(255, 255, 255, 0.06);
}
.panel-hint { font-size: 12px; color: var(--c-text-muted); }
.mobile-only { display: none; }

/* ===== 记录列表：默认卡片视图 ===== */
.record-list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.record-item {
  position: relative;
  display: flex;
  animation: record-in 0.45s ease backwards;
}
@keyframes record-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 记录卡片 */
.record-body {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  /* 极简：卡片底色直接复用视图切换条的浅色填充，不叠加渐变与额外色 */
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--c-border-default);
  border-radius: 8px;
  padding: 20px 22px;
  box-shadow: none;
  overflow: hidden;
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}
.record-item:hover .record-body {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.09);
  border-color: var(--c-border-hover);
}
.record-item:active .record-body { transform: translateY(0); }

.record-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin: 0 0 10px;
}
.record-title {
  flex: 1;
  min-width: 0;
  color: var(--c-text-title);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1.45;
  margin: 0;
  font-family: var(--font-title);
  transition: color 0.2s ease;
}
.record-item:hover .record-title { color: var(--c-text-emphasis); }
.record-arrow {
  flex-shrink: 0;
  color: var(--c-text-body-alt);
  font-family: var(--font-num);
  font-size: 15px;
  line-height: 1.6;
  opacity: 0;
  transform: translateX(-6px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.record-item:hover .record-arrow { opacity: 1; transform: translateX(0); }

.record-item.clickable { cursor: pointer; }
.record-excerpt {
  font-size: 13.5px;
  color: var(--c-text-body-alt);
  line-height: 1.75;
  font-family: var(--font-body);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 卡片底部元信息行：无需分隔线，靠留白与标签形成区隔 */
.record-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding-top: 0;
  border-top: none;
}
.tag { display: inline-flex; align-items: center; font-size: 11px; }
.tag-date {
  color: var(--c-text-muted);
  pointer-events: none;
  font-family: var(--font-num);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
}
/* 分类标签：GTA6 徽章——直角小方块而非胶囊 */
.tag-cat {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  border-radius: 3px;
  color: var(--c-primary);
  background: var(--c-primary-alpha-10);
  border: 1px solid var(--c-primary-alpha-20);
  white-space: nowrap;
  pointer-events: none;
  font-family: var(--font-body);
  letter-spacing: 0.08em;
}

/* ===== 网格视图：双列卡片，等高对齐 ===== */
.record-list.view-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}
.view-grid .record-item { height: 100%; }
.view-grid .record-body { height: 100%; }
.view-grid .record-title { font-size: 17px; }
.view-grid .record-excerpt { -webkit-line-clamp: 3; }

/* ===== 紧凑视图：文档目录式单行条目 ===== */
.record-list.view-compact { gap: 8px; }
.view-compact .record-body {
  flex-direction: row;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
}
.view-compact .record-head { margin: 0; flex: 1; align-items: center; }
.view-compact .record-title {
  font-size: 15px;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.view-compact .record-excerpt { display: none; }
.view-compact .record-footer {
  margin: 0;
  padding: 0;
  border-top: none;
  flex-wrap: nowrap;
  flex-shrink: 0;
  gap: 10px;
}

/* ===== 空状态 ===== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px dashed var(--c-border-hover);
  border-radius: 8px;
  padding: 56px 24px;
  text-align: center;
  animation: record-in 0.3s ease backwards;
}
.empty-icon { opacity: 0.5; margin-bottom: 4px; }
.empty-icon img { display: block; filter: brightness(0) invert(0.63); }
.empty-title {
  color: var(--c-text-title);
  font-size: 16px;
  font-weight: 600;
  font-family: var(--font-title);
}
.empty-desc { color: var(--c-text-muted); font-size: 13px; margin-bottom: 8px; font-family: var(--font-body); }
.empty-clear { border: 1px solid var(--c-border-hover); height: 32px; }

/* ===== 统计卡片 + 热力图（主题色透明度阶梯，随设置联动） ===== */
.stats-card { padding: 16px; }
.stats-row {
  display: flex;
  justify-content: space-around;
  padding: 6px 0 12px;
}
.stats-divider {
  height: 1px;
  background: var(--c-border-default);
  margin: 4px 0 12px;
}
.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
/* GTA6：指标数字用窄体斜体 + 等宽数字，像仪表读数 */
.stat-num {
  font-size: 28px;
  font-weight: 700;
  font-style: italic;
  letter-spacing: 0.02em;
  color: var(--c-text-title);
  font-family: var(--font-num);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}
.stat-label {
  font-size: 11px;
  color: var(--c-text-muted);
  letter-spacing: 0.18em;
  margin-top: 6px;
  font-family: var(--font-body);
}

.heatmap-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.heatmap-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--c-text-muted);
  font-size: 13px;
  margin-bottom: 4px;
}
/* 年份翻页：方形键帽 */
.heatmap-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 22px;
  padding: 0;
  background: transparent;
  border: 1px solid var(--c-border-default);
  border-radius: 3px;
  color: var(--c-text-muted);
  cursor: pointer;
  font-family: var(--font-num);
  font-size: 12px;
  line-height: 1;
  transition: color 0.16s ease, background 0.16s ease, border-color 0.16s ease;
}
.heatmap-nav:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: var(--c-border-hover);
  color: var(--c-text-title);
}
.heatmap-year {
  font-family: var(--font-num);
  font-style: italic;
  letter-spacing: 0.1em;
  color: var(--c-text-body-alt);
  font-variant-numeric: tabular-nums;
}
.heatmap-grid {
  display: grid;
  grid-template-columns: repeat(13, 1fr);
  gap: 3px;
}
.week-box {
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 3px;
  transition: background 0.2s ease, transform 0.2s ease;
}
.week-box:hover { transform: scale(1.15); }
/* 热力图：只保留深灰 → 白的单色梯度，不引入蓝紫等彩色 */
.intensity-0 { background: rgba(255, 255, 255, 0.04); }
.intensity-1 { background: rgba(255, 255, 255, 0.12); }
.intensity-2 { background: rgba(255, 255, 255, 0.26); }
.intensity-3 { background: rgba(255, 255, 255, 0.46); }
.intensity-4 { background: rgba(255, 255, 255, 0.80); }

/* ===== 移动端适配 ===== */
@media (max-width: 768px) {
  .page-records { padding: 32px 20px 48px; }
  .content-2col { flex-direction: column; gap: 0; }
  .col-left, .col-right { width: 100%; }
  .col-right { position: static; top: auto; }
  .section-header { margin-bottom: 28px; align-items: center; flex-wrap: wrap; gap: 12px; }
  .section-header h2 { font-size: 24px; letter-spacing: 0.5px; }
  .header-actions { margin-left: auto; gap: 8px; }
  .view-switch { padding: 2px; }
  .view-btn { width: 30px; height: 26px; }

  .record-body { padding: 16px 18px; }

  /* 网格视图在窄屏回落为单列 */
  .record-list.view-grid { grid-template-columns: 1fr; gap: 14px; }

  /* 紧凑视图：隐藏日期，保留分类，标题单行省略 */
  .view-compact .record-body { padding: 12px 14px; gap: 10px; }
  .view-compact .tag-date { display: none; }

  /* 移动端无悬浮态，箭头常显以提示可点击 */
  .record-arrow { opacity: 0.6; transform: none; }

  /* 移动端筛选按钮 */
  .filter-toggle.mobile-only {
    display: inline-flex;
    width: 40px;
    height: 40px;
    padding: 0;
    font-size: 0;
    border: 1px solid var(--c-border-default);
    border-radius: 5px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--c-text-body-alt);
    flex-shrink: 0;
  }
  .filter-toggle.mobile-only::before {
    content: '☰';
    font-size: 16px;
  }
  .filter-toggle.mobile-only:hover {
    color: var(--c-text-emphasis);
    border-color: var(--c-border-hover);
    background: rgba(255, 255, 255, 0.06);
  }

  /* 移动端筛选抽屉 */
  .filters-panel.mobile-sheet {
    position: fixed;
    top: 80px;
    right: 0;
    height: calc(100dvh - 80px);
    min-height: calc(100vh - 80px);
    max-height: none;
    width: fit-content;
    max-width: 80vw;
    padding: 20px;
    background: var(--c-bg-l2);
    border-left: 1px solid var(--c-border-default);
    box-shadow: -8px 0 32px rgba(0, 0, 0, 0.36);
    transform: translateX(100%);
    transition: transform 0.3s ease;
    z-index: 2000;
    display: block;
    overflow-y: auto;
  }
  .filters-panel.mobile-sheet.active { transform: translateX(0); }
  .sheet-mask.mobile-only {
    display: block;
    position: fixed;
    top: 80px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.42);
    backdrop-filter: blur(4px);
    z-index: 1900;
  }
}

@media (prefers-reduced-motion: reduce) {
  .record-item,
  .empty-state { animation: none; }
}
</style>
