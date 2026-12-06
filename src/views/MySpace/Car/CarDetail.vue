<template>
  <div class="container page-car-detail">
    <div v-if="car" class="detail-layout">
      <!-- Left Column: 70% -->
      <div class="media-col">
      <div class="left-section">
        <transition :name="slideDirection === 'next' ? 'slide-next' : 'slide-prev'">
          <img
            v-if="images.length"
            :key="images[currentImageIndex]"
            class="gallery-image"
            :src="images[currentImageIndex]"
            :alt="modelName || '车辆图片'"
            referrerpolicy="no-referrer"
            @click="openLightbox"
          />
        </transition>
        <button
          v-if="images.length > 1"
          class="gallery-nav prev"
          aria-label="上一张"
          @click="prevImage"
        >
          <svg class="gallery-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button
          v-if="images.length > 1"
          class="gallery-nav next"
          aria-label="下一张"
          @click="nextImage"
        >
          <svg class="gallery-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 4.5 17 12l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div
          v-if="images.length > 1"
          class="dot-indicators"
          aria-label="图片序号指示"
        >
          <span
            v-for="(src, idx) in images"
            :key="idx"
            class="dot"
            :class="{ active: idx === currentImageIndex }"
            @click="goToImage(idx)"
          ></span>
        </div>
      </div>
      <div v-if="images.length > 1" class="gallery-slider-wrap">
        <input
          class="gallery-slider"
          type="range"
          min="0"
          :max="images.length - 1"
          step="1"
          :value="currentImageIndex"
          :style="{ '--gallery-progress': sliderPercent + '%' }"
          aria-label="图片进度"
          @input="goToImage(Number($event.target.value))"
        />
        <div class="gallery-ticks" aria-hidden="true">
          <span
            v-for="(src, idx) in images"
            :key="'tick-' + idx"
            class="gallery-tick"
            :class="{ active: idx === currentImageIndex }"
            :style="{ left: (idx / Math.max(images.length - 1, 1)) * 100 + '%' }"
          ></span>
        </div>
      </div>
      </div>

      <!-- Right Column: 30% -->
      <div class="right-section">
        <!-- Upper Part: Title, Back Button, Tags, Intro -->
        <div class="info-upper">
          <div class="section-header">
            <div class="title-with-logo">
              <h2>
                <div 
                  v-if="brandName"
                  class="brand-hover-wrapper"
                  @mouseenter="showBrandTooltip = true"
                  @mouseleave="showBrandTooltip = false"
                >
                  <router-link
                    class="brand-link"
                    :to="{ name: 'BrandDetail', params: { name: brandName } }"
                  >
                    <img
                      v-if="brandLogoFor"
                      :class="['brand-logo', { 'brand-logo-xiaomi': brandName === '小米' }]"
                      :src="brandLogoFor"
                      :alt="car.brand || '品牌'"
                      class="brand-logo-img"
                    />
                    <span class="brand-name-text">{{ brandName }}</span>
                  </router-link>
                  <transition name="fade">
                    <div v-if="showBrandTooltip && brandInfo" class="brand-tooltip" @click.stop>
                      <div class="tooltip-header">
                        <img v-if="brandInfo.brandLogo" :src="brandInfo.brandLogo" :alt="brandName" class="tooltip-logo" />
                        <span class="tooltip-brand-name">{{ brandName }}</span>
                      </div>
                      <p v-if="brandIntroText" class="tooltip-intro">{{ brandIntroText }}</p>
                      <div v-if="brandInfo && brandInfo.models && brandInfo.models.length" class="tooltip-models">
                        <span class="tooltip-models-label">代表车型</span>
                        <div class="tooltip-models-tags">
                          <span v-for="model in brandInfo.models.slice(0, 5)" :key="model" class="model-tag">{{ model }}</span>
                          <span v-if="brandInfo.models.length > 5" class="model-tag ellipsis-tag">...</span>
                        </div>
                      </div>
                    </div>
                  </transition>
                </div>
                <span class="model-name">{{ modelName }}</span>
              </h2>
            </div>
            <div class="actions">
              <button class="back-btn" @click="$router.push('/mySpace/cars')">
                <img src="@/assets/images/fanhui.svg" class="back-icon" alt="返回" />
                <span class="back-text">返回</span>
              </button>
            </div>
          </div>
          
          <div class="meta-block">
            <div class="tag-group">
              <span class="tag tag-energy" :class="energyTagClass(e)" v-for="e in energyList" :key="e">{{ e }}</span>
              <span class="tag tag-body" :class="bodyTagClass">{{ car.body }}</span>
              <span class="tag tag-size" :class="sizeTagClass" v-if="car.sizeClass">{{ car.sizeClass }}</span>
            </div>
          </div>

          <div class="special-action-block" v-if="car.specialEdition">
            <button class="special-btn" @click="$router.push(`/mySpace/cars/${car.id}/special`)">
              <span class="special-text">{{ specialModelName }}</span>
            </button>
          </div>
          
          <p class="intro-text">{{ introText }}</p>
        </div>

        <!-- Lower Part: Specs -->
        <div class="info-lower">
          <div class="specs-hint">提示：点击参数行可查看介绍详情</div>
          <div class="specs specs-box">
            <div class="spec-grid">
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('size')" @keydown.enter.prevent="goBasics('size')" @keydown.space.prevent="goBasics('size')">
                <span class="row-label"><svg class="row-icon" viewBox="2.3 5.6 11.4 7.7" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h10l-.9-2.6a1.7 1.7 0 0 0-1.6-1.1H5.5a1.7 1.7 0 0 0-1.6 1.1L3 10Z"/><circle cx="5.6" cy="11.6" r="1"/><circle cx="10.4" cy="11.6" r="1"/></svg>车身尺寸</span>
                <span class="row-value">{{ bodySpecParsed.size }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('wheelbase')" @keydown.enter.prevent="goBasics('wheelbase')" @keydown.space.prevent="goBasics('wheelbase')">
                <span class="row-label"><svg class="row-icon" viewBox="1.8 4.8 12.4 6.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11"/><path d="M5 5.5 2.5 8 5 10.5"/><path d="M11 5.5 13.5 8 11 10.5"/></svg>轴距</span>
                <span class="row-value">{{ bodySpecParsed.wheelbase }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('weight')" @keydown.enter.prevent="goBasics('weight')" @keydown.space.prevent="goBasics('weight')">
                <span class="row-label"><svg class="row-icon" viewBox="3.7 2.1 8.6 11.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="9.2" r="3.6"/><path d="M6.2 6V4.6a1.8 1.8 0 0 1 3.6 0V6"/></svg>车重</span>
                <span class="row-value">{{ bodySpecParsed.weight }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('engine')" @keydown.enter.prevent="goBasics('engine')" @keydown.space.prevent="goBasics('engine')">
                <span class="row-label"><svg class="row-icon" viewBox="1.7 2.9 12.6 9.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="6.2" width="7.6" height="5.6" rx="1"/><path d="M8 6.2V3.6M6.6 3.6h2.8M4.2 9H2.4M11.8 9h1.8"/></svg>{{ specs.motor ? '电动机' : '发动机' }}</span>
                <span class="row-value">{{ specs.motor || specs.engine }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('range')" v-if="specs.range" @keydown.enter.prevent="goBasics('range')" @keydown.space.prevent="goBasics('range')">
                <span class="row-label"><svg class="row-icon" viewBox="1.5 3.5 13 9" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="10.5" height="7" rx="1.6"/><path d="M14 7v2"/><path d="M5.5 6.8v2.4M8 6.8v2.4M10.5 6.8v2.4"/></svg>续航</span>
                <span class="row-value">{{ specs.range }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true" v-if="specs.range"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('transmission')" v-if="specs.transmission" @keydown.enter.prevent="goBasics('transmission')" @keydown.space.prevent="goBasics('transmission')">
                <span class="row-label"><svg class="row-icon" viewBox="3.5 0.9 9 13.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="3" r="1.4"/><path d="M8 4.4v9.2"/><path d="M4.2 6.6v4M11.8 6.6v4"/><path d="M4.2 8.6h7.6"/></svg>变速箱</span>
                <span class="row-value">{{ specs.transmission }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true" v-if="specs.transmission"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('chassis')" @keydown.enter.prevent="goBasics('chassis')" @keydown.space.prevent="goBasics('chassis')">
                <span class="row-label"><svg class="row-icon" viewBox="0.7 1.7 14.6 12.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.4" width="8" height="11.2" rx="2.4"/><circle cx="2.8" cy="5.6" r="1.4"/><circle cx="13.2" cy="5.6" r="1.4"/><circle cx="2.8" cy="10.4" r="1.4"/><circle cx="13.2" cy="10.4" r="1.4"/></svg>底盘</span>
                <span class="row-value">{{ specs.chassis }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Mobile Specs Drawer (Keep for compatibility) -->
      <button class="fab-specs" aria-label="查看参数" @click="toggleSpecs">参数</button>

      <transition name="fade">
        <div class="specs-overlay" v-if="showSpecs" @click="toggleSpecs"></div>
      </transition>
      <transition name="slide-up">
        <div class="specs-drawer" v-if="showSpecs">
          <div class="drawer-header">
            <span>车辆参数</span>
          </div>
          <div class="specs specs-box-mobile">
            <div class="specs-hint">提示：点击参数行可查看介绍详情</div>
            <div class="spec-grid">
               <div class="spec-row" role="link" tabindex="0" @click="goBasics('size')" @keydown.enter.prevent="goBasics('size')" @keydown.space.prevent="goBasics('size')">
                <span class="row-label"><svg class="row-icon" viewBox="2.3 5.6 11.4 7.7" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h10l-.9-2.6a1.7 1.7 0 0 0-1.6-1.1H5.5a1.7 1.7 0 0 0-1.6 1.1L3 10Z"/><circle cx="5.6" cy="11.6" r="1"/><circle cx="10.4" cy="11.6" r="1"/></svg>车身尺寸</span>
                <span class="row-value">{{ bodySpecParsed.size }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('wheelbase')" @keydown.enter.prevent="goBasics('wheelbase')" @keydown.space.prevent="goBasics('wheelbase')">
                <span class="row-label"><svg class="row-icon" viewBox="1.8 4.8 12.4 6.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11"/><path d="M5 5.5 2.5 8 5 10.5"/><path d="M11 5.5 13.5 8 11 10.5"/></svg>轴距</span>
                <span class="row-value">{{ bodySpecParsed.wheelbase }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('weight')" @keydown.enter.prevent="goBasics('weight')" @keydown.space.prevent="goBasics('weight')">
                <span class="row-label"><svg class="row-icon" viewBox="3.7 2.1 8.6 11.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="9.2" r="3.6"/><path d="M6.2 6V4.6a1.8 1.8 0 0 1 3.6 0V6"/></svg>车重</span>
                <span class="row-value">{{ bodySpecParsed.weight }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('engine')" @keydown.enter.prevent="goBasics('engine')" @keydown.space.prevent="goBasics('engine')">
                <span class="row-label"><svg class="row-icon" viewBox="1.7 2.9 12.6 9.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="6.2" width="7.6" height="5.6" rx="1"/><path d="M8 6.2V3.6M6.6 3.6h2.8M4.2 9H2.4M11.8 9h1.8"/></svg>{{ specs.motor ? '电动机' : '发动机' }}</span>
                <span class="row-value">{{ specs.motor || specs.engine }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('range')" v-if="specs.range" @keydown.enter.prevent="goBasics('range')" @keydown.space.prevent="goBasics('range')">
                <span class="row-label"><svg class="row-icon" viewBox="1.5 3.5 13 9" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="10.5" height="7" rx="1.6"/><path d="M14 7v2"/><path d="M5.5 6.8v2.4M8 6.8v2.4M10.5 6.8v2.4"/></svg>续航</span>
                <span class="row-value">{{ specs.range }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true" v-if="specs.range"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('transmission')" v-if="specs.transmission" @keydown.enter.prevent="goBasics('transmission')" @keydown.space.prevent="goBasics('transmission')">
                <span class="row-label"><svg class="row-icon" viewBox="3.5 0.9 9 13.4" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="3" r="1.4"/><path d="M8 4.4v9.2"/><path d="M4.2 6.6v4M11.8 6.6v4"/><path d="M4.2 8.6h7.6"/></svg>变速箱</span>
                <span class="row-value">{{ specs.transmission }}</span>
              </div>
              <div class="spec-divider" aria-hidden="true" v-if="specs.transmission"></div>
              <div class="spec-row" role="link" tabindex="0" @click="goBasics('chassis')" @keydown.enter.prevent="goBasics('chassis')" @keydown.space.prevent="goBasics('chassis')">
                <span class="row-label"><svg class="row-icon" viewBox="0.7 1.7 14.6 12.6" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.4" width="8" height="11.2" rx="2.4"/><circle cx="2.8" cy="5.6" r="1.4"/><circle cx="13.2" cy="5.6" r="1.4"/><circle cx="2.8" cy="10.4" r="1.4"/><circle cx="13.2" cy="10.4" r="1.4"/></svg>底盘</span>
                <span class="row-value">{{ specs.chassis }}</span>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <div v-else class="not-found">
      <p>抱歉，没有找到该车型。</p>
    </div>

    <!-- 大图查看：全屏遮罩层，支持上一张 / 下一张切换与键盘操作 -->
    <div v-if="lightboxOpen" class="lightbox-mask" @click="closeLightbox">
      <button class="lightbox-close" aria-label="关闭" type="button" @click.stop="closeLightbox">×</button>
      <button
        v-if="images.length > 1"
        class="lightbox-nav prev"
        aria-label="上一张"
        type="button"
        @click.stop="prevImage"
      >
        <svg class="gallery-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <transition name="lightbox-fade">
        <img
          v-if="images.length"
          :key="images[currentImageIndex]"
          class="lightbox-image"
          :src="images[currentImageIndex]"
          :alt="modelName || '车辆图片'"
          referrerpolicy="no-referrer"
          @click.stop
        />
      </transition>
      <button
        v-if="images.length > 1"
        class="lightbox-nav next"
        aria-label="下一张"
        type="button"
        @click.stop="nextImage"
      >
        <svg class="gallery-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9.5 4.5 17 12l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div
        v-if="images.length > 1"
        class="dot-indicators lightbox-dots"
        aria-label="图片序号指示"
        @click.stop
      >
        <span
          v-for="(src, idx) in images"
          :key="idx"
          class="dot"
          :class="{ active: idx === currentImageIndex }"
          @click.stop="goToImage(idx)"
        ></span>
      </div>
    </div>
  </div>
</template>

<script>
import cars from '@/data/car/cars.json'
import brandDetails from '@/data/car/brandDetails.json'
export default {
  name: 'CarDetail',
  data() {
    return {
      car: null,
      showSpecs: false,
      brandLogoMap: {},
      currentImageIndex: 0,
      slideDirection: 'next',
      lightboxOpen: false,
      showBrandTooltip: false
    }
  },
  computed: {
    sliderPercent() {
      const len = this.images.length
      if (len <= 1) return 0
      return (this.currentImageIndex / (len - 1)) * 100
    },
    energyList() {
      if (!this.car) return []
      return Array.isArray(this.car.energy) ? this.car.energy : [this.car.energy]
    },
    bodyTagClass() {
      if (!this.car) return ''
      const b = String(this.car.body || '').trim()
      if (b === '轿车') return 'tag-body-sedan'
      if (b === 'SUV') return 'tag-body-suv'
      return ''
    },
    sizeTagClass() {
      if (!this.car) return ''
      const map = {
        '小型': 'tag-size-s',
        '紧凑型': 'tag-size-c',
        '中型': 'tag-size-m',
        '中大型': 'tag-size-ml',
        '大型': 'tag-size-l'
      }
      return map[String(this.car.sizeClass || '').trim()] || ''
    },
    introText() {
      if (!this.car) return ''
      return this.car.intro || this.car.desc || ''
    },
    specs() {
      if (!this.car) return {}
      return this.car.specs || {}
    },
    bodySpecParsed() {
      const s = (this.specs.dimensions || '').trim()
      let size = '', wheelbase = '', weight = ''
      const sizeMatch = s.match(/长[^，]+?×\s*宽[^，]+?×\s*高[^，]+/)
      const wheelMatch = s.match(/轴距[^，]+/)
      const weightMatch = s.match(/(整备质量[^，]+|车重[^，]+)/)
      size = sizeMatch ? sizeMatch[0] : s
      wheelbase = wheelMatch ? wheelMatch[0].replace(/^\s*轴距\s*/, '') : ''
      weight = weightMatch ? weightMatch[0].replace(/^\s*(整备质量|车重)\s*/, '') : ''
      return { size, wheelbase, weight }
    },
    brandLogoFor() {
      if (!this.car) return ''
      if (this.car.brandLogo) return this.car.brandLogo
      const b = this.car.brand
      if (b && this.brandLogoMap && this.brandLogoMap[b]) return this.brandLogoMap[b]
      return ''
    },
    brandName() {
      if (!this.car) return ''
      return this.car.brand || ''
    },
    modelName() {
      if (!this.car) return ''
      const brand = this.car.brand || ''
      const t = this.car.title || ''
      if (brand && t.startsWith(brand)) {
        return t.slice(brand.length).trim()
      }
      return t
    },
    specialModelName() {
      if (!this.car || !this.car.specialEdition) return ''
      const brand = this.car.specialEdition.brand || ''
      const t = this.car.specialEdition.title || ''
      if (brand && t.startsWith(brand)) {
        return t.slice(brand.length).trim()
      }
      return t
    },
    images() {
      if (!this.car) return []
      const imgs = Array.isArray(this.car.images) ? this.car.images : []
      if (imgs.length > 0) return imgs
      return this.car.img ? [this.car.img] : []
    },
    brandInfo() {
      const name = this.brandName
      if (!name) return null
      return brandDetails[name] || null
    },
    brandIntroText() {
      if (!this.brandInfo) return ''
      const quote = this.brandInfo.quote ? String(this.brandInfo.quote).trim() : ''
      const introduction = this.brandInfo.introduction ? String(this.brandInfo.introduction).trim() : ''
      const description = this.brandInfo.description ? String(this.brandInfo.description).trim() : ''
      const history = this.brandInfo.history ? String(this.brandInfo.history).trim() : ''
      
      const summary = quote || introduction || description || ''
      
      if (summary && history) {
        return summary + ' ' + history
      }
      return summary || history || ''
    },
    modelsText() {
      const list = (this.brandInfo && Array.isArray(this.brandInfo.models)) ? this.brandInfo.models : []
      return list.join('、')
    }
  },
  methods: {
    energyTagClass(value) {
      const map = {
        '纯电': 'tag-e-ev',
        '增程': 'tag-e-erev',
        '混动': 'tag-e-hev',
        '轻混': 'tag-e-mhev',
        '燃油': 'tag-e-fuel',
        '纯电 / 混动': 'tag-e-ev'
      }
      return map[String(value || '').trim()] || ''
    },
    nextImage() {
      const len = this.images.length
      if (len <= 1) return
      this.slideDirection = 'next'
      this.currentImageIndex = (this.currentImageIndex + 1) % len
    },
    prevImage() {
      const len = this.images.length
      if (len <= 1) return
      this.slideDirection = 'prev'
      this.currentImageIndex = (this.currentImageIndex - 1 + len) % len
    },
    goToImage(idx) {
      if (idx >= 0 && idx < this.images.length) {
        this.slideDirection = idx > this.currentImageIndex ? 'next' : 'prev'
        this.currentImageIndex = idx
      }
    },
    openLightbox() {
      if (!this.images.length) return
      this.lightboxOpen = true
      document.addEventListener('keydown', this.onLightboxKeydown)
      if (document.body) document.body.style.overflow = 'hidden'
    },
    closeLightbox() {
      if (!this.lightboxOpen) return
      this.lightboxOpen = false
      document.removeEventListener('keydown', this.onLightboxKeydown)
      if (document.body) document.body.style.overflow = ''
    },
    onLightboxKeydown(e) {
      if (!this.lightboxOpen) return
      if (e.key === 'Escape') {
        this.closeLightbox()
      } else if (e.key === 'ArrowRight') {
        this.nextImage()
      } else if (e.key === 'ArrowLeft') {
        this.prevImage()
      }
    },
    loadCar(id) {
      const n = Number(id)
      this.car = cars.find(c => Number(c.id) === n) || null
      this.currentImageIndex = 0
    },
    toggleSpecs() {
      this.showSpecs = !this.showSpecs
    },
    goBasics(key) {
      const map = {
        size:        { id: 'body-size', anchor: '基本尺寸' },
        wheelbase:   { id: 'body-size', anchor: '基本尺寸' },
        weight:      { id: 'body-size', anchor: '质量参数' },
        engine:      { id: 'power-transmission', anchor: '发动机与电机参数' },
        range:       { id: 'energy-types', anchor: '纯电动车 (BEV - Battery Electric Vehicle)' },
        transmission:{ id: 'power-transmission', anchor: '变速箱类型' },
        chassis:     { id: 'chassis-suspension', anchor: '常见悬架形式' }
      }
      const t = map[key]
      if (!t) return
      this.$router.push({
        name: 'CarBasicsDetail',
        params: { id: t.id },
        query: { anchor: t.anchor }
      })
    }
  },
  created() {
    this.loadCar(this.$route.params.id)
    import('@/data/car/brandDetails.json').then(mod => { 
      const details = mod.default
      const map = {}
      for (const brand in details) {
        if (details[brand].brandLogo) {
          map[brand] = details[brand].brandLogo
        }
      }
      this.brandLogoMap = map
    })
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  },
  beforeDestroy() {
    this.closeLightbox()
  },
  watch: {
    '$route.params.id'(val) {
      this.closeLightbox()
      this.loadCar(val)
      if (typeof window !== 'undefined' && window.scrollTo) {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    }
  }
}
</script>

<style scoped>
.page-car-detail {
  padding: 56px 48px 40px;
  font-family: 'SourceHanSansSC', sans-serif;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 68fr) minmax(340px, 32fr);
  flex: 1;
  gap: 56px;
  align-items: start;
  animation: fadeInUp 0.8s ease both;
}

.left-section {
  position: relative;
  min-width: 0;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 12px;
  background: #101114;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.42);
}

.left-section::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.16) 0%, transparent 22%, transparent 72%, rgba(0, 0, 0, 0.30) 100%),
    radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.42) 100%);
  pointer-events: none;
  z-index: 1;
}

.gallery-image {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  filter: contrast(1.08) saturate(1.12) brightness(0.98);
  cursor: zoom-in;
}

/* 大图查看（Lightbox） */
.lightbox-mask {
  position: fixed;
  inset: 0;
  z-index: 3000;
  background: rgba(0, 0, 0, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
}
.lightbox-image {
  max-width: 92vw;
  max-height: 86vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
  cursor: default;
  user-select: none;
}
.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 0.25s ease;
}
.lightbox-fade-enter,
.lightbox-fade-leave-to {
  opacity: 0;
}
.lightbox-fade-leave-active {
  position: absolute;
}
.lightbox-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid var(--c-border-default);
  background: rgba(22, 27, 34, 0.72);
  color: var(--c-text-title);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
.lightbox-nav:hover {
  background: var(--c-primary-alpha-20);
  border-color: var(--c-primary-alpha-40);
  transform: translateY(-50%) scale(1.06);
}
.lightbox-nav.prev { left: 24px; }
.lightbox-nav.next { right: 24px; }
.lightbox-close {
  position: absolute;
  top: 20px;
  right: 24px;
  z-index: 2;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--c-border-default);
  background: rgba(22, 27, 34, 0.72);
  color: var(--c-text-emphasis);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}
.lightbox-close:hover {
  background: var(--c-primary-alpha-20);
  border-color: var(--c-primary-alpha-40);
  color: var(--c-text-title);
}
/* 大图层圆点指示器：复用小图的 .dot-indicators/.dot 样式，但保持常显可点并浮于最上层 */
.dot-indicators.lightbox-dots {
  bottom: 24px;
  opacity: 1;
  pointer-events: auto;
  z-index: 10;
}
@media (max-width: 768px) {
  .lightbox-nav { width: 38px; height: 38px; font-size: 22px; }
  .lightbox-nav.prev { left: 10px; }
  .lightbox-nav.next { right: 10px; }
  .lightbox-close { top: 12px; right: 12px; }
}

.gallery-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--c-border-default);
  background: rgba(22, 27, 34, 0.88);
  color: var(--c-text-title);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow: 0 6px 16px var(--c-shadow-medium);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.gallery-nav.prev { left: 10px; }
.gallery-nav.next { right: 10px; }

.left-section:hover .gallery-nav {
  opacity: 1;
  pointer-events: auto;
}

.gallery-nav:hover {
  background: var(--c-primary-alpha-20);
  border-color: transparent;
  color: var(--c-text-emphasis);
  transform: translateY(-50%) scale(1.04);
}

.gallery-nav:active {
  background: rgba(19, 19, 20, 0.92);
  border-color: var(--c-border-default);
  color: var(--c-text-title);
  transform: translateY(-50%) scale(0.98);
}

.dot-indicators {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 20px;
  display: flex;
  gap: 8px;
  z-index: 3;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.left-section:hover .dot-indicators {
  opacity: 1;
  pointer-events: auto;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid #000;
  box-sizing: border-box;
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot.active {
  width: 10px;
  border-radius: 50%;
  background: #fff;
  border-color: #000;
}

.slide-next-enter-active, .slide-next-leave-active {
  transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}

.slide-next-enter { transform: translateX(100%); }
.slide-next-enter-to { transform: translateX(0); }
.slide-next-leave { transform: translateX(0); }
.slide-next-leave-to { transform: translateX(-100%); }

.slide-prev-enter-active, .slide-prev-leave-active {
  transition: transform 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}

.slide-prev-enter { transform: translateX(-100%); }
.slide-prev-enter-to { transform: translateX(0); }
.slide-prev-leave { transform: translateX(0); }
.slide-prev-leave-to { transform: translateX(100%); }

.right-section {
  display: flex;
  flex-direction: column;
  gap: 36px;
  overflow: visible;
  padding-top: 0;
  box-sizing: border-box;
  min-width: 0;
}

.info-upper {
  display: flex;
  flex-direction: column;
  gap: 24px;
  overflow: visible;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 0;
}

.title-with-logo {
  display: flex;
  min-width: 0;
  overflow: visible;
  position: relative;
  flex: 1;
}

.section-header h2 {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  font-weight: 400;
  margin: 0;
  font-size: 13px;
  color: #8a8a93;
  white-space: normal;
  min-width: 0;
  position: relative;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.model-name {
  margin-left: 0;
  font-family: 'MotivaSans', sans-serif;
  font-size: 34px;
  line-height: 1.16;
  color: #f0f0f2;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.8px;
}

.brand-link {
  color: inherit;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  position: relative;
  min-width: 0;
  font-size: 14px;
}

.brand-link:hover {
  color: #f0f0f2;
}

.brand-logo-img,
.brand-name-text {
  transition: opacity 0.2s ease, color 0.2s ease;
}

.brand-hover-wrapper {
  display: inline-flex;
  align-items: center;
  position: relative;
  min-width: 0;
}

.brand-tooltip {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  z-index: 100;
  width: 260px;
  padding: 16px;
  background: var(--c-bg-l2);
  border: 1px solid var(--c-border-default);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  box-sizing: border-box;
  white-space: normal;
  cursor: default;
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-border-default);
}

.tooltip-logo {
  height: 1.2em;
  width: auto;
  max-width: 2.5em;
  object-fit: contain;
  border-radius: 2px;
  background: transparent;
  vertical-align: middle;
}

.tooltip-brand-name {
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  color: var(--c-text-emphasis);
  display: flex;
  align-items: center;
}

.tooltip-intro {
  font-size: 13px;
  line-height: 1.6;
  color: var(--c-text-body-alt);
  margin: 0 0 16px 0;
  display: -webkit-box;
  -webkit-line-clamp: 8;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tooltip-models {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px dashed var(--c-border-default);
}

.tooltip-models-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--c-text-muted);
}

.tooltip-models-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.model-tag {
  font-size: 11px;
  font-weight: 600;
  color: var(--c-primary);
  background: transparent;
  border: none;
  padding: 0;
  border-radius: 0;
  font-family: 'MotivaSans', sans-serif;
  transition: none;
  position: relative;
}

.model-tag:not(:last-child):not(.ellipsis-tag)::after {
  content: '·';
  position: absolute;
  right: -6px;
  color: var(--c-text-muted);
  opacity: 0.5;
}

.model-tag:hover {
  background: transparent;
  transform: none;
}

.ellipsis-tag {
  background: transparent;
  border-color: transparent;
  color: var(--c-text-muted);
  padding: 0;
}

.ellipsis-tag:hover {
  background: transparent;
  transform: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.back-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #8a8a93;
  padding: 7px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.back-btn:hover {
  border-color: rgba(255, 255, 255, 0.4);
  color: #f0f0f2;
}

.back-icon {
  width: 15px;
  height: 15px;
  opacity: 0.82;
}

.back-text {
  line-height: 1;
}

.special-action-block {
  margin-top: 2px;
}

.special-btn {
  position: relative;
  background: linear-gradient(135deg, #1a1a1a 0%, #2c2c2c 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #e0e0e0;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.5px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.special-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.08) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: skewX(-20deg);
  transition: all 0.5s ease;
}

.special-btn:hover {
  transform: scale(1.05);
  color: #ffffff;
  background: linear-gradient(135deg, #242424 0%, #363636 100%);
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.5), 0 0 12px rgba(255, 255, 255, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.special-btn:hover::before {
  left: 200%;
}

.special-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(0, 0, 0, 0.2);
  background: #1a1a1a;
}

.special-text {
  position: relative;
  z-index: 1;
  font-family: 'MotivaSans', sans-serif;
}

.brand-logo {
  height: 18px;
  width: auto;
  max-width: 42px;
  object-fit: contain;
  border-radius: 3px;
  background: transparent;
  vertical-align: middle;
}

.brand-logo-xiaomi {
  height: 18px;
}

.meta-block {
  display: flex;
  align-items: center;
}

.tag-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tag {
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #b0b0b8;
  background: transparent;
  font-weight: 400;
  transition: all 0.3s ease;
}

.tag-energy {
  color: #b0b0b8;
}

.intro-text {
  color: #ffffff;
  line-height: 1.85;
  font-size: 14px;
  margin: 0;
  text-align: left;
  font-weight: 400;
  letter-spacing: 0.1px;
  font-family: 'SourceHanSansSC', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.info-lower {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.specs-box {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  font-family: 'MotivaSans', sans-serif;
  overflow: visible;
  box-shadow: none;
}

.spec-grid {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: transparent;
}

.specs-hint {
  color: #666670;
  font-size: 11px;
  padding: 0;
  text-align: right;
  margin: 0 0 12px;
  background: transparent;
  border: none;
}

.spec-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  align-items: center;
  gap: 18px;
  background: transparent;
  padding: 10px 12px;
  transition: background 0.25s ease, box-shadow 0.25s ease;
  border-radius: 10px;
  cursor: pointer;
  outline: none;
}

.spec-divider {
  height: 1px;
  margin: 0 12px;
  background: #1f1f26;
  pointer-events: none;
}

.spec-row:hover,
.spec-row:focus-visible {
  background: rgba(0, 102, 255, 0.08);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14), inset 0 0 0 1px rgba(0, 102, 255, 0.36);
}

.spec-row:focus-visible {
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.14), inset 0 0 0 1px rgba(0, 102, 255, 0.36);
}

.row-label {
  background: transparent;
  color: #8a8a93;
  font-size: 13px;
  padding: 0;
  width: auto;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: color 0.2s ease;
  font-weight: 300;
  font-family: 'SourceHanSansSC', sans-serif;
}

/* 参数名称前的线性图标，随文字颜色一起变化 */
.row-icon {
  /* 画布与文字同高，每个图标的 viewBox 均按自身内容收紧，保证视觉尺寸统一 */
  width: 1em;
  height: 1em;
  flex: 0 0 1em;
  color: #8a8a93;
  opacity: 0.9;
  transition: color 0.2s ease;
}

.spec-row:hover .row-icon,
.spec-row:focus-visible .row-icon {
  color: #000;
}

.spec-row:hover .row-label,
.spec-row:focus-visible .row-label {
  color: #000;
}

.row-value {
  color: #f0f0f2;
  font-size: 13px;
  text-align: right;
  padding: 0;
  display: block;
  min-width: 0;
}

.not-found {
  color: var(--c-text-muted);
  text-align: center;
  margin-top: 40px;
}

.fab-specs {
  position: fixed;
  right: 20px;
  bottom: 20px;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 1px solid var(--c-border-default);
  background: var(--c-bg-l2);
  backdrop-filter: blur(24px) saturate(120%);
  -webkit-backdrop-filter: blur(24px) saturate(120%);
  color: var(--c-text-emphasis);
  font-weight: 700;
  box-shadow: 0 8px 32px var(--c-shadow-medium);
  z-index: 1000;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.fab-specs:active {
  background: var(--c-bg-l3);
  border-color: var(--c-border-hover);
  transform: scale(0.95);
}

.specs-overlay,
.specs-drawer {
  display: none;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1180px) {
  .page-car-detail {
    padding: 44px 32px 32px;
  }

  .detail-layout {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .right-section {
    display: contents;
    padding-top: 0;
    min-width: 0;
  }

  .info-upper {
    display: contents;
  }

  .section-header {
    order: 1;
  }

  .meta-block {
    order: 2;
  }

  .special-action-block {
    order: 3;
  }

  .left-section {
    order: 4;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 10;
  }

  .intro-text {
    order: 5;
  }

  .info-lower {
    order: 6;
  }
}

@media (max-width: 768px) {
  .page-car-detail {
    min-height: auto;
    height: auto;
    display: block;
    padding: 28px 18px 24px;
  }

  .detail-layout {
    display: flex;
    flex-direction: column;
    height: auto;
    gap: 20px;
  }

  .right-section {
    display: contents;
    gap: 0;
    padding: 0;
    min-width: 0;
  }

  .info-upper {
    display: contents;
  }

  .section-header {
    order: 1;
    gap: 14px;
  }

  .meta-block {
    order: 2;
    margin-top: -4px;
  }

  .special-action-block {
    order: 3;
    margin-top: -6px;
  }

  .left-section {
    order: 4;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 10;
    flex: none;
  }

  .intro-text {
    order: 5;
    margin-top: 0;
    font-size: 14px;
    line-height: 1.8;
  }

  .info-lower {
    order: 6;
  }

  .right-section {
    padding: 0;
    min-width: 0;
  }

  .section-header h2 {
    gap: 9px;
  }

  .model-name {
    font-size: 26px;
  }

  .brand-name-text {
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .gallery-nav {
    width: 32px;
    height: 32px;
    font-size: 18px;
  }

  .gallery-nav.prev {
    left: 10px;
  }

  .gallery-nav.next {
    right: 10px;
  }

  .dot-indicators {
    bottom: 14px;
    gap: 7px;
  }

  .spec-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
    padding: 9px 10px;
  }

  .row-label {
    font-size: 13px;
  }

  .row-value {
    font-size: 13px;
  }

  .back-btn {
    padding: 7px 12px;
  }
}

@media (max-width: 600px) {
  .info-lower {
    display: none;
  }

  .fab-specs {
    display: flex;
  }

  .specs-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: var(--c-shadow-heavy);
    z-index: 1000;
    backdrop-filter: blur(2px);
  }

  .specs-drawer {
    display: block;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    max-width: 100vw;
    margin: 0;
    max-height: 70vh;
    background: var(--c-bg-l2);
    backdrop-filter: blur(24px) saturate(120%);
    -webkit-backdrop-filter: blur(24px) saturate(120%);
    border-top: 1px solid var(--c-border-default);
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -4px 24px var(--c-shadow-medium);
    padding: 20px 20px calc(20px + env(safe-area-inset-bottom));
    box-sizing: border-box;
    z-index: 1001;
    overflow-y: auto;
    will-change: transform;
    transform-origin: bottom center;
    overscroll-behavior: contain;
  }

  .drawer-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
    color: var(--c-text-title);
    font-weight: bold;
  }

  .drawer-close {
    background: none;
    border: none;
    color: var(--c-text-muted);
    cursor: pointer;
  }

  .specs-box-mobile {
    color: var(--c-text-title);
  }

  .specs-box-mobile .specs-hint {
    margin: 0;
    padding: 0;
    text-align: left;
  }

  .specs-box-mobile .spec-grid {
    margin-top: 16px;
  }

  .section-header {
    width: 100%;
    justify-content: space-between;
    align-items: flex-start;
  }

  .title-with-logo {
    flex: 1;
    min-width: 0;
  }

  .actions {
    width: auto;
    margin-left: auto;
    flex-shrink: 0;
  }

  .back-btn {
    width: auto;
    justify-content: flex-start;
  }
}

/* Transitions */
.slide-up-enter-active, .slide-up-leave-active { transition: transform 0.3s ease; }
.slide-up-enter, .slide-up-leave-to { transform: translate3d(0, calc(100% + env(safe-area-inset-bottom)), 0); }
.slide-up-enter-to, .slide-up-leave { transform: translateY(0); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter, .fade-leave-to { opacity: 0; }

/* ============================================================
   GTA 6 视觉层（依据 docs/gta6-ui-design-guide.md v2.1）
   仅覆盖视觉表现：字体、色彩、形状、光影；不改动布局与交互逻辑。
   ============================================================ */
.page-car-detail {
  --gta-ui: #f4f1ea;
  --gta-ink: #14161c;
  --gta-dim: rgba(255, 255, 255, 0.62);
  --gta-dimmer: rgba(255, 255, 255, 0.38);
  --gta-hairline: rgba(255, 255, 255, 0.16);
  --gta-selected: rgba(255, 255, 255, 0.88);
  --gta-pink: #ff2e88;
  --gta-cyan: #4fe3ea;
  --gta-font-ui: "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --gta-font-num: "Barlow Condensed", "Oswald", "Noto Sans SC", system-ui, sans-serif;
  font-family: var(--gta-font-ui);
}

/* 主图：冲印照片质感（2px 黑边 + 深冷色底） */
.left-section {
  border: 2px solid #08090b;
  border-radius: 4px;
  background: #08090b;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.gallery-image {
  filter: contrast(1.06) saturate(1.06) brightness(0.97);
}
/* 图片翻页：极简圆形按钮，无边框，箭头放大 */
.gallery-nav-icon {
  width: 24px;
  height: 24px;
  display: block;
}
.gallery-nav {
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 50%;
  background: rgba(10, 11, 14, 0.38);
  color: rgba(255, 255, 255, 0.92);
  font-family: var(--gta-font-num);
  font-size: 30px;
  font-style: normal;
  font-weight: 400;
  line-height: 1;
  box-shadow: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.gallery-nav:hover {
  background: rgba(255, 255, 255, 0.92);
  color: var(--gta-ink);
}
.gallery-nav:active {
  background: rgba(255, 255, 255, 0.75);
  color: var(--gta-ink);
}
/* 图片进度条：位于图片下方，iOS 风格细轨道 + 圆形滑块 */
.media-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  height: 100%;
}
.media-col .left-section {
  flex: 1 1 auto;
  aspect-ratio: auto;
}
.gallery-slider-wrap {
  position: relative;
  display: block;
  padding: 0 2px;
}
.gallery-slider {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 20px;
  margin: 0;
  padding: 0;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}
/* 档位刻度：紧贴轨道下方，滑块到位时正好遮住圆点 */
.gallery-ticks {
  position: absolute;
  left: 9px;
  right: 9px;
  top: 15px;
  z-index: 0;
  height: 4px;
  margin: 0;
}
.gallery-tick {
  position: absolute;
  top: 0;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.28);
  transition: background 0.15s ease, transform 0.15s ease;
}
.gallery-tick.active {
  background: rgba(255, 255, 255, 0.90);
  transform: scale(1.2);
}
.gallery-slider::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.88) var(--gallery-progress), rgba(255, 255, 255, 0.24) var(--gallery-progress), rgba(255, 255, 255, 0.24) 100%);
}
.gallery-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  margin-top: -8px;
  border: none;
  border-radius: 50%;
  background: #f7f7f8;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
  transition: transform 0.15s ease;
}
.gallery-slider:hover::-webkit-slider-thumb {
  transform: scale(1.08);
}
.gallery-slider:active::-webkit-slider-thumb {
  transform: scale(1.16);
}
.gallery-slider::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
}
.gallery-slider::-moz-range-progress {
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
}
.gallery-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 50%;
  background: #f7f7f8;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
}
.gallery-slider:focus {
  outline: none;
}
.gallery-slider:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.35), 0 2px 6px rgba(0, 0, 0, 0.45);
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid #000;
  box-sizing: border-box;
}

