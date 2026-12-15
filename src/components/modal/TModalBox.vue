<template>
  <!-- Backdrop для блокуючих модалок -->
  <div 
    v-if="showBackdrop"
    class="modal-backdrop"
    @click="handleBackdropClick"
  />
  
  <div 
    ref="modalRef"
    class="modal-box"
    :class="{ 
      'is-dragging': isDragging,
      'is-resizable': mergedConfig.resizable,
      'is-active': isActive,
      'is-minimized': isMinimized,
      'is-blocking': showBackdrop,
      'is-draggable': mergedConfig.draggable && !isMinimized
    }"
    :style="combinedStyle"
    :modal-box-id="mergedConfig.id"
    tabindex="-1"
    @mousedown.capture="handleActivate"
    @touchstart.capture="handleActivate"
  >
    <header 
      ref="headerRef" 
      class="modal-box-header"
    >
      <div class="header-title">
        <Icon
          v-if="icon"
          :icon="icon"
          class="header-icon"
        />
        <slot name="title">
          {{ label || 'Modal' }}
        </slot>
        <!-- `touchend.stop`: the dragger cancels it in the header, and then a tap gives no click -->
        <div
          v-if="$slots['title-extra']"
          v-show="!isMinimized"
          class="header-extra"
          ignore-drag="true"
          @touchend.stop
        >
          <slot name="title-extra" />
        </div>
      </div>
      
      <div
        class="header-actions"
        @touchend.stop
      >
        <div
          v-if="$slots['header-actions']"
          v-show="!isMinimized"
          class="header-actions"
          ignore-drag="true"
        >
          <slot name="header-actions" />
        </div>
        <TButton
          v-if="mergedConfig.minimizable !== false && !isMinimized"
          variant="neutral"
          mode="text"
          size="mini"
          icon="system-uicons:scale-contract"
          class="header-btn minimize-btn"
          :aria-label="minimizeLabel"
          ignore-drag="true"
          @click="handleToggleMinimize"
        />
        
        <TButton
          v-if="mergedConfig.minimizable !== false && isMinimized"
          variant="neutral"
          mode="text"
          size="mini"
          icon="system-uicons:scale-extend"
          class="header-btn maximize-btn"
          :aria-label="restoreLabel"
          ignore-drag="true"
          @click="handleToggleMinimize"
        />
        
        <TButton
          v-if="mergedConfig.closable !== false"
          variant="danger"
          mode="text"
          size="mini"
          icon="ticon:close"
          class="header-btn close-btn"
          :aria-label="closeLabel"
          ignore-drag="true"
          @click="handleClose"
        />
      </div>
    </header>
    <div
      ref="contentRef"
      class="modal-box-content"
    >
      <component 
        :is="contentComponent" 
        v-if="contentComponent"
        v-bind="componentProps"
      />
      <slot v-else>
        <!-- Default content slot -->
      </slot>
    </div>
    <div class="modal-box-overlay" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick, type PropType, type Component, type CSSProperties } from 'vue'
import { DEFAULT_MODAL_BOX_CONFIG, type ModalBoxConfig, type Size } from './types'
import { calculateModalPosition } from './position-utils'
import { useDragger } from './useDragger'
import { useResizer } from './useResizer'
import TButton from '../TButton.vue'
import Icon from '../TIcon.vue'

const props = defineProps({
  config: {
    type: Object as () => ModalBoxConfig,
    default: () => (DEFAULT_MODAL_BOX_CONFIG)
  },
  isActive: {
    type: Boolean,
    default: false
  },
  isMinimized: {
    type: Boolean,
    default: false
  },
  label: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  contentComponent: {
    type: [Object, Function] as PropType<Component>,
    default: null
  },
  componentProps: {
    type: Object,
    default: () => ({})
  },
  /** Names of the window buttons */
  closeLabel: {
    type: String,
    default: 'Close'
  },
  minimizeLabel: {
    type: String,
    default: 'Minimize'
  },
  restoreLabel: {
    type: String,
    default: 'Restore'
  }
})


const mergedConfig = computed<ModalBoxConfig>(() => ({
  ...DEFAULT_MODAL_BOX_CONFIG,
  ...props.config
}))

const emit = defineEmits<{
  activate: [id: string]
  'toggle-minimize': [id: string]
  close: [id: string]
}>()

// Computed для показу backdrop
const showBackdrop = computed(() => {
  return mergedConfig.value.blocking && props.isActive && !props.isMinimized
})

// Обробка кліку по backdrop
const handleBackdropClick = () => {
  if (mergedConfig.value.blocking && mergedConfig.value.blockingDismissible) {
    handleClose()
  }
}

