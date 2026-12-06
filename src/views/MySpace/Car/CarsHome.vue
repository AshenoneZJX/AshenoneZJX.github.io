<template>
  <div class="page-cars-home">
    <div class="section-header">
      <div class="header-row">
        <h2>汽车主页</h2>
        <div class="header-actions">
          <button
            class="update-btn"
            type="button"
            :disabled="updating"
            :aria-busy="updating"
            :title="updating ? '正在抓取懂车帝最新销量数据' : '从懂车帝抓取最新销量数据并保存到 src/data'"
            @click="updateData"
          >
            <span class="update-dot" :class="{ pulsing: updating }"></span>
            <span>{{ updating ? '更新中…' : '更新数据' }}</span>
          </button>
          <button class="back-btn" aria-label="返回 MySpace" title="返回 MySpace" @click="$router.push('/mySpace')">
            <img src="@/assets/images/fanhui.svg" class="back-icon" alt="返回" />
            <span class="back-text">返回总览</span>
          </button>
        </div>
      </div>
      <div class="divider"></div>
      <p v-if="statusText" class="update-status" :class="statusType">{{ statusText }}</p>
    </div>

    <div class="dashboard-layout">
      <div class="entry-col">
        <div class="gallery-grid">
          <router-link class="gallery-card" to="/mySpace/car-basics">
            <div class="card-image" :style="bg('https://images.unsplash.com/photo-1645549047893-b0c6447aec2b?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0')">
              <div class="hover-overlay">汽车基础知识</div>
            </div>
          </router-link>

          <router-link class="gallery-card" to="/mySpace/cars">
            <div class="card-image" :style="bg(require('@/assets/images/cars.jpg'))">
              <div class="hover-overlay">车型总览</div>
            </div>
          </router-link>

          <router-link class="gallery-card" to="/mySpace/brands">
            <div class="card-image" :style="bg(require('@/assets/images/brand-logos-collection.jpg'))">
              <div class="hover-overlay">品牌介绍</div>
            </div>
          </router-link>

          <router-link class="gallery-card" to="/mySpace/car-docs">
            <div class="card-image" :style="bg('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0')">
              <div class="hover-overlay">相关资料</div>
            </div>
          </router-link>
        </div>
      </div>

      <div class="info-col">
        <div class="info-browse">
          <HalfYearSalesChart
            :items="halfYearTop50"
            :updated-at="halfYearUpdatedAt"
            :source="halfYearSource"
          />
          <div class="charts-row">
            <Top10SalesTabsChart :global-items="globalTop10" :china-items="chinaTop10" />
            <PriceSegmentsTabsChart :segments="priceSegments" />
          </div>
        </div>
      </div>
    </div>
  </div>
  </template>

<script>
import Top10SalesTabsChart from './Top10SalesTabsChart.vue'
import PriceSegmentsTabsChart from './PriceSegmentsTabsChart.vue'
import HalfYearSalesChart from './HalfYearSalesChart.vue'
import defaultSales from '@/data/car/sales.json'
import defaultHalfYear from '@/data/car/dcd_half_year_top50.json'