.dot.active {
  width: 10px;
  border-radius: 50%;
  background: #fff;
  border-color: #000;
}

/* 大图查看 */
.lightbox-mask {
  background: rgba(5, 6, 8, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}
.lightbox-image {
  border-radius: 2px;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.7);
}
.lightbox-close {
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 3px;
  background: rgba(12, 13, 16, 0.82);
  color: var(--gta-ui);
  font-family: var(--gta-font-num);
}
.lightbox-close:hover {
  background: rgba(255, 255, 255, 0.90);
  border-color: transparent;
  color: var(--gta-ink);
}
/* 大图翻页：同样的极简圆形按钮 */
.lightbox-nav {
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 50%;
  background: rgba(10, 11, 14, 0.38);
  color: rgba(255, 255, 255, 0.92);
  font-family: var(--gta-font-num);
  font-size: 30px;
  font-style: normal;
  font-weight: 400;
  line-height: 1;
  box-shadow: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.lightbox-nav:hover {
  background: rgba(255, 255, 255, 0.92);
  border-color: transparent;
  color: var(--gta-ink);
  transform: translateY(-50%) scale(1.06);
}
.lightbox-nav:active {
  background: rgba(255, 255, 255, 0.75);
  border-color: transparent;
  color: var(--gta-ink);
  transform: translateY(-50%) scale(0.96);
}

/* 品牌行：小号大写感 + 弱化色 */
.section-header h2 {
  gap: 10px;
  color: var(--gta-dimmer);
  font-family: var(--gta-font-ui);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
}
.brand-link {
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--gta-dim);
}
.brand-link:hover {
  color: var(--gta-ui);
}

