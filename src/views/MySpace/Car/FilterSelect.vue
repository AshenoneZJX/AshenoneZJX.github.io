<template>
  <div
    ref="root"
    class="filter-select"
    :class="{ 'is-open': open, 'is-block': block }"
  >
    <button
      ref="trigger"
      type="button"
      class="select"
      :class="{ 'has-value': hasValue }"
      :aria-expanded="open ? 'true' : 'false'"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown="onKeydown"
    >
      <span class="select-label">{{ displayLabel }}</span>
    </button>

    <transition name="fs-pop">
      <div
        v-if="open"
        ref="menu"
        class="fs-menu"
        :class="{ 'fs-menu--inline': inline }"
        role="listbox"
      >
        <button
          type="button"
          class="fs-option fs-option--all"
          role="option"
          :aria-selected="!hasValue ? 'true' : 'false'"
          @click="choose(null)"
        >{{ placeholder }}</button>
        <button
          v-for="(opt, idx) in options"
          :key="opt"
          type="button"
          class="fs-option"
          :class="{ active: opt === value, 'is-cursor': idx + 1 === activeIndex }"
          role="option"
          :aria-selected="opt === value ? 'true' : 'false'"
          @click="choose(opt)"
        >{{ opt }}</button>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  name: 'FilterSelect',
  props: {
    value: { type: String, default: null },
    options: { type: Array, default: () => [] },
    placeholder: { type: String, default: '' },
    // 占满父容器宽度（移动端筛选抽屉）
    block: { type: Boolean, default: false },
    // 列表在文档流内展开，避免被滚动容器裁切
    inline: { type: Boolean, default: false }
  },
  data () {
    return {
      open: false,
      activeIndex: 0
    }
  },
  computed: {
    hasValue () {
      return this.value !== null && this.value !== undefined && this.value !== ''
    },
    displayLabel () {
      return this.hasValue ? this.value : this.placeholder
    },
    optionList () {
      return [null, ...this.options]
    }
  },
  watch: {
    value () {
      this.open = false
    }
  },
  mounted () {
    document.addEventListener('mousedown', this.onDocumentDown)
  },
  beforeDestroy () {
    document.removeEventListener('mousedown', this.onDocumentDown)
  },
  methods: {
    toggle () {
      if (this.open) {
        this.close()
      } else {
        this.openMenu()
      }
    },
    openMenu () {
      this.open = true
      const idx = this.optionList.indexOf(this.value)
      this.activeIndex = idx > -1 ? idx : 0
      this.$nextTick(this.scrollActiveIntoView)
    },
    close () {
      this.open = false
    },
    choose (val) {
      this.$emit('input', val)
      this.open = false
      this.$nextTick(() => {
        if (this.$refs.trigger) this.$refs.trigger.focus()
      })
    },
    onDocumentDown (e) {
      if (!this.open || !this.$refs.root) return
      if (!this.$refs.root.contains(e.target)) this.open = false
    },
    onKeydown (e) {
      if (e.key === 'Escape') {
        if (this.open) {
          e.preventDefault()
          this.close()
        }
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        if (!this.open) {
          this.openMenu()
          return
        }
        const step = e.key === 'ArrowDown' ? 1 : -1
        const max = this.optionList.length - 1
        this.activeIndex = Math.min(Math.max(this.activeIndex + step, 0), max)
        this.$nextTick(this.scrollActiveIntoView)
        return
      }
      if ((e.key === 'Enter' || e.key === ' ') && this.open) {
        e.preventDefault()
        const val = this.optionList[this.activeIndex]
        this.choose(val === undefined ? null : val)
      }
    },
    scrollActiveIntoView () {
      const menu = this.$refs.menu
      if (!menu) return
      const el = menu.querySelectorAll('.fs-option')[this.activeIndex]
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' })
    }
  }
}
</script>

<style scoped>
.filter-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}
.filter-select.is-block {
  display: flex;
  width: 100%;
}

