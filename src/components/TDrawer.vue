<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import TButton from './TButton.vue'
import TTooltip from './TTooltip.vue'
import { modalManager } from './modal/useModalManager'

export interface TDrawerProps {
  title: string
  subtitle?: string
  /** px as a number, or any CSS width; never wider than the screen */
  width?: number | string
  /** Name of the close button */
  closeLabel?: string
  /** Tooltip of the close button; `closeLabel` by default */
  closeHint?: string
}

/**
 * Centred window over the page. Escape closes it only without open modals and dropdowns; a click on the
 * backdrop only when the press started there. The focus stays inside and goes back on close.
 */
const props = withDefaults(defineProps<TDrawerProps>(), { width: 920, closeLabel: 'Close' })

const emit = defineEmits<{ close: [] }>()

defineSlots<{
  default?: () => unknown
  /** After the subtitle */
  subtitle?: () => unknown
  /** In the header, before the close button */
  head?: () => unknown
  footer?: () => unknown
}>()

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const cssWidth = computed(() => (typeof props.width === 'number' ? `${props.width}px` : props.width))
const panel = useTemplateRef<HTMLElement>('panel')

let opener: Element | null = null
// What Escape closes first, read in the capture phase: by the time the key bubbles up it may be closed already.
// `defaultPrevented` does not tell it: a TSelect prevents the default of Escape with a closed list too.
let above = false
const onKeyCapture = () => {
  above = modalManager.modalCount.value > 0 || document.querySelector('.t-dropdown-panel') !== null
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && !above) emit('close')
  if (e.key !== 'Tab' || !panel.value || modalManager.modalCount.value) return
  const els = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)]
  const first = els[0]
  const last = els[els.length - 1]
  if (!first || !last) return e.preventDefault()
  const active = document.activeElement
  if (e.shiftKey && (active === first || active === panel.value)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && (active === last || !panel.value.contains(active))) {
    e.preventDefault()
    first.focus()
  }
}

let pressedInside = false
const onMousedown = (e: MouseEvent) => {
  pressedInside = e.target !== e.currentTarget
}
const onClick = (e: MouseEvent) => {
  if (e.target === e.currentTarget && !pressedInside) emit('close')
  pressedInside = false
}

onMounted(() => {
  opener = document.activeElement
  panel.value?.focus()
  document.addEventListener('keydown', onKeyCapture, true)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeyCapture, true)
  document.removeEventListener('keydown', onKey)
  if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
})
</script>

<template>
  <div
    class="t-drawer-backdrop"
    @mousedown="onMousedown"
    @click="onClick"
  >
    <aside
      ref="panel"
      class="t-drawer"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      tabindex="-1"
      :style="{ '--t-drawer-width': cssWidth }"
    >
      <header class="t-drawer__head">
        <div class="t-drawer__titles">
          <h2 class="t-drawer__title">
            {{ title }}
          </h2>
          <div
            v-if="subtitle"
            class="t-drawer__subtitle"
          >
            {{ subtitle }}
          </div>
          <slot name="subtitle" />
        </div>
        <slot name="head" />
        <TTooltip
          :content="closeHint ?? closeLabel"
          placement="bottom"
        >
          <TButton
            type="button"
            icon="ticon:close"
            mode="ghost"
            size="small"
            :aria-label="closeLabel"
            @click="emit('close')"
          />
        </TTooltip>
      </header>
      <div class="t-drawer__body">
        <slot />
      </div>
      <footer
        v-if="$slots.footer"
        class="t-drawer__foot"
      >
        <slot name="footer" />
      </footer>
    </aside>
  </div>
</template>

<style scoped>
.t-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--t-space-5);
  background: var(--t-color-backdrop);
}

.t-drawer {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(var(--t-drawer-width), 100%);
  max-height: min(88vh, 900px);
  background: var(--t-color-surface);
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-medium);
  box-shadow: var(--t-shadow-3);
  outline: none;
}

.t-drawer__head {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-3);
  padding: var(--t-space-4) var(--t-space-5);
  border-bottom: 1px solid var(--t-color-border);
}

.t-drawer__titles {
  flex: 1 1 auto;
  min-width: 0;
}

.t-drawer__title {
  margin: 0;
  font-size: var(--t-font-size-h3);
}

.t-drawer__subtitle {
  overflow: hidden;
  font-family: var(--t-font-mono);
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.t-drawer__body {
  flex: 1 1 auto;
  overflow: auto;
  padding: var(--t-space-4) var(--t-space-5);
}

.t-drawer__foot {
  display: flex;
  justify-content: flex-end;
  gap: var(--t-space-2);
  padding: var(--t-space-3) var(--t-space-5);
  border-top: 1px solid var(--t-color-border);
}

@media (max-width: 480px) {
  .t-drawer-backdrop {
    padding: 0;
  }

  .t-drawer {
    width: 100%;
    height: 100%;
    max-height: none;
    border: 0;
    border-radius: 0;
  }
}
</style>