/* 车型名：900 字重 + 轻微斜切 + 右下硬阴影 */
.model-name {
  display: inline-block;
  padding-right: 6px;
  font-family: var(--gta-font-ui);
  font-size: 40px;
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.01em;
  color: var(--gta-ui);
  transform: skewX(-6deg);
  transform-origin: left center;
  text-shadow: 2px 3px 0 rgba(0, 0, 0, 0.55), 0 10px 26px rgba(0, 0, 0, 0.4);
}

/* 返回按钮：方形键帽 */
.back-btn {
  background: rgba(12, 13, 16, 0.72) !important;
  border: 1px solid var(--gta-hairline) !important;
  border-radius: 3px !important;
  color: var(--gta-dim) !important;
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  padding: 7px 12px;
}
.back-btn:hover {
  background: rgba(255, 255, 255, 0.12) !important;
  border-color: rgba(255, 255, 255, 0.34) !important;
  color: var(--gta-ui) !important;
}

/* 特别版入口：限量徽章质感 —— 青粉渐变描边 + 能量底线 + 悬停扫光 */
.special-btn {
  position: relative;
  isolation: isolate;
  padding: 6px 16px;
  border: 1px solid rgba(79, 227, 234, 0.55);
  border-radius: 2px;
  background:
    linear-gradient(120deg, rgba(79, 227, 234, 0.22) 0%, rgba(12, 14, 18, 0.92) 46%, rgba(255, 46, 136, 0.18) 100%);
  color: #ffffff;
  font-family: var(--gta-font-ui);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.1em;
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.5),
    inset 0 0 16px rgba(79, 227, 234, 0.12);
  overflow: hidden;
  transition: transform 0.22s ease, border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
}
/* 斜向扫光：平时停在左侧，悬停时扫过按钮 */
.special-btn::before {
  content: '';
  position: absolute;
  top: -20%;
  bottom: -20%;
  left: -70%;
  width: 45%;
  height: auto;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.24), transparent);
  transform: skewX(-18deg);
  transition: left 0.55s ease;
  pointer-events: none;
  z-index: 0;
}
/* 底部能量线：青 → 白 → 粉，常亮呼吸，强化“特殊”识别 */
.special-btn::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--gta-cyan) 0%, rgba(255, 255, 255, 0.7) 50%, var(--gta-pink) 100%);
  pointer-events: none;
  animation: specialLinePulse 2.8s ease-in-out infinite;
}
@keyframes specialLinePulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
.special-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(79, 227, 234, 0.95);
  background:
    linear-gradient(120deg, rgba(79, 227, 234, 0.34) 0%, rgba(17, 20, 26, 0.94) 48%, rgba(255, 46, 136, 0.28) 100%);
  color: #ffffff;
  box-shadow:
    0 10px 26px rgba(0, 0, 0, 0.55),
    0 0 18px rgba(79, 227, 234, 0.30),
    inset 0 0 18px rgba(79, 227, 234, 0.18);
}
.special-btn:hover::before {
  left: 130%;
}
.special-btn:active {
  transform: translateY(0);
  border-color: rgba(79, 227, 234, 0.85);
  background:
    linear-gradient(120deg, rgba(79, 227, 234, 0.26) 0%, rgba(12, 14, 18, 0.96) 48%, rgba(255, 46, 136, 0.22) 100%);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.5),
    inset 0 0 20px rgba(79, 227, 234, 0.22);
}
.special-text {
  position: relative;
  z-index: 1;
  font-family: var(--gta-font-ui);
  letter-spacing: 0.1em;
}