/* 触发器：与页面筛选条一致的深色半透明键帽；有值时切换为白色选中条 */
.select {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  height: 30px;
  min-width: 96px;
  max-width: 168px;
  padding: 0 26px 0 10px;
  border: 1px solid var(--gta-hairline, rgba(255, 255, 255, 0.16));
  border-radius: 3px;
  background-color: rgba(255, 255, 255, 0.05);
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23f4f1ea' d='M6.7 9.7a1 1 0 0 1 1.4-1.4l3.9 3.9 3.9-3.9a1 1 0 1 1 1.4 1.4l-4.6 4.6a1 1 0 0 1-1.4 0Z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 12px;
  color: var(--gta-dim, rgba(255, 255, 255, 0.62));
  font-family: var(--gta-font-ui, inherit);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease-out, border-color 0.15s ease-out, color 0.15s ease-out;
}
.filter-select.is-block .select {
  width: 100%;
  max-width: none;
}
.select-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.select:hover {
  background-color: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.30);
  color: var(--gta-ui, #f4f1ea);
}
.select:focus,
.select:focus-visible {
  outline: none;
  background-color: rgba(255, 255, 255, 0.10);
  border-color: var(--gta-pink, var(--c-primary));
  box-shadow: 0 0 0 1px rgba(255, 46, 136, 0.30);
  color: var(--gta-ui, #f4f1ea);
}
.select.has-value {
  background-color: var(--gta-selected, rgba(255, 255, 255, 0.88));
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%2314161c' d='M6.7 9.7a1 1 0 0 1 1.4-1.4l3.9 3.9 3.9-3.9a1 1 0 1 1 1.4 1.4l-4.6 4.6a1 1 0 0 1-1.4 0Z'/%3E%3C/svg%3E");
  border-color: transparent;
  color: var(--gta-ink, #14161c);
  font-weight: 700;
}
.filter-select.is-open .select {
  background-color: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.30);
  color: var(--gta-ui, #f4f1ea);
}
.filter-select.is-open .select.has-value {
  background-color: #ffffff;
  border-color: var(--gta-pink, var(--c-primary));
  box-shadow: 0 0 0 1px rgba(255, 46, 136, 0.30);
  color: var(--gta-ink, #14161c);
}

/* 下拉面板：深色玻璃 + 发丝描边 + 自定义滚动条 */
.fs-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 60;
  box-sizing: border-box;
  width: max-content;
  min-width: 100%;
  max-width: 240px;
  max-height: 224px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
  border: 1px solid var(--gta-hairline, rgba(255, 255, 255, 0.16));
  border-radius: 4px;
  background:
    radial-gradient(120% 90% at 10% 0%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 42%, transparent 66%),
    rgba(12, 14, 18, 0.94);
  box-shadow:
    0 22px 48px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px) saturate(115%);
  -webkit-backdrop-filter: blur(12px) saturate(115%);
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.28) rgba(255, 255, 255, 0.06);
}
/* 列表内展开：交给父级滚动容器，避免 absolute 被裁切 */
.fs-menu--inline {
  position: static;
  width: 100%;
  max-width: none;
  margin-top: 6px;
  z-index: auto;
}

/* WebKit 自定义滚动条：6px 轨道 + 半透明滑块，无上下箭头 */
.fs-menu::-webkit-scrollbar {
  width: 6px;
}
.fs-menu::-webkit-scrollbar-track {
  margin: 2px 0;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 3px;
}
.fs-menu::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.26);
}
.fs-menu::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.44);
}
.fs-menu::-webkit-scrollbar-button {
  display: none;
  width: 0;
  height: 0;
}
.fs-menu::-webkit-scrollbar-corner {
  background: transparent;
}

/* 选项行：默认白 72%，悬停浅色，当前项为白色选中条 */
.fs-option {
  display: block;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  font-family: var(--gta-font-ui, inherit);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.02em;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: background-color 0.12s ease-out, color 0.12s ease-out;
}
.fs-option--all {
  margin-bottom: 4px;
  padding-bottom: 8px;
  border-radius: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
  color: var(--gta-dimmer, rgba(255, 255, 255, 0.38));
}
.fs-option:hover,
.fs-option.is-cursor:not(.active) {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
.fs-option.active {
  background: var(--gta-selected, rgba(255, 255, 255, 0.88));
  color: var(--gta-ink, #14161c);
  font-weight: 700;
}

/* 展开动效：淡入 + 6px 位移 */
.fs-pop-enter-active,
.fs-pop-leave-active {
  transition: opacity 0.14s ease-out, transform 0.14s ease-out;
}
.fs-pop-enter,
.fs-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .fs-pop-enter-active,
  .fs-pop-leave-active,
  .select,
  .fs-option {
    transition: none;
  }
}
</style>