export default {
  name: 'CarsHome',
  components: { Top10SalesTabsChart, PriceSegmentsTabsChart, HalfYearSalesChart },
  data () {
    return {
      // 由“更新数据”按钮抓取到的最新快照，优先于内置 JSON
      snapshot: null,
      updating: false,
      statusText: '',
      statusType: '',
      statusTimer: null
    }
  },
  computed: {
    globalTop10 () {
      const source = this.snapshot ? this.snapshot.globalTop10 : defaultSales.global_top10
      return Array.isArray(source) ? source : []
    },
    chinaTop10 () {
      const source = this.snapshot ? this.snapshot.chinaTop10 : defaultSales.china_top10
      return Array.isArray(source) ? source : []
    },
    priceSegments () {
      const source = this.snapshot ? this.snapshot.priceSegments : defaultSales.price_segments
      return source && typeof source === 'object' ? source : {}
    },
    halfYearTop50 () {
      if (this.snapshot && this.snapshot.halfYear && Array.isArray(this.snapshot.halfYear.items)) {
        return this.snapshot.halfYear.items
      }
      return Array.isArray(defaultHalfYear.items) ? defaultHalfYear.items : []
    },
    halfYearUpdatedAt () {
      if (this.snapshot && this.snapshot.halfYear && this.snapshot.halfYear.updatedAt) {
        return this.snapshot.halfYear.updatedAt
      }
      return defaultHalfYear.updatedAt || ''
    },
    halfYearSource () {
      if (this.snapshot && this.snapshot.halfYear && this.snapshot.halfYear.source) {
        return this.snapshot.halfYear.source
      }
      return defaultHalfYear.source || ''
    }
  },
  mounted () {
    this.loadLatest()
  },
  beforeDestroy () {
    if (this.statusTimer) clearTimeout(this.statusTimer)
  },
  methods: {
    bg (url) {
      return { backgroundImage: `url(${url})` }
    },
    setStatus (text, type) {
      this.statusText = text
      this.statusType = type
      if (this.statusTimer) clearTimeout(this.statusTimer)
      this.statusTimer = null
      if (type === 'ok') {
        this.statusTimer = setTimeout(() => {
          this.statusText = ''
        }, 8000)
      }
    },
    async loadLatest () {
      try {
        const res = await fetch(`${process.env.BASE_URL}api/car-data/latest`, { headers: { Accept: 'application/json' } })
        if (!res.ok) return
        const data = await res.json()
        if (data && data.halfYear && Array.isArray(data.halfYear.items)) this.snapshot = data
      } catch (e) {
        // 静态部署环境没有本地数据接口，保持使用内置数据
      }
    },
    async updateData () {
      if (this.updating) return
      this.updating = true
      this.setStatus('正在从懂车帝获取最新销量数据…', 'pending')
      try {
        const res = await fetch(`${process.env.BASE_URL}api/car-data/update`, {
          method: 'POST',
          headers: { Accept: 'application/json' }
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data || !data.snapshot) {
          throw new Error((data && data.error) || `HTTP ${res.status}`)
        }
        this.snapshot = data.snapshot
        const parts = [`近半年 TOP${data.snapshot.halfYear.items.length}`]
        if (data.file) parts.push(`已保存 ${data.file}`)
        this.setStatus(`数据已更新 · ${parts.join(' · ')}`, 'ok')
      } catch (err) {
        this.setStatus(`更新失败：${err.message}。该按钮仅在本地开发环境（npm run serve）可用。`, 'error')
      } finally {
        this.updating = false
      }
    }
  }
}
</script>

<style scoped>

.page-cars-home { 
  padding: 16px;
  width: 100%;
  max-width: 1200px;
  
  margin: 0 auto;
  box-sizing: border-box;
}

.dashboard-layout {
  display: flex;
  gap: 14px;
  align-items: stretch;
}

.entry-col {
  flex: 0 0 20%;
  min-width: 0;
}

.info-col {
  flex: 1 1 80%;
  min-width: 0;
}

.section-header h2 { color: var(--c-text-title); font-size: 28px; font-weight: 500; letter-spacing: 0; font-family: 'AlibabaPuHuiTi', sans-serif; }
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.section-subheader h3 { color: var(--c-text-title); font-weight: 400; letter-spacing: 1px; margin-top: 30px; }
.divider { height: 2px; background: var(--c-border-strong); margin: 8px 0 16px 0; }
.divider.small { height: 2px; background: var(--c-border-strong); margin: 8px 0 20px 0; }

.info-browse {
  padding-top: 0;
  padding-bottom: 0;
  padding-left: 0;
  padding-right: 0;
  margin-bottom: 0;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px; /* 恢复 gap，因为我们移除了多余的嵌套层 */
}

/* 图表卡片样式统一来自全局模板 src/assets/styles/chart-block.css */

.charts-row {
  display: flex;
  gap: 14px;
  width: 100%;
}

.info-browse :deep(.charts-toolbar) {
  margin-bottom: 0;
  position: relative;
  border-bottom: 1px solid var(--c-border-default);
  padding: 4px 12px;
  min-height: auto;
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.info-browse :deep(.charts-toolbar--stacked) {
  align-items: stretch;
}

.info-browse :deep(.charts-toolbar .toolbar-controls) {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow-x: auto;
  width: 100%;
  scrollbar-width: none;
}

.info-browse :deep(.charts-toolbar .toolbar-controls::-webkit-scrollbar) {
  display: none;
}

/* 与全局模板 chart-block.css 一致的简洁无边框按钮风格 */
.info-browse :deep(.charts-toolbar button) {
  background: transparent;
  border: none;
  color: var(--c-text-muted);
  padding: 0 10px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  width: auto;
  box-sizing: border-box;
}

.info-browse :deep(.charts-toolbar button:hover) {
  background: var(--c-primary-alpha-10);
  color: var(--c-text-emphasis);
}

.info-browse :deep(.charts-toolbar .tab-btn.active) {
  background: var(--c-primary-alpha-20);
  color: var(--c-primary);
  font-weight: 500;
}

.filter-btn { background: transparent; border: none; color: var(--c-text-body-alt); padding: 6px 10px; border-radius: 6px; cursor: pointer; }
.filter-btn:hover { background: var(--c-primary-alpha-10); color: var(--c-text-emphasis); }

.charts-toolbar { position: relative; }
.drawer-close {
  background: transparent;
  border: none;
  color: var(--c-text-body-alt);
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.popover-actions { display: flex; justify-content: flex-end; margin-top: 8px; }
.fade-enter-active,
.fade-leave-active { transition: opacity 180ms ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
.fade-enter-to,
.fade-leave-from { opacity: 1; }

.gallery-grid {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 0;
}

.gallery-card {
  background: var(--c-bg-l2);
  box-shadow: 0 4px 15px var(--c-shadow-medium);
  border: 1px solid var(--c-border-default);
  border-radius: 8px; /* 增加一点圆角让卡片感更强 */
  position: relative;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
  cursor: pointer;
  text-decoration: none;
  display: block;
}
.gallery-card:hover {
  transform: scale(1.03);
  filter: brightness(1.15);
  box-shadow: 0 10px 25px rgba(0,0,0,0.45);
}
.card-image { height: 110px; background-size: cover; background-position: center; position: relative; }
.hover-overlay { position: absolute; bottom: 0; left: 0; right: 0; padding: 8px 10px; background: var(--c-shadow-heavy); color: var(--c-text-title); font-weight: 500; letter-spacing: 1px; font-size: 14px; text-align: center; z-index: 2; }

.info-browse >>> .chart-wrapper {
  flex: 1 1 auto;
  height: auto;
}
.info-browse >>> .chart {
  padding-left: 0;
  padding-right: 0;
  margin-left: 0;
  margin-right: 0;
}
.info-browse >>> canvas {
  padding-left: 0;
  padding-right: 0;
  margin-left: 0;
  margin-right: 0;
  display: block;
}

@media (max-width: 768px) {
  .dashboard-layout {
    flex-direction: column;
  }
  .charts-row {
    flex-direction: column;
  }
  .entry-col,
  .info-col {
    flex: 1 1 auto;
    width: 100%;
  }
  .gallery-grid {
    width: 100%;
    display: flex;
    flex-direction: row;
    justify-content: center;
    gap: 15px;
    margin-top: 0;
    margin-bottom: 20px;
    padding: 0;
    box-sizing: border-box;
  }
  .gallery-card {
    flex: 1;
    min-width: 0;
    border-radius: 8px;
  }
  .card-image { 
    height: 90px;
  }
  .hover-overlay {
    padding: 8px 6px;
    font-size: 13px;
    text-align: center;
  }
  
  .section-header { padding: 0; }

  .info-browse {
    padding: 2px;
    margin: 0;
  }
}

/* ============================================================
   GTA 6 视觉层（依据 docs/gta6-ui-design-guide.md v2.1）
   场景底纹 + 粗窄斜体标题 + 冲印照片卡 + 玻璃图表面板。
   仅覆盖视觉表现，不改内容、布局结构与图表逻辑。
   ============================================================ */
.page-cars-home {
  --gta-ui: #f4f1ea;
  --gta-ink: #14161c;
  --gta-dim: rgba(255, 255, 255, 0.62);
  --gta-dimmer: rgba(255, 255, 255, 0.38);
  --gta-hairline: rgba(255, 255, 255, 0.16);
  --gta-selected: rgba(255, 255, 255, 0.90);
  --gta-font-ui: "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --gta-font-num: "Barlow Condensed", "Oswald", "Noto Sans SC", system-ui, sans-serif;
  position: relative;
  max-width: 1280px;
  padding: 20px 24px 56px;
  font-family: var(--gta-font-ui);
  background:
    radial-gradient(120% 80% at 6% 0%, var(--c-primary-alpha-10) 0%, transparent 56%),
    radial-gradient(90% 70% at 100% 12%, rgba(255, 255, 255, 0.05) 0%, transparent 60%),
    linear-gradient(180deg, rgba(0, 0, 0, 0) 52%, rgba(0, 0, 0, 0.30) 100%);
}

/* 页头：粗窄斜体大标题 + 发丝分隔 */
.section-header {
  padding-bottom: 2px;
}
.section-header h2 {
  display: inline-block;
  transform: skewX(-6deg);
  transform-origin: left bottom;
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 34px;
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.01em;
  text-shadow: 2px 3px 0 rgba(0, 0, 0, 0.55), 0 10px 26px rgba(0, 0, 0, 0.35);
}
.header-row {
  align-items: flex-end;
}
.divider {
  height: 1px !important;
  margin: 10px 0 18px !important;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.44) 0%, rgba(255, 255, 255, 0.14) 42%, rgba(255, 255, 255, 0) 100%) !important;
}

/* 返回按钮：深底方角键帽 */
.page-cars-home .back-btn {
  background: rgba(12, 13, 16, 0.72) !important;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 3px;
  color: #ffffff;
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}
.page-cars-home .back-btn:hover {
  background: rgba(255, 255, 255, 0.14) !important;
  border-color: var(--c-primary) !important;
  color: #ffffff !important;
}
.page-cars-home .back-btn .back-icon {
  opacity: 0.9;
}

/* 更新数据按钮：与返回按钮同款深底方角键帽，圆点表示抓取状态 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.page-cars-home .update-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 14px;
  background: rgba(12, 13, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 3px;
  color: #ffffff;
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  transition: background 0.18s ease, border-color 0.18s ease, opacity 0.18s ease;
}
.page-cars-home .update-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--c-primary);
}
.page-cars-home .update-btn:disabled {
  cursor: progress;
  opacity: 0.72;
}
.update-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c-primary);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.12);
}
.update-dot.pulsing {
  animation: update-pulse 1s ease-in-out infinite;
}
@keyframes update-pulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
.update-status {
  margin: 6px 0 14px;
  font-family: var(--gta-font-ui);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--gta-dim);
  word-break: break-all;
}
.update-status.ok { color: var(--c-primary); }
.update-status.error { color: #e15759; }

/* 左栏入口卡：冲印照片卡语法（2px 黑边、近直角、按压式上浮） */
.dashboard-layout {
  gap: 18px;
}
.gallery-grid {
  gap: 14px;
}
.gallery-card {
  background: rgba(10, 12, 16, 0.55);
  border: 2px solid rgba(0, 0, 0, 0.55);
  border-radius: 2px;
  box-shadow:
    0 14px 30px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.10);
  transition: transform 0.18s ease-out, box-shadow 0.18s ease-out, border-color 0.18s ease-out;
}
.gallery-card:hover {
  transform: translateY(-3px);
  filter: none;
  border-color: rgba(255, 255, 255, 0.24);
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.58),
    inset 0 0 0 1px rgba(255, 255, 255, 0.16);
}
.card-image {
  height: 108px;
  transition: transform 0.18s ease-out;
}
.gallery-card:hover .card-image {
  transform: scale(1.05);
}
/* 底部说明条：渐变 scrim + 左侧主题色指示条 + 粗体白字 */
.hover-overlay {
  padding: 9px 10px 9px 13px;
  border-left: 3px solid transparent;
  background: linear-gradient(180deg, rgba(8, 9, 12, 0) 0%, rgba(8, 9, 12, 0.86) 70%);
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-align: left;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.7);
  transition: border-color 0.18s ease-out;
}
.gallery-card:hover .hover-overlay {
  border-left-color: var(--c-primary);
}