/* 标签：方角描边徽章 */
.tag {
  padding: 4px 10px;
  border: 1px solid var(--gta-hairline);
  border-radius: 3px;
  color: var(--c-text-title);
  font-family: var(--gta-font-ui);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.08em;
}
/* 颜色按具体取值区分，形状与 .tag 完全一致 */
/* 能源：颜色只作用于背景填充，文字统一浅色 */
.tag-e-fuel {
  background: rgba(204, 94, 94, 0.32);
}
.tag-e-hev {
  background: rgba(96, 141, 200, 0.32);
}
.tag-e-mhev {
  background: rgba(192, 199, 149, 0.28);
}
.tag-e-erev {
  background: rgba(180, 163, 214, 0.32);
}
.tag-e-ev {
  background: rgba(92, 191, 112, 0.32);
}
/* 车身形式与尺寸：各一种固定填充色 */
.tag-body {
  background: rgba(169, 182, 198, 0.26);
}
/* 轿车：浅色填充 + 深色字；SUV：反色 */
.tag-body-sedan {
  background: rgba(244, 241, 234, 0.88);
  border-color: rgba(244, 241, 234, 0.92);
  color: var(--gta-ink);
}
.tag-body-suv {
  background: rgba(16, 18, 22, 0.86);
  border-color: rgba(255, 255, 255, 0.22);
  color: var(--gta-ui);
}
.tag-size {
  background: rgba(201, 193, 148, 0.28);
}
/* 尺寸：小型 → 大型，中饱和度灰色由浅到深 */
.tag-size-s {
  background: rgba(203, 208, 216, 0.30);
}
.tag-size-c {
  background: rgba(177, 183, 193, 0.36);
}
.tag-size-m {
  background: rgba(150, 157, 169, 0.42);
}
.tag-size-ml {
  background: rgba(118, 125, 138, 0.48);
}
.tag-size-l {
  background: rgba(86, 93, 105, 0.56);
}

