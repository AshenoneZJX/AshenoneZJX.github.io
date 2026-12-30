<template>
  <div class="trend-chart" ref="chart" role="img" :aria-label="label + '月度趋势，下方表格可查看各月数据'"></div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'TrendChart',
  props: {
    months: { type: Array, required: true },
    values: { type: Array, required: true },
    label: { type: String, required: true },
    color: { type: String, required: true }
  },
  data () {
    return { compact: false }
  },
  computed: {
    options () {
      const color = this.color
      const last = this.months.length - 1
      // 窄屏从最后一个月向前间隔标注，保留所选月份。
      const step = this.compact ? Math.ceil(this.months.length / 6) : 1
      return {
        animationDuration: 300,
        animationDurationUpdate: 250,
        grid: { top: 16, bottom: 30, left: 44, right: 22 },
        textStyle: { fontFamily: 'Inter, AlibabaPuHuiTi, sans-serif' },
        tooltip: {
          trigger: 'axis', confine: true, backgroundColor: '#252c33', borderColor: '#3e4854',
          textStyle: { color: '#eef4fa' }, valueFormatter: n => n + '%',
          axisPointer: { lineStyle: { color, type: 'dashed' } }
        },
        xAxis: {
          type: 'category', data: this.months, boundaryGap: false, axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: {
            color: '#a2aab6', margin: 15, hideOverlap: true,
            interval: index => (last - index) % step === 0,
            formatter: m => Number(m.slice(5)) + '月'
          }
        },
        yAxis: {
          type: 'value', scale: true, splitNumber: 4,
          axisLabel: { color: '#a2aab6', formatter: '{value}%', margin: 10 },
          splitLine: { lineStyle: { type: 'dashed', color: '#30353d' } }
        },
        series: [{
          type: 'line', name: this.label, data: this.values, smooth: 0.22,
          symbol: 'circle', symbolSize: 7, showAllSymbol: true,
          itemStyle: { color: '#191d23', borderColor: color, borderWidth: 2 },
          lineStyle: { color, width: 3 },
          areaStyle: {
            origin: 'start',
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: color + '60' }, { offset: 1, color: color + '02' }
            ])
          }
        }]
      }
    }
  },
  watch: {
    options (options) { this.chart.setOption(options) }
  },
  mounted () {
    this.chart = echarts.init(this.$refs.chart)
    this.chart.setOption(this.options)
    this.observer = new ResizeObserver(([entry]) => {
      this.compact = entry.contentRect.width < 510
      this.chart.resize()
    })
    this.observer.observe(this.$refs.chart)
  },
  beforeDestroy () {
    this.observer.disconnect()
    this.chart.dispose()
  }
}
</script>

<style scoped>
.trend-chart { height: 238px; width: 100%; }
@media (max-width: 600px) { .trend-chart { height: 190px; } }
</style>