const modalRef = ref<HTMLElement>()
const headerRef = ref<HTMLElement>()
const contentRef = ref<HTMLElement>()

// Фокус: перше поле вмісту, інакше перша кнопка, інакше вікно; при закритті — назад
const opener = document.activeElement as HTMLElement | null
onMounted(() => nextTick(() => {
  const c = contentRef.value
  const el = c?.querySelector<HTMLElement>('input:not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly]), select:not([disabled])')
    ?? c?.querySelector<HTMLElement>('button:not([disabled])')
  ;(el ?? modalRef.value)?.focus()
}))
onBeforeUnmount(() => opener?.focus())

// Активація модалки
const handleActivate = () => {
  if (mergedConfig.value.id && !props.isActive) {
    emit('activate', mergedConfig.value.id)
  }
}

// Мінімізація модалки
const handleToggleMinimize = () => {
  if (mergedConfig.value.id) {
    emit('toggle-minimize', mergedConfig.value.id)
  }
}

// Закриття модалки
const handleClose = () => {
  if (mergedConfig.value.id) {
    emit('close', mergedConfig.value.id)
  }
}

// Draggable функціональність (вимкнена для мінімізованих)
const { dragStyle, setPosition, isDragging } = useDragger(
  headerRef,
  modalRef,
  { 
    enabled: mergedConfig.value.draggable && !props.isMinimized,
    onDragStart: handleActivate
  }
)

// Resizable функціональність (вимкнена для мінімізованих)
const { resizeStyle, setSize, setMinSize, setMaxSize } = useResizer(
  modalRef,
  { enabled: mergedConfig.value.resizable && !props.isMinimized }
)

const resolvedSize = computed<Size>(() => {
  const size = mergedConfig.value.size
  return { width: size?.width ?? 400, height: size?.height ?? 300 }
})

// Встановлюємо початкову позицію та розмір після монтування
onMounted(() => {
  if (modalRef.value) {
    const { minSize, maxSize } = mergedConfig.value

    // Встановлюємо розміри
    setSize(resolvedSize.value)
    if (minSize) setMinSize(minSize)
    if (maxSize) setMaxSize(maxSize)

    calculateAndSetPosition();
      // Повторне встановлення позиції після невеликої затримки для коректного рендерингу
    // setTimeout(calculateAndSetPosition, 20)
  }
})

// The box keeps its preset position while its content changes size (a lazy content, a grown form), until the user
// drags or resizes it.
let moved = false
watch(isDragging, (d) => { if (d) moved = true })
let contentObserver: ResizeObserver | null = null
const css = (v: number | string) => (typeof v === 'number' ? `${v}px` : v)
onMounted(() => {
  if (!modalRef.value || typeof ResizeObserver === 'undefined') return
  contentObserver = new ResizeObserver(() => {
    const el = modalRef.value
    if (!el || moved || props.isMinimized || typeof mergedConfig.value.position !== 'string') return
    const { width, height } = resolvedSize.value
    if (el.style.width !== css(width) || el.style.height !== css(height)) return
    calculateAndSetPosition()
  })
  contentObserver.observe(modalRef.value)
})
onBeforeUnmount(() => contentObserver?.disconnect())

// A new position or size in the config moves / resizes an open box.
watch(
  () => [mergedConfig.value.position, mergedConfig.value.size] as const,
  ([position, size], [oldPosition, oldSize]) => {
    if (!modalRef.value || props.isMinimized) return
    if (JSON.stringify(size) !== JSON.stringify(oldSize)) setSize(resolvedSize.value)
    if (JSON.stringify(size) !== JSON.stringify(oldSize) || JSON.stringify(position) !== JSON.stringify(oldPosition)) {
      void nextTick(calculateAndSetPosition)
    }
  }
)

function calculateAndSetPosition() {
  if (modalRef.value) {
    const { position } = mergedConfig.value
    const { width, height } = resolvedSize.value

    const containerWidth = modalRef.value.offsetWidth || (typeof width === 'number' ? width : 400)
    const containerHeight = modalRef.value.offsetHeight || (typeof height === 'number' ? height : 300)

    const calculatedPosition = calculateModalPosition(
      position,
      containerWidth,
      containerHeight,
      window.innerWidth,
      window.innerHeight
    )

    setPosition(calculatedPosition)

    // Open zoom origin in viewport px (the box's layout origin is 0,0 and `scale` applies
    // after the inline translate): the opener's center, else the panel's own center.
    const r = opener && opener !== document.body && opener.isConnected ? opener.getBoundingClientRect() : null
    origin.value = r && (r.width || r.height)
      ? `${r.left + r.width / 2}px ${r.top + r.height / 2}px`
      : `${calculatedPosition.x + containerWidth / 2}px ${calculatedPosition.y + containerHeight / 2}px`
  }
}