/* 介绍正文：中文不加斜、不加宽字距 */
.intro-text {
  color: rgba(244, 241, 234, 0.80);
  font-family: var(--gta-font-ui);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.75;
  letter-spacing: 0.01em;
}

/* 参数表：行悬停整行变白色选中条 + 深色文字 */
.specs-hint {
  color: var(--gta-dimmer);
  font-family: var(--gta-font-ui);
  font-size: 10px;
  letter-spacing: 0.12em;
}
.spec-row {
  border-radius: 3px;
  padding: 10px 12px;
  transition: background-color 0.14s ease-out, box-shadow 0.14s ease-out;
}
.spec-row:hover {
  background: var(--gta-selected);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}
.spec-row:hover .row-label {
  color: rgba(20, 22, 28, 0.62);
}
.spec-row:hover .row-value {
  color: var(--gta-ink);
}
.spec-row:focus-visible {
  background: transparent;
  box-shadow: inset 2px 0 0 var(--gta-pink), inset 0 0 0 1px rgba(255, 255, 255, 0.28);
}
.spec-divider {
  background: rgba(255, 255, 255, 0.10);
}
.row-label {
  color: var(--gta-dim);
  font-family: var(--gta-font-ui);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
}
.row-value {
  color: var(--gta-ui);
  font-family: var(--gta-font-num);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
}

