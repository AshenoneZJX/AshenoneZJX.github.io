<!--
功能：展示所有日志记录
- 从本地 records 数据渲染记录列表
- 每个记录项包含日期、标题、分类及摘要
- 点击记录项可跳转至详情页
- 支持卡片 / 网格 / 紧凑三种列表视图切换（localStorage 记忆选择）
UI：左侧记录列表 + 右侧吸顶侧栏（统计 / 热力图 / 筛选）
-->

<template>
  <div class="container page-records">
    <div class="content-2col">
      <div class="col-left">
        <header class="section-header list-toolbar">
          <h2>日志记录</h2>
          <span class="record-count" aria-live="polite">共 {{ filteredRecords.length }} 篇</span>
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
          <button class="filter-btn filter-toggle mobile-only" @click="toggleFilters"
            aria-label="筛选" :aria-expanded="String(filterOpen)" aria-controls="record-filters">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 6h4m4 0h8M2 14h8m4 0h4"/>
              <circle cx="8" cy="6" r="2"/><circle cx="12" cy="14" r="2"/>
            </svg>
          </button>
        </header>

        <div class="record-list" :class="`view-${viewMode}`">
          <article
            class="record-item clickable"
            v-for="(rec, index) in filteredRecords"
            :key="rec.id"
            :style="{ animationDelay: Math.min(index, 12) * 45 + 'ms' }"
            @click="goDetail(rec)"
          >
            <div class="record-body">
              <div class="record-footer">
                <time class="tag-date" :datetime="formatYMD(rec.date)">{{ formatYMD(rec.date) }}</time>
                <span class="tag-cat">{{ rec.category }}</span>
              </div>
              <div class="record-head">
                <h3 class="record-title">{{ rec.title }}</h3>
                <span class="record-arrow" aria-hidden="true">→</span>
              </div>
              <p class="record-excerpt">{{ displayExcerpt(rec) }}</p>
            </div>
          </article>
          <div v-if="!filteredRecords.length" class="empty-state">
            <img :src="filterIcon" width="24" height="24" alt="">
            <div class="empty-title">没有符合条件的记录</div>
            <div class="empty-desc">试试调整分类或日期范围</div>
            <button class="filter-btn empty-clear" @click="clearDateFilters">清除筛选</button>
          </div>
        </div>
      </div>

      <aside id="record-filters" class="filters-panel col-right mobile-sheet" :class="{ active: filterOpen }">
        <div class="stats-card">
          <div class="stats-row">
            <span>笔记数 <strong>{{ totalNoteCount }}</strong></span>
            <span>标签数 <strong>{{ totalTagCount }}</strong></span>
          </div>
          <div class="heatmap-header">
            <span>每周发文</span>
            <button class="heatmap-nav" aria-label="上一年" :disabled="heatmapYear <= minHeatmapYear" @click="changeYear(-1)">‹</button>
            <span class="heatmap-year">{{ heatmapYear }}</span>
            <button class="heatmap-nav" aria-label="下一年" @click="changeYear(1)">›</button>
          </div>
          <div class="heatmap-grid">
            <div v-for="(week, index) in currentYearWeeks" :key="index"
              class="week-box" :class="`intensity-${week.intensity}`" :title="week.title">
            </div>
          </div>
        </div>
        <div class="filter-card">
          <div class="panel-header">
            <h3>筛选</h3>
            <button class="filter-btn clear-btn" @click="clearDateFilters">清除筛选</button>
          </div>
          <div class="panel-section">
            <div class="panel-subtitle">分类</div>
            <div class="panel-buttons category-buttons">
              <button
                v-for="cat in categories"
                :key="cat"
                class="filter-btn"
                :class="{ active: activeCategory === cat }"
                @click="setCategory(cat)"
              >{{ cat === 'All' ? '全部' : cat }}</button>
            </div>
          </div>
          <div class="panel-section">
            <div class="panel-subtitle">日期</div>
            <div class="date-range">
              <label class="date-row">
                <span class="date-label">起始日期</span>
                <input type="date" v-model="dateStart" @input="onDateInput" class="date-input">
              </label>
              <label class="date-row">
                <span class="date-label">结束日期</span>
                <input type="date" v-model="dateEnd" @input="onDateInput" class="date-input">
              </label>
            </div>
            <div class="panel-hint" v-if="invalidRange">起止日期不合法</div>
          </div>
          <div class="panel-section" v-if="uniqueYears.length">
            <div class="panel-subtitle">快速筛选</div>
            <div class="panel-buttons">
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
    const minHeatmapYear = 2023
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
      minHeatmapYear,
      heatmapYear: Math.max(minHeatmapYear, new Date().getFullYear())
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
      this.heatmapYear = Math.max(this.minHeatmapYear, this.heatmapYear + delta)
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
    // 自动生成的摘要可能带有文章标题和 Markdown 强调符号，仅整理列表中的纯文本。
    displayExcerpt(rec) {
      const text = String(rec.excerpt || this.toExcerpt(rec.content)).trim()
      const heading = '# ' + rec.title
      const body = text.startsWith(heading) ? text.slice(heading.length).trimStart() : text
      return body.replace(/\*\*(.+?)\*\*/g, '$1')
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
.page-records {
  --rule: 1px solid rgba(200, 210, 225, .13);
  --muted: var(--c-text-body-alt);
  --title: var(--title-font), 'AlibabaPuHuiTi', sans-serif;
  --mono: 'RobotoMono', monospace;
  max-width: 1112px;
  padding: 32px 28px 60px;
  font-family: var(--body-font), 'AlibabaPuHuiTi', sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: var(--c-text-body);
}
.content-2col {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 256px;
  align-items: start;
  gap: clamp(32px, 5vw, 72px);
}
button {
  cursor: pointer;
  color: var(--muted);
  font: inherit;
  border: none;
  border-radius: 5px;
  background: transparent;
}
button:hover { background: rgba(255, 255, 255, .055); color: var(--c-text-title); }
button.active { background: var(--c-primary-alpha-10); color: var(--c-primary); }
button:focus-visible, input:focus-visible { outline: 2px solid var(--c-primary); outline-offset: 1px; }

/* 页标题与浏览工具共用一行 */
.section-header, .stats-row, .heatmap-header, .panel-header, .date-row {
  display: flex;
  align-items: center;
}
.section-header, .stats-row {
  min-height: 50px;
  padding-bottom: 14px;
  border-bottom: var(--rule);
}
.section-header h2 {
  font: 700 27px/1.3 var(--title);
  letter-spacing: 0;
}
.record-count {
  margin: 5px auto 0 14px;
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
.view-switch { display: flex; gap: 3px; }
.view-btn, .filter-toggle, .heatmap-nav {
  display: grid;
  place-items: center;
  width: 32px;
  height: 30px;
}
.view-btn svg { width: 16px; height: 16px; fill: currentColor; }
.mobile-only { display: none; }

/* 卡片视图的日期与分类紧随标题，空间不足时整组换行 */
.record-item {
  cursor: pointer;
  border-bottom: var(--rule);
  animation: record-in .32s ease backwards;
}
@keyframes record-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
.view-card .record-body {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 5px 14px;
  padding: 15px 0;
}
.view-card .record-head { order: -1; max-width: calc(100% - 24px); }
.view-card .record-arrow { position: absolute; top: 16px; right: 0; }
.view-card .record-excerpt {
  flex-basis: 100%;
  font: 400 13px/1.75 'AlibabaPuHuiTi', var(--body-font);
  letter-spacing: .025em;
  color: var(--c-text-muted);
}
.record-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}
.view-card .record-footer { gap: 9px; padding-right: 24px; font-size: 12px; }
.view-card .tag-date { font-size: 12px; }
.tag-date { color: var(--muted); font: 12.5px/1.7 var(--mono); white-space: nowrap; }
.tag-cat, .category-buttons .filter-btn {
  font-family: var(--mono);
  font-weight: 500;
}
.tag-cat { color: var(--c-primary); }
.record-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.record-title {
  font: 700 20px/1.4 Georgia, 'Songti SC', 'Noto Serif CJK SC', 'Source Han Serif SC', SimSun, serif;
  letter-spacing: .015em;
  color: var(--c-text-title);
  overflow-wrap: anywhere;
}
.record-arrow {
  margin-left: auto;
  color: var(--c-primary);
  opacity: 0;
  transform: translateX(-5px);
  transition: opacity .2s ease, transform .2s ease;
}
.record-item:hover .record-title { color: var(--c-primary); }
.record-item:hover .record-arrow { opacity: 1; transform: none; }
.record-excerpt {
  font-size: 14px;
  line-height: 1.7;
  color: var(--muted);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
}

/* 网格与目录视图 */
.view-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding-top: 16px;
}
.view-grid .record-item {
  border: var(--rule);
  border-radius: 7px;
  padding: 16px 18px;
  background: rgba(255, 255, 255, .018);
}
.view-grid .record-item:hover { border-color: var(--c-primary-alpha-40); }
.view-grid .record-head { margin: 9px 0 5px; }
.view-grid .record-title { font-size: 18px; }
.view-grid .record-excerpt { -webkit-line-clamp: 3; font-size: 13px; }
.view-compact .record-body {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 11px 0;
}
.view-compact .record-head { flex: 1; min-width: 0; order: -1; }
.view-compact .record-title {
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.view-compact .tag-date { order: 1; }
.view-compact .record-excerpt { display: none; }
.empty-state {
  grid-column: 1 / -1;
  padding: 56px 0;
  color: var(--muted);
  text-align: center;
  animation: record-in .3s ease backwards;
}
.empty-state img { filter: brightness(0) invert(.6); }
.empty-title { margin: 8px 0 4px; color: var(--c-text-title); font-size: 17px; }
.empty-clear { margin-top: 16px; color: var(--c-primary); }

/* 独立的侧栏，短屏时仍可滚动至最后一个筛选项 */
.filters-panel {
  position: sticky;
  top: 100px;
  max-height: calc(100vh - 116px);
  overflow-y: auto;
  scrollbar-width: thin;
  font-size: 13px;
  color: var(--muted);
}
.stats-row { gap: 24px; }
.stats-row strong {
  margin-left: 5px;
  color: var(--c-text-title);
  font: 600 18px/1.4 var(--body-font);
  font-variant-numeric: tabular-nums;
  vertical-align: middle;
}
.heatmap-header { margin: 12px 0 9px; }
.heatmap-header span:first-child { margin-right: auto; }
.heatmap-nav { font: 20px/1 sans-serif; width: 26px; height: 26px; }
.heatmap-nav:disabled { cursor: default; opacity: .3; color: var(--muted); background: none; }
.heatmap-year { font: 13px var(--mono); color: var(--c-text-emphasis); }
.heatmap-grid { display: grid; grid-template-columns: repeat(18, 1fr); gap: 3px; }
.week-box {
  aspect-ratio: 1;
  border-radius: 2px;
  transition: transform .2s ease;
}
.week-box:hover { transform: scale(1.15); }
.intensity-0 { background: rgba(255,255,255,.075); }
.intensity-1 { background: rgba(255,255,255,.24); }
.intensity-2 { background: rgba(255,255,255,.43); }
.intensity-3 { background: rgba(255,255,255,.65); }
.intensity-4 { background: rgba(255,255,255,.9); }
.filter-card { margin-top: 23px; padding-top: 16px; border-top: var(--rule); }
.panel-header { justify-content: space-between; }
.panel-header h3 { font-size: 16px; color: var(--c-text-title); }
.panel-section { margin-top: 16px; }
.panel-subtitle { margin-bottom: 7px; color: var(--c-text-emphasis); font-weight: 500; }
.panel-buttons { display: flex; flex-wrap: wrap; gap: 4px; }
.filter-btn { padding: 4px 9px; }
.category-buttons { gap: 9px 10px; margin-top: 10px; }
.category-buttons .filter-btn { padding: 6px 15px; }
.panel-buttons .filter-btn:not(.active) { background: rgba(255,255,255,.04); }
.panel-buttons .filter-btn:hover { background: rgba(255,255,255,.09); }
.clear-btn { padding: 4px 0; font-size: 12px; }
.clear-btn:hover { color: var(--c-primary); background: transparent; }
.date-range { display: grid; gap: 7px; }
.date-row { gap: 14px; }
.date-input {
  flex: 1;
  min-width: 0;
  height: 31px;
  border: var(--rule);
  border-radius: 5px;
  padding: 0 9px;
  background: transparent;
  color: var(--c-text-body);
  color-scheme: dark;
  font: 12px var(--mono);
}
.date-input:focus-visible { outline-offset: -2px; }
.panel-hint { margin-top: 6px; color: #f7ab92; }

@media (max-width: 960px) {
  .page-records { max-width: 100%; padding-inline: 22px; }
  .content-2col { grid-template-columns: minmax(0, 1fr) 224px; }
  .view-grid .record-item { padding: 14px; }
}
@media (max-width: 768px) {
  .page-records { padding: 18px 18px 42px; }
  .content-2col { display: block; }
  .section-header { padding-bottom: 11px; }
  .section-header h2 { font-size: 22px; }
  .record-count { margin: 2px auto 0 9px; font-size: 12px; }
  .view-switch { gap: 0; }
  .view-btn, .filter-toggle.mobile-only { width: 34px; height: 34px; }
  .filter-toggle.mobile-only { display: grid; padding: 0; margin-left: 6px; }
  .filter-toggle svg { width: 19px; height: 19px; fill: none; stroke: currentColor; stroke-width: 1.5; }
  .tag-date, .tag-cat { font-size: 12px; }
  .record-title { font-size: 18px; }
  .record-excerpt { font-size: 13.5px; }
  .record-arrow { opacity: .65; transform: none; }
  .view-grid { grid-template-columns: 1fr; }
  .view-compact .record-body { flex-direction: row; gap: 10px; }
  .view-compact .tag-date { display: none; }

  .filters-panel.mobile-sheet {
    position: fixed;
    inset: 80px 0 0 auto;
    max-height: none;
    width: min(298px, 80vw);
    padding: 20px 18px max(20px, env(safe-area-inset-bottom));
    background: var(--c-bg-l1);
    border-left: var(--rule);
    transform: translateX(100%);
    transition: transform .3s ease;
    z-index: 2000;
  }
  .filters-panel.mobile-sheet.active { transform: translateX(0); }
  .sheet-mask.mobile-only {
    display: block;
    position: fixed;
    inset: 80px 0 0;
    background: rgba(0, 0, 0, .42);
    backdrop-filter: blur(4px);
    z-index: 1900;
  }
  .panel-buttons .filter-btn { min-height: 34px; }
  .date-input { height: 36px; }
  .heatmap-nav { width: 34px; height: 34px; }
}
@media (max-width: 349px) {
  .page-records { padding-inline: 12px; }
  .section-header h2 { font-size: 20px; }
  .view-btn { width: 30px; }
}
@media (prefers-reduced-motion: reduce) {
  .record-item, .empty-state { animation: none; }
}
</style>
