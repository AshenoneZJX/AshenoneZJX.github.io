<template>
  <div class="page-car-basics container">
    <div class="section-header">
      <div class="header-left">
        <button class="mobile-filter-btn" @click="toggleMobileFilter" v-if="isMobile">
          <img src="@/assets/images/shaixuan.svg" alt="分类" class="filter-icon" />
        </button>
        <h2>汽车基础知识</h2>
      </div>
      <button class="back-btn" @click="$router.push('/mySpace/cars-home')">
        <img src="@/assets/images/fanhui.svg" class="back-icon" alt="返回" />
        <span class="back-text">返回汽车主页</span>
      </button>
    </div>
    <div class="divider"></div>

    

    <div class="content-2col">
      <!-- 移动端遮罩层 -->
      <div 
        class="mobile-filter-overlay" 
        v-show="isMobile && isMobileFilterOpen" 
        @click="closeMobileFilter"
      ></div>

      <aside class="col-left" :class="{ 'is-open': isMobileFilterOpen }">
        <div class="filters-panel">
          <div class="panel-subtitle">
            <img src="@/assets/images/shaixuan.svg" alt="分类" class="subtitle-icon" />
            <span>分类</span>
          </div>
          <div class="panel-buttons">
            <button
              v-for="cat in categories"
              :key="cat"
              class="filter-btn"
              :class="{ active: activeCategory === cat }"
              @click="setCategory(cat)"
            >{{ cat }}</button>
          </div>
        </div>
      </aside>
      <div class="col-right">
        <div class="record-list">
          <div
            class="record-item clickable"
            v-for="art in filteredItems"
            :key="art.id"
            @click="goDetail(art)"
          >
            <svg v-if="topicIcon(art.title) === 'size'" class="topic-icon" viewBox="2.3 3.75 11.4 11.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h10l-.9-2.6a1.7 1.7 0 0 0-1.6-1.1H5.5a1.7 1.7 0 0 0-1.6 1.1L3 10Z"/><circle cx="5.6" cy="11.6" r="1"/><circle cx="10.4" cy="11.6" r="1"/></svg>
            <svg v-else-if="topicIcon(art.title) === 'power'" class="topic-icon" viewBox="1.7 1.4 12.6 12.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="6.2" width="7.6" height="5.6" rx="1"/><path d="M8 6.2V3.6M6.6 3.6h2.8M4.2 9H2.4M11.8 9h1.8"/></svg>
            <svg v-else-if="topicIcon(art.title) === 'chassis'" class="topic-icon" viewBox="0.7 0.7 14.6 14.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.4" width="8" height="11.2" rx="2.4"/><circle cx="2.8" cy="5.6" r="1.4"/><circle cx="13.2" cy="5.6" r="1.4"/><circle cx="2.8" cy="10.4" r="1.4"/><circle cx="13.2" cy="10.4" r="1.4"/></svg>
            <svg v-else-if="topicIcon(art.title) === 'transmission'" class="topic-icon" viewBox="1.3 0.9 13.4 13.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="3" r="1.4"/><path d="M8 4.4v9.2"/><path d="M4.2 6.6v4M11.8 6.6v4"/><path d="M4.2 8.6h7.6"/></svg>
            <svg v-else class="topic-icon topic-icon--empty" viewBox="1.2 1.2 13.6 13.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="1.8" width="9" height="12.4" rx="1.6"/><path d="M6 5.4h4.5M6 8h4.5M6 10.6h3"/></svg>
            <div class="record-content">
              <div class="record-title">{{ art.title }}</div>
              <div class="record-excerpt">
                {{ art.excerpt || toExcerpt(art.content) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import carBasics from '@/data/car/carBasics.js'

export default {
  name: 'CarBasics',
  data() {
    return {
      items: carBasics,
      activeCategory: '全部',
      isMobileFilterOpen: false,
      isMobile: false
    }
  },
  computed: {
    categories() {
      const set = new Set((this.items || []).map(i => i.category).filter(Boolean))
      return ['全部', ...Array.from(set)]
    },
    filteredItems() {
      if (this.activeCategory === '全部') return this.items
      return (this.items || []).filter(i => i.category === this.activeCategory)
    }
  },
  methods: {
    checkMobile() {
      this.isMobile = window.matchMedia('(max-width: 768px)').matches
      if (!this.isMobile) {
        this.isMobileFilterOpen = false
      }
    },
    toggleMobileFilter() {
      this.isMobileFilterOpen = !this.isMobileFilterOpen
    },
    closeMobileFilter() {
      this.isMobileFilterOpen = false
    },
    toExcerpt(text) {
      if (!text) return ''
      const t = String(text).replace(/\n/g, ' ')
      return t.length > 120 ? t.slice(0, 120) + '…' : t
    },
    topicIcon(title) {
      const t = String(title || '')
      if (t.includes('车身')) return 'size'
      if (t.includes('动力') || t.includes('传动')) return 'power'
      if (t.includes('底盘') || t.includes('悬架')) return 'chassis'
      if (t.includes('档位') || t.includes('变速箱')) return 'transmission'
      return ''
    },
    goDetail(art) {
      this.$router.push({ name: 'CarBasicsDetail', params: { id: art.id } })
    },
    setCategory(cat) {
      this.activeCategory = cat
    }
  },
  mounted() {
    this.checkMobile()
    window.addEventListener('resize', this.checkMobile)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.checkMobile)
  }
}
</script>

<style scoped>

.page-car-basics {
  width: 100%;
  max-width: 1200px;
  
  margin: 0 auto;
  padding: 20px;
  box-sizing: border-box;
}
.section-header { display: flex; justify-content: space-between; align-items: center; }
.section-header h2 { color: var(--c-text-title); font-size: 28px; font-weight: 500; letter-spacing: 0; margin: 0; font-family: 'AlibabaPuHuiTi', sans-serif; }
.header-left { display: flex; align-items: center; gap: 10px; }

.mobile-filter-btn {
  display: none;
}
@media (max-width: 768px) {
  .mobile-filter-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid var(--c-border-hover);
    color: var(--c-primary);
    padding: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
  }
}
.filter-icon { width: 18px; height: 18px; }

