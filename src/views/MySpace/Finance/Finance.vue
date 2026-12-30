<template>
  <div class="finance">
    <router-link class="back-link" to="/mySpace">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
      个人空间
    </router-link>
    <header>
      <div class="title">
        <h1>个人经济</h1>
        <span class="sample">示例数据</span>
      </div>
      <div class="period">
        <button :disabled="periodIndex === 0" @click="period = periods[periodIndex - 1]" :aria-label="annual ? '上一年' : '上个月'">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>
        </button>
        <label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/></svg>
          {{ periodLabel(period) }}
          <select v-model="period" :aria-label="annual ? '选择年份' : '选择月份'">
            <option v-for="item in periods" :key="item" :value="item">{{ periodLabel(item) }}</option>
          </select>
        </label>
        <button :disabled="periodIndex === periods.length - 1" @click="period = periods[periodIndex + 1]" :aria-label="annual ? '下一年' : '下个月'">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </button>
      </div>
    </header>

    <nav aria-label="财务板块">
      <button v-for="item in sections" :key="item.name" :aria-pressed="item === section"
        @click="selectSection(item)">{{ item.name }}</button>
    </nav>

    <div class="metrics" :class="{ dense: cards.length > 4 }" :style="{ '--count': cards.length }">
      <button v-for="(card, i) in cards" :key="card.label" class="panel metric"
        :style="{ '--accent': colors[i] }" :aria-pressed="selected === i" @click="selected = i">
        <span class="metric-name"><i></i>{{ card.label }}{{ annual ? ' · 月均' : '' }}</span>
        <strong>{{ format(card.value) }}<small>%</small></strong>
        <span class="change" v-if="card.delta !== null">
          {{ annual ? '同比' : '环比' }}
          <b :class="{ up: card.delta > 0, down: card.delta < 0 }">{{ signed(card.delta) }}</b> 个百分点
        </span>
        <span class="change" v-else>{{ annual ? '月均值' : '本月数据' }}</span>
        <svg v-if="months.length > 1" class="spark" viewBox="0 0 90 32" preserveAspectRatio="none" aria-hidden="true">
          <polyline :points="card.spark" />
        </svg>
      </button>
    </div>

    <div class="charts">
      <section class="panel">
        <div class="panel-head">
          <h2>{{ active.label }}趋势</h2>
          <div class="range" v-if="!annual">
            <button v-for="n in [6, 12]" :key="n" :aria-pressed="range === n" @click="range = n">近{{ n }}月</button>
          </div>
          <span v-else>{{ period }} 年</span>
        </div>
        <trend-chart :months="months" :values="active.values" :label="active.label" :color="colors[selected]" />
      </section>
      <section class="panel">
        <div class="panel-head">
          <h2>{{ section.mix.title }}</h2>
          <span>{{ periodLabel(last.month) }}</span>
        </div>
        <div class="mix">
          <div class="donut" :style="{ background: donut }" aria-hidden="true">
            <div>
              <span>{{ focusPart.label }}</span>
              <strong>{{ format(focusPart.value) }}%</strong>
            </div>
          </div>
          <ul @mouseleave="hovered = null">
            <li v-for="(part, i) in parts" :key="part.label" @mouseenter="hovered = i">
              <i :style="{ background: colors[i] }"></i>{{ part.label }}<b>{{ format(part.value) }}%</b>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <section class="panel history">
      <div class="panel-head">
        <h2>月度明细</h2>
        <span>{{ months[0] }} — {{ last.month }}</span>
      </div>
      <div class="scroll" tabindex="0" aria-label="月度比例表">
        <table>
          <thead><tr>
            <th scope="col">月份</th>
            <th v-for="card in cards" :key="card.label" scope="col">{{ card.label }}</th>
          </tr></thead>
          <tbody>
            <tr v-for="row in recent" :key="row.month">
              <th scope="row">{{ row.month }}</th>
              <td v-for="(metric, i) in section.metrics" :key="metric.label"
                :style="selected === i ? {color: colors[i]} : null">{{ format(metric.read(row)) }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>{{ section.note }}</p>
      <p>本页使用虚构的月度汇总数据，仅演示比例与趋势。</p>
    </section>
  </div>
</template>

<script>
import reports from '@/data/finance/demo'
import { sections } from './sections'
import TrendChart from './TrendChart.vue'

const colors = ['#60e0bb', '#7badff', '#baa2ff', '#ffb978', '#ed8aa8', '#77d9f2']

function average (rows, metric) {
  return rows.reduce((sum, row) => sum + metric.read(row), 0) / rows.length
}

function sparkline (values) {
  const min = Math.min(...values)
  const span = Math.max(...values) - min
  return values.map((v, i) => {
    const x = 2 + 86 * i / Math.max(1, values.length - 1)
    const y = span ? 29 - (v - min) * 26 / span : 16
    return x + ',' + y
  }).join(' ')
}

export default {
  name: 'PersonalFinance',
  components: { TrendChart },
  data () {
    return {
      colors, sections, section: sections[0], selected: 0, hovered: null,
      month: reports[reports.length - 1].month, range: 12
    }
  },
  computed: {
    annual () { return !!this.section.annual },
    periods () {
      const months = reports.map(row => row.month)
      return this.annual ? [...new Set(months.map(m => m.slice(0, 4)))] : months
    },
    period: {
      get () { return this.annual ? this.month.slice(0, 4) : this.month },
      set (value) { this.month = this.annual ? value + this.month.slice(4) : value }
    },
    periodIndex () { return this.periods.indexOf(this.period) },
    current () { return reports.filter(row => row.month.startsWith(this.period)) },
    previous () {
      if (this.periodIndex === 0) return []
      return reports.filter(row => row.month.startsWith(this.periods[this.periodIndex - 1]))
    },
    last () { return this.current[this.current.length - 1] },
    history () {
      return this.annual ? this.current : reports.slice(Math.max(0, this.periodIndex + 1 - this.range), this.periodIndex + 1)
    },
    recent () { return this.history.slice().reverse() },
    months () { return this.history.map(row => row.month) },
    cards () {
      return this.section.metrics.map(metric => {
        const values = this.history.map(metric.read)
        const value = average(this.current, metric)
        const delta = this.previous.length ? +(value - average(this.previous, metric)).toFixed(2) : null
        return { label: metric.label, value, delta, values, spark: sparkline(values) }
      })
    },
    active () { return this.cards[this.selected] },
    parts () {
      return this.section.mix.metrics.map(metric => ({ label: metric.label, value: metric.read(this.last) }))
    },
    focusPart () {
      return this.parts[this.hovered] || this.parts.reduce((a, b) => a.value >= b.value ? a : b)
    },
    donut () {
      let end = 0
      const slices = this.parts.map(({ value }, i) => {
        const start = end
        end += value
        return this.colors[i] + ' ' + start + '% ' + (end - 0.5) + '%, transparent ' + (end - 0.5) + '% ' + end + '%'
      })
      return 'conic-gradient(' + slices.join(',') + ')'
    }
  },
  methods: {
    selectSection (section) {
      this.selected = 0
      this.hovered = null
      this.section = section
    },
    format (value) { return Number(value.toFixed(2)) },
    signed (value) { return (value > 0 ? '+' : '') + this.format(value) },
    periodLabel (key) { return key.slice(0, 4) + ' 年' + (key.length > 4 ? ' ' + key.slice(5) + ' 月' : '') }
  }
}
</script>

<style scoped>
.finance {
  --surface: #191c21;
  --muted: #9da7b5;
  --line: #2e333b;
  --mint: #60e0bb;
  max-width: 1240px;
  margin: auto;
  padding: 24px 30px 72px;
  font-family: Inter, AlibabaPuHuiTi, sans-serif;
  color: #eef2f7;
  font-variant-numeric: tabular-nums;
}
button, select {
  font: inherit;
  color: inherit;
  border: 0;
  background: none;
  cursor: pointer;
}
button:disabled { cursor: default; color: #59626e; }
button:focus-visible, a:focus-visible, label:focus-within, .scroll:focus-visible {
  outline: 2px solid var(--mint);
  outline-offset: -2px;
}
svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
header, .panel-head, .back-link, .title, nav, .period, label, .range, .metric-name, .mix, li {
  display: flex;
  align-items: center;
}
.back-link { width: fit-content; gap: 6px; color: var(--muted); font-size: 14px; text-decoration: none; }
.back-link:hover { color: var(--mint); }
header, .panel-head { justify-content: space-between; }
header { margin: 14px 0 19px; gap: 12px; flex-wrap: wrap; }
.title { gap: 14px; }
h1, h2 { font-family: inherit; color: inherit; letter-spacing: 0; font-weight: 700; }
h1 { font-size: 34px; }
h2 { font-size: 18px; }
.sample { font-size: 12px; padding: 3px 8px; border-radius: 5px; color: #f5c384; background: #f7bf7012; border: 1px solid #f7bf7030; }
.period { border: 1px solid var(--line); border-radius: 9px; background: var(--surface); font-size: 14px; }
.period button, .period label { height: 38px; display: flex; align-items: center; justify-content: center; }
.period button { width: 38px; }
.period button:enabled:hover, label:hover { color: var(--mint); }
label { position: relative; gap: 8px; min-width: 132px; padding: 0 10px; border-inline: 1px solid var(--line); }
select { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; }
nav { gap: 32px; border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: thin; }
nav button { position: relative; padding: 11px 1px 15px; font-size: 15px; color: var(--muted); }
nav button:hover { color: white; }
nav button[aria-pressed=true] { color: var(--mint); font-weight: 700; }
nav button[aria-pressed=true]::after { content: ''; position: absolute; bottom: 0; inset-inline: 0; height: 3px; background: var(--mint); }
.metrics, .charts { display: grid; gap: 16px; }
.metrics { grid-template-columns: repeat(var(--count), minmax(0, 1fr)); margin: 24px 0 16px; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 15px; min-width: 0; padding: 22px; }
.metric { text-align: left; position: relative; padding: 18px 20px; }
.metric:hover { border-color: #636e79; }
.dense .spark { width: 25%; right: 6%; }
.metric[aria-pressed=true] {
  border-color: var(--accent);
  background: linear-gradient(115deg, color-mix(in srgb, var(--accent) 10%, var(--surface)), var(--surface));
}
.metric-name { gap: 8px; color: #cbd3dd; font-size: 14px; }
i { width: 9px; height: 9px; border-radius: 3px; background: var(--accent); flex-shrink: 0; }
.metric strong { font-size: 32px; display: block; margin: 8px 0 5px; letter-spacing: -1px; }
small { font-size: 20px; margin-left: 3px; font-weight: 500; }
.change, .panel-head, .history p { font-size: 13px; color: var(--muted); }
.change b { margin-left: 4px; font-weight: 500; }
.up { color: var(--mint); }
.down { color: #ff9e9e; }
.spark { position: absolute; right: 7%; top: 40%; width: 32%; height: 28px; stroke: var(--accent); }
.panel-head { height: 32px; margin-bottom: 18px; }
.panel-head h2 { color: #eef2f7; }
.charts { grid-template-columns: 1.55fr 1fr; margin-bottom: 16px; }
.range { background: #101216; border-radius: 7px; padding: 3px; }
.range button { padding: 5px 10px; border-radius: 5px; }
.range button[aria-pressed=true] { background: #30353d; color: #fff; }
.mix { height: 238px; gap: 7%; justify-content: center; }
.donut { width: 48%; max-width: 192px; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; }
.donut div { width: 75%; height: 75%; background: var(--surface); border-radius: 50%; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.donut span { font-size: 13px; color: var(--muted); }
.donut strong { font-size: 25px; margin-top: 4px; }
ul { list-style: none; flex: 1; }
li { padding: 9px 0; gap: 10px; font-size: 14px; color: #cbd3dd; white-space: nowrap; }
li b { margin-left: auto; color: #fff; font-weight: 500; }
.history .panel-head { margin-bottom: 12px; }
.scroll { overflow: auto; max-height: 316px; margin-bottom: 18px; }
table { border-spacing: 0; width: 100%; text-align: right; font-size: 14px; white-space: nowrap; }
th, td { padding: 12px 16px; border-bottom: 1px solid var(--line); font-weight: 400; }
th:first-child { position: sticky; left: 0; text-align: left; background: var(--surface); }
thead th { position: sticky; top: 0; z-index: 1; color: #b3becb; }
thead th:first-child { z-index: 2; }
thead th, thead th:first-child { background: #22262c; }
tbody tr:hover, tbody tr:hover th { background: #20252c; }
.history p { line-height: 1.8; }
@media (max-width: 1160px) {
  .metrics.dense { grid-template-columns: repeat(3, 1fr); }
  .charts { grid-template-columns: 1.35fr 1fr; }
  .metric { padding: 16px; }
  .spark { width: 28%; }
}
@media (max-width: 960px) {
  .charts { grid-template-columns: 1fr; }
  .mix { height: auto; max-width: 460px; margin: auto; }
  .metrics { grid-template-columns: repeat(2, minmax(0,1fr)); }
  nav { gap: 22px; }
}
@media (max-width: 700px) {
  .finance { padding: 12px 16px 40px; }
  .metric:nth-child(5):last-child { grid-column: 1 / -1; }
  .metrics, .charts { gap: 10px; margin: 12px 0; }
  .metrics, .metrics.dense { grid-template-columns: repeat(2, minmax(0,1fr)); }
  header { margin: 12px 0 8px; gap: 10px; }
  h1 { font-size: 25px; }
  h2 { font-size: 16px; }
  .title { gap: 8px; }
  .sample { font-size: 11px; padding: 2px 5px; }
  .period { font-size: 12px; }
  .period button { width: 30px; }
  .period label { min-width: 94px; padding: 0 4px; }
  .period label svg { display: none; }
  .period button, .period label { height: 34px; }
  nav { gap: 20px; scrollbar-width: none; }
  nav button { font-size: 14px; padding: 10px 0; }
  .panel { padding: 14px; border-radius: 12px; }
  .panel-head { margin-bottom: 10px; font-size: 12px; }
  .metric { padding: 13px; }
  .metric strong { font-size: 24px; }
  small { font-size: 15px; }
  .metric-name, li { font-size: 13px; }
  .metric-name { gap: 5px; }
  .change { font-size: 11px; }
  .spark { height: 20px; width: 30%; }
  .range button { padding: 5px 7px; }
  .mix { gap: 5%; }
  .donut strong { font-size: 20px; }
  li { padding: 6px 0; gap: 6px; }
  th, td { padding: 11px 9px; font-size: 13px; }
}
@media (max-width: 380px) {
  .metric { padding: 10px 8px; }
  .metric-name { font-size: 12px; }
  .metric-name i { width: 6px; height: 6px; }
  .spark { display: none; }
  .donut { width: 42%; }
  .donut span { font-size: 11px; }
}
</style>