const origin = ref('')

// Комбіновані стилі для позиціонування та розміру
const combinedStyle = computed<CSSProperties>(() => {
  const styles: CSSProperties = {
    transformOrigin: origin.value,
    // Мінімізовані модалки не мають absolute positioning
    ...(!props.isMinimized && dragStyle.value),
    ...(!props.isMinimized && resizeStyle.value)
  }
  return styles
})
</script>

<style scoped>
/* Backdrop для блокуючих модалок */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: var(--t-color-backdrop);
  /* No backdrop-filter: a full-viewport blur is re-rendered on every frame while the
     panel zooms / the backdrop fades, which drops frames on weak GPUs. */
  z-index: 3990;
  pointer-events: auto;
  animation: t-modal-fade var(--t-duration) var(--t-ease);
}

.modal-box {
    z-index: 3000;
    pointer-events: auto;
    background-color: var(--t-color-surface);
    border: 1px solid var(--t-color-border);
    box-shadow: var(--t-shadow-3);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    border-radius: var(--t-radius-default) var(--t-radius-default) 0 0;
    top: 0;
    left: 0;
    position: fixed;
    bottom: 0;
    right: 0;
    outline: none;
    /* Open: zoom from the opener (transform-origin set in script) + fade. The `scale`
       property composes with the inline translate3d. Reduced: fade only; off: instant. */
    animation:
      t-modal-zoom var(--t-duration-slow) var(--t-ease),
      t-modal-fade var(--t-duration) var(--t-ease);
}

@keyframes t-modal-zoom {
  from { scale: 0.2; }
}

@keyframes t-modal-fade {
  from { opacity: 0; }
}

/* Активна модалка має вищий z-index */
.modal-box.is-active {
  z-index: 4000;
}

/* Блокуюча модалка має найвищий z-index */
.modal-box.is-blocking {
  z-index: 4010;
}

/* Мінімізована модалка */
.modal-box.is-minimized {
    width: 250px !important;
    height: calc(var(--t-control-h-medium) + var(--t-space-1)) !important;
    min-width: 50px;
    min-height: calc(var(--t-control-h-medium) + var(--t-space-1)) !important;
    resize: none;
    transform: none !important;
    position: unset;
    margin-top: var(--t-space-2);
    background: color-mix(in srgb, var(--t-color-surface) 84%, transparent);
    backdrop-filter: blur(5px);
    border-radius: var(--t-radius-default);
    border: 1px solid color-mix(in srgb, var(--t-color-surface) 20%, transparent);
    resize: none !important;
    overflow: auto;
}

.modal-box.is-minimized .modal-box-content {
  display: none; /* Ховаємо контент у мінімізованому стані */
}

.modal-box.is-minimized .modal-box-header {
  cursor: pointer; /* Клікабельний заголовок для максимізації */
  padding: var(--t-space-2);
  user-select: none;
  border: none;
}

.modal-box.is-minimized .modal-box-overlay {
  display: none; /* Ховаємо overlay у мінімізованому стані */
}

.modal-box-header {
  padding: var(--t-space-2) var(--t-space-3);
  /* background-color: var(--t-color-surface-2); */
  /* border-bottom: 1px solid var(--t-color-border); */
  font-weight: 500;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: var(--t-control-h-medium);
}

/* Cursor grab тільки для draggable модалок */
.modal-box.is-draggable .modal-box-header {
  cursor: grab;
}

.header-title {
  flex: 1;
  font-size: var(--t-font-size-default);
  font-weight: 500;
  color: var(--t-color-text);
  user-select: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}

.header-icon {
  flex-shrink: 0;
    --size: 24px;
    width: var(--size);
    height: var(--size);
}

.header-actions {
  display: flex;
  gap: var(--t-space-1);
  align-items: center;
}

.header-extra {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-2);
  min-width: 0;
  font-weight: 400;
  cursor: default;
}

.header-btn {
  --t-btn-height: var(--t-control-h-small);
  --t-btn-radius: var(--t-radius-mini);
  --t-btn-font-size: var(--t-font-size-mini);
  padding: 0 var(--t-space-1) !important;
}

.modal-box.is-dragging .modal-box-header {
  cursor: grabbing;
}

.modal-box.is-dragging {
  user-select: none;
}

.modal-box.is-resizable {
  resize: both;
  overflow: auto;
}

/* Modal box content */
.modal-box-content {
  flex: 1;
  overflow: auto;
}

/* Modal box overlay - hidden by default */
.modal-box-overlay {
  display: none;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: move;
  z-index: 1;
  pointer-events: auto;
  background: transparent;
}
</style>