/* 品牌悬浮卡：参考 GTA 信息卡 —— 近黑半透明方形面板 + 头像方块 + 大标题 */
.brand-tooltip {
  width: 300px;
  padding: 20px 22px 18px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 3px;
  background: rgba(16, 18, 22, 0.90);
  box-shadow:
    0 28px 64px rgba(0, 0, 0, 0.66),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px) saturate(110%);
  -webkit-backdrop-filter: blur(16px) saturate(110%);
}
.tooltip-header {
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 0;
  border-bottom: none;
}
.tooltip-logo {
  width: 40px;
  height: 40px;
  max-width: none;
  max-height: none;
  padding: 7px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.06);
  object-fit: contain;
  box-sizing: border-box;
}
.tooltip-brand-name {
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 22px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 0 rgba(0, 0, 0, 0.45);
}
.tooltip-intro {
  margin: 0 0 14px;
  color: rgba(244, 241, 234, 0.78);
  font-family: var(--gta-font-ui);
  font-size: 13px;
  line-height: 1.72;
  -webkit-line-clamp: 8;
}
.tooltip-models {
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.10);
}
.tooltip-models-label {
  color: rgba(255, 255, 255, 0.34);
  font-family: var(--gta-font-ui);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.tooltip-models-tags {
  gap: 6px;
}
.model-tag {
  padding: 2px 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 2px;
  color: var(--gta-dim);
  font-family: var(--gta-font-ui);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.02em;
  line-height: 1.5;
}
.model-tag:not(:last-child):not(.ellipsis-tag)::after {
  content: none;
}
.model-tag:hover {
  color: var(--gta-ui);
  border-color: rgba(255, 255, 255, 0.30);
}
.ellipsis-tag {
  border-color: transparent;
  color: var(--gta-dimmer);
}

/* 移动端参数入口：方形键帽，不用圆形 FAB */
.fab-specs {
  width: auto;
  min-width: 76px;
  height: 44px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 3px;
  background: rgba(12, 13, 16, 0.86);
  color: var(--gta-ui);
  font-family: var(--gta-font-ui);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(12px) saturate(120%);
  -webkit-backdrop-filter: blur(12px) saturate(120%);
}
.fab-specs:active {
  background: rgba(255, 255, 255, 0.90);
  border-color: transparent;
  color: var(--gta-ink);
  transform: scale(0.98);
}

.not-found {
  color: var(--gta-dim);
  font-family: var(--gta-font-ui);
}

@media (max-width: 768px) {
  .model-name {
    font-size: 28px;
  }
  .section-header h2 {
    font-size: 10px;
    letter-spacing: 0.14em;
  }
  .spec-row {
    padding: 9px 10px;
  }
  .row-value {
    font-size: 14px;
  }
}

@media (max-width: 600px) {
  .specs-overlay {
    background: rgba(4, 5, 7, 0.72);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }
  .specs-drawer {
    border-top: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 0;
    background: rgba(10, 12, 16, 0.96);
    backdrop-filter: blur(20px) saturate(120%);
    -webkit-backdrop-filter: blur(20px) saturate(120%);
    box-shadow: 0 -18px 48px rgba(0, 0, 0, 0.65);
    padding: 18px 18px calc(18px + env(safe-area-inset-bottom));
  }
  .drawer-header {
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--gta-hairline);
    color: var(--gta-ui);
    font-family: var(--gta-font-ui);
    font-size: 17px;
    font-weight: 900;
    letter-spacing: -0.01em;
  }
  .drawer-close {
    color: var(--gta-dim);
  }
  .specs-box-mobile .specs-hint {
    color: var(--gta-dimmer);
  }
}