.divider { height: 2px; background: var(--c-border-strong); margin: 10px 0 20px 0; }

.content-2col { display: flex; gap: 16px; align-items: flex-start; }
.col-left { width: 20%; }
.col-right { width: 80%; }
.filters-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: transparent;
  border-radius: 8px;
  padding: 0 12px;
}
.panel-subtitle {
  font-size: 16px;
  font-weight: 500;
  color: var(--c-text-title);
  letter-spacing: 1px;
  line-height: 1;
  padding-bottom: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.subtitle-icon {
  width: 1em;
  height: 1em;
  display: block;
}
.panel-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.filter-btn {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  min-height: 38px;
  padding: 10px 12px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--c-text-body-alt);
  font-size: 15px;
  cursor: pointer;
  text-align: left;
  box-sizing: border-box;
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
.filter-btn:hover { background: rgba(154, 160, 166, 0.16); color: #d3d7dd; }
/* 选中态：常态反色，浅色块填充 + 深色文字 */
.filter-btn.active { background: #e3e5e8; color: #16181c; }
/* 卡片列表：复用 Records 页 record-list 的表面、阴影与悬浮动效（色值取自该页 --rd-* 变量） */
.record-list { display: flex; flex-direction: column; gap: 16px; }
.record-item {
  position: relative;
  display: flex;
  align-items: center;
  background: #1e1e1e;
  padding: 20px 22px;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  animation: record-in 0.45s ease backwards;
}
@keyframes record-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
.record-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
}
.record-item:active { transform: translateY(0); }
.record-item.clickable { cursor: pointer; }
/* 图标直接作为卡片弹性子项：纵向拉伸至与文本块等高 */
.topic-icon {
  flex: 0 0 56px;
  width: 56px;
  height: auto;
  min-height: 0; /* 允许被拉伸到文本块高度，不被 SVG 自身固有高度撑高 */
  align-self: stretch;
  margin-right: 22px; /* 与卡片左侧内边距 22px 相同，保证左右空白一致 */
  color: #8a8a93;
}
.topic-icon--empty {
  color: #5c5c66;
}
.record-content { flex: 1; min-width: 0; }
/* 标题字体：引用项目内的阿里巴巴普惠体中黑，标题层级更清晰 */
@font-face {
  font-family: 'CarBasicsTitle';
  src: url('~@/assets/fonts/AlibabaPuHuiTi-3-65-Medium.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
.record-title {
  color: #e8e8ea;
  font-size: 19px;
  font-weight: 500;
  line-height: 1.45;
  letter-spacing: 0.2px;
  margin-bottom: 6px;
  font-family: 'CarBasicsTitle', 'AlibabaPuHuiTi', sans-serif;
}
.record-excerpt {
  font-size: 13px;
  color: #8b9099;
  line-height: 1.85;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

@media (max-width: 768px) {
  .page-car-basics { padding: 16px; }
  .record-list { padding: 0; }
  .section-header { padding: 0; margin-bottom: 15px; }
  .content-2col { flex-direction: column; position: relative; }
  
  .col-left { 
    position: fixed;
    top: 0;
    left: -280px;
    width: 260px;
    height: 100vh;
    background: var(--c-bg-l2);
    z-index: 9999;
    padding: 20px;
    box-shadow: 2px 0 15px rgba(0,0,0,0.5);
    transition: left 0.3s ease;
    overflow-y: auto;
  }
  .col-left.is-open {
    left: 0;
  }
  .filters-panel { padding: 0; }
  .panel-subtitle {
    width: 100%;
    margin-bottom: 20px;
  }
  
  .mobile-filter-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(2px);
    z-index: 9998;
  }

  .col-right { width: 100%; }
}
</style>