/* 右栏图表：深色玻璃面板，工具条改为设置型分段条 */
.info-browse {
  gap: 16px;
}
.charts-row {
  gap: 14px;
}
.info-browse :deep(.chart-block) {
  background:
    radial-gradient(120% 90% at 8% 0%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 42%, transparent 66%),
    rgba(10, 12, 16, 0.66);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 6px;
  box-shadow:
    0 22px 52px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px) saturate(115%);
  -webkit-backdrop-filter: blur(10px) saturate(115%);
  overflow: hidden;
}
.info-browse :deep(.charts-toolbar) {
  min-height: 42px;
  padding: 6px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.03);
}
.info-browse :deep(.charts-toolbar--stacked) {
  padding-top: 8px;
  padding-bottom: 8px;
  gap: 8px;
}
.info-browse :deep(.chart-title) {
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.4);
}
.info-browse :deep(.chart-meta) {
  color: var(--gta-dimmer);
  font-family: var(--gta-font-ui);
  font-size: 11px;
  letter-spacing: 0.02em;
}
.info-browse :deep(.chart-meta a) {
  color: var(--c-primary);
}
/* 分段标签：未激活白 62%，激活为白色实心块 + 深色文字 */
.info-browse :deep(.charts-toolbar .tab-btn) {
  height: 26px;
  padding: 0 12px;
  border-radius: 3px;
  color: rgba(255, 255, 255, 0.62);
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.info-browse :deep(.charts-toolbar .tab-btn:hover) {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
.info-browse :deep(.charts-toolbar .tab-btn.active) {
  background: var(--gta-selected);
  color: var(--gta-ink);
  font-weight: 700;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.38);
}

@media (max-width: 768px) {
  .page-cars-home {
    padding: 16px 16px 44px;
  }
  .section-header h2 {
    font-size: 25px;
  }
  .gallery-grid {
    gap: 12px;
  }
  .card-image {
    height: 88px;
  }
  .hover-overlay {
    padding: 7px 8px 7px 9px;
    font-size: 12px;
  }
  .info-browse {
    gap: 14px;
  }
}

@media (max-width: 480px) {
  .page-cars-home {
    padding: 14px 12px 40px;
  }
  .section-header h2 {
    font-size: 22px;
  }
  /* 窄屏下返回按钮恢复全局的圆形键帽 */
  .page-cars-home .back-btn {
    border-radius: 50%;
  }
  .hover-overlay {
    font-size: 11px;
    padding: 6px 6px 6px 8px;
  }
}
</style>