/* 桌面端版式优化：左侧照片与右侧信息面板等高配对 */
@media (min-width: 1181px) {
  .detail-layout {
    grid-template-columns: minmax(0, 68fr) minmax(340px, 32fr);
    gap: 32px;
    align-items: stretch;
    align-content: start;
  }
  .left-section {
    border-radius: 6px;
    background: #0a0b0e;
    box-shadow:
      0 26px 60px rgba(0, 0, 0, 0.55),
      inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  }
  .right-section {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 20px;
    padding: 26px 26px 20px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 8px;
    background:
      radial-gradient(130% 90% at 12% 0%, rgba(255, 255, 255, 0.10) 0%, rgba(255, 255, 255, 0.02) 38%, rgba(255, 255, 255, 0) 64%),
      linear-gradient(180deg, rgba(40, 44, 53, 0.74) 0%, rgba(15, 17, 22, 0.88) 100%);
    box-shadow:
      0 24px 56px rgba(0, 0, 0, 0.42),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(10px) saturate(115%);
    -webkit-backdrop-filter: blur(10px) saturate(115%);
  }
  .info-upper {
    gap: 18px;
  }
  .meta-block {
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.09);
  }
  .info-lower {
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.09);
  }
  .specs-hint {
    margin-bottom: 8px;
  }
}

@media (max-width: 1180px) {
  .media-col {
    order: 4;
    width: 100%;
    height: auto;
  }
  .media-col .left-section {
    order: 0;
    flex: none;
    width: 100%;
    aspect-ratio: 16 / 10;
  }
  .gallery-slider-wrap {
    order: 1;
  }
}
</style>
