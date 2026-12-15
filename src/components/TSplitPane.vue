<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export type TSplitPaneVariant = 'gutter' | 'flat' | 'line' | 'hidden'
export type TSplitPaneOrientation = 'vertical' | 'horizontal'
export type TSplitPaneUnit = 'px' | 'ratio'
export type TSplitPaneScroll = 'panes' | 'page'

export interface TSplitPaneProps {
  /** Розмір першої панелі (v-model) у `unit`: ширина лівої або, для `horizontal`, висота верхньої. Без v-model компонент тримає розмір сам. */
  modelValue?: number
  /** У чому рахуються `modelValue`, `defaultSize`, `max` і кроки: `px` або `ratio` — частка 0..1 контейнера. `min` і `minEnd` завжди в px. */
  unit?: TSplitPaneUnit
  /** `panes` — кожна панель має свою прокрутку, `page` — панелі прокручуються разом зі сторінкою, ручка лишається у вікні. */
  scroll?: TSplitPaneScroll
  /** Орієнтація роздільника (як `aria-orientation`): `vertical` — панелі ліворуч і праворуч, `horizontal` — згори й знизу. */
  orientation?: TSplitPaneOrientation
  /** Вигляд роздільника: `gutter` — жолобок 6px між панелями-картками, `flat` — щілина 5px, `line` — лінія 1px з ручкою, `hidden` — невидима зона 8px, лінію видно під курсором, у фокусі й під час перетягування. */
  variant?: TSplitPaneVariant
  /** Мінімальний розмір першої панелі, px; з `unit="ratio"` не більше 45% контейнера. */
  min?: number
  /** Максимальний розмір першої панелі. */
  max?: number
  /** Мінімальний розмір другої панелі, px — обмежує першу зверху з урахуванням розміру контейнера; з `unit="ratio"` не більше 45% контейнера. */
  minEnd?: number
  /** Початковий розмір і значення для скидання подвійним кліком чи Enter; стандартно 240px або 0.5. */
  defaultSize?: number
  /** Крок стрілок ←/→ (для `horizontal` — ↑/↓); стандартно 10px або 0.02. */
  step?: number
  /** Крок стрілок із Shift; стандартно 50px або 0.1. */
  largeStep?: number
  /** Доступна назва роздільника. */
  ariaLabel?: string
}

const props = withDefaults(defineProps<TSplitPaneProps>(), {
  modelValue: undefined,
  unit: 'px',
  scroll: 'panes',
  orientation: 'vertical',
  variant: 'line',
  min: 120,
  max: Number.POSITIVE_INFINITY,
  minEnd: 0,
  defaultSize: undefined,
  step: undefined,
  largeStep: undefined,
  ariaLabel: 'Resize panels',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  /** Перетягування завершено (зручно для збереження ширини). */
  (e: 'resize-end', value: number): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const handleRef = ref<HTMLElement | null>(null)
const ratio = computed(() => props.unit === 'ratio')
const initial = computed(() => props.defaultSize ?? (ratio.value ? 0.5 : 240))
const internal = ref(props.modelValue ?? initial.value)
const dragging = ref(false)
const horizontal = computed(() => props.orientation === 'horizontal')

watch(() => props.modelValue, (v) => {
  if (v !== undefined) internal.value = v
})

/** Внутрішній розмір контейнера й розмір роздільника, px; `inner` 0, доки немає розмітки. */
function innerSize(): { inner: number; handle: number } {
  const root = rootRef.value
  const total = (horizontal.value ? root?.clientHeight : root?.clientWidth) ?? 0
  if (!root || total <= 0) return { inner: 0, handle: 0 }
  const style = getComputedStyle(root)
  const padding = horizontal.value
    ? parseFloat(style.paddingTop || '0') + parseFloat(style.paddingBottom || '0')
    : parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0')
  const handle = (horizontal.value ? handleRef.value?.offsetHeight : handleRef.value?.offsetWidth) ?? 0
  return { inner: total - padding, handle }
}

/** Найменший і найбільший розмір першої панелі з урахуванням контейнера й `minEnd`. */
function bounds(): [number, number] {
  const { inner, handle } = innerSize()
  if (ratio.value) {
    const share = (px: number) => (inner > 0 ? Math.min(0.45, px / inner) : 0)
    const low = share(props.min)
    return [low, Math.max(low, Math.min(props.max, 1 - share(props.minEnd + handle)))]
  }
  const high = inner > 0 ? Math.min(props.max, inner - handle - props.minEnd) : props.max
  return [props.min, Math.max(props.min, high)]
}

function clamp(v: number): number {
  const [low, high] = bounds()
  const next = Math.min(Math.max(v, low), high)
  return ratio.value ? Math.round(next * 1000) / 1000 : Math.round(next)
}

function setSize(v: number) {
  const next = clamp(v)
  if (next === internal.value) return
  internal.value = next
  emit('update:modelValue', next)
}

let startPos = 0
let startSize = 0
/** Розмір контейнера на початку перетягування (для `ratio`). */
let startTotal = 1

function pointerPos(e: PointerEvent): number {
  return horizontal.value ? e.clientY : e.clientX
}

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return
  e.preventDefault()
  startPos = pointerPos(e)
  // Збережена частка може бути поза межами цього контейнера: рух починається з видимого місця.
  startSize = ratio.value ? clamp(internal.value) : internal.value
  startTotal = ratio.value ? innerSize().inner || 1 : 1
  dragging.value = true
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture?.(e.pointerId)
  el.focus({ preventScroll: true })
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  setSize(startSize + (pointerPos(e) - startPos) / startTotal)
}

function onPointerUp(e: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId)
  emit('resize-end', internal.value)
}

function onKeydown(e: KeyboardEvent) {
  const delta = e.shiftKey
    ? props.largeStep ?? (ratio.value ? 0.1 : 50)
    : props.step ?? (ratio.value ? 0.02 : 10)
  const size = ratio.value ? clamp(internal.value) : internal.value
  const [decKey, incKey] = horizontal.value ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
  let next: number | null = null
  switch (e.key) {
    case decKey: next = size - delta; break
    case incKey: next = size + delta; break
    case 'Home': next = bounds()[0]; break
    case 'End': next = bounds()[1]; break
    case 'Enter': next = initial.value; break
  }
  if (next === null) return
  e.preventDefault()
  setSize(next)
  emit('resize-end', internal.value)
}

function onDoubleClick() {
  setSize(initial.value)
  emit('resize-end', internal.value)
}

// Частку обмежує CSS, тож межі в px діють і тоді, коли змінюється ширина контейнера.
const startStyle = computed(() => (ratio.value
  ? {
      '--t-split-share': `${internal.value * 100}%`,
      '--t-split-min': `${props.min}px`,
      '--t-split-min-end': `${props.minEnd}px`,
    }
  : { [horizontal.value ? 'height' : 'width']: `${internal.value}px` }))
/** Для читача частка — у відсотках. */
const aria = computed(() => (ratio.value
  ? { now: Math.round(internal.value * 100), min: 0, max: Math.round(Math.min(props.max, 1) * 100) }
  : { now: internal.value, min: props.min, max: Number.isFinite(props.max) ? props.max : undefined }))
</script>

<template>
  <div
    ref="rootRef"
    class="t-split-pane"
    :class="[`variant-${props.variant}`, {
      'is-horizontal': horizontal,
      'is-dragging': dragging,
      'is-ratio': ratio,
      'is-page': props.scroll === 'page',
    }]"
  >
    <div
      class="t-split-pane__pane t-split-pane__start"
      :style="startStyle"
    >
      <slot name="start" />
    </div>
    <div
      ref="handleRef"
      class="t-split-pane__handle"
      role="separator"
      :aria-orientation="props.orientation"
      tabindex="0"
      :aria-label="props.ariaLabel"
      :aria-valuenow="aria.now"
      :aria-valuemin="aria.min"
      :aria-valuemax="aria.max"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @keydown="onKeydown"
      @dblclick="onDoubleClick"
    >
      <span
        class="t-split-pane__track"
        aria-hidden="true"
      >
        <span class="t-split-pane__grip" />
      </span>
    </div>
    <div class="t-split-pane__pane t-split-pane__end">
      <slot name="end" />
    </div>
  </div>
</template>

<style scoped>
.t-split-pane {
  --t-split-color: var(--t-color-border-strong);
  --t-split-hit: 10px;
  display: flex;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
}

.t-split-pane__pane {
  min-width: 0;
  min-height: 0;
  overflow: auto;
  box-sizing: border-box;
}

.t-split-pane__start {
  flex: none;
}

.t-split-pane__end {
  flex: 1 1 0;
}

/* ── unit="ratio": частка контейнера, але не вужче за min і minEnd (кожне не більше 45%) ── */
.t-split-pane.is-ratio > .t-split-pane__start {
  width: clamp(
    min(45%, var(--t-split-min)),
    var(--t-split-share),
    100% - min(45%, var(--t-split-min-end))
  );
}

.t-split-pane.is-ratio.is-horizontal > .t-split-pane__start {
  width: auto;
  height: clamp(
    min(45%, var(--t-split-min)),
    var(--t-split-share),
    100% - min(45%, var(--t-split-min-end))
  );
}

/* ── scroll="page": панелі без своєї прокрутки, лінія й ручка лишаються у видимій частині вікна ── */
.t-split-pane.is-page > .t-split-pane__pane {
  overflow: visible;
}

.t-split-pane.is-page:not(.is-horizontal) > .t-split-pane__handle > .t-split-pane__track {
  position: sticky;
  top: 0;
  display: block;
  height: min(100%, 100dvh);
}

/* Під час перетягування панелі (зокрема iframe) не перехоплюють мишу, текст не виділяється. */
.t-split-pane.is-dragging {
  cursor: col-resize;
  user-select: none;
}

.t-split-pane.is-dragging > .t-split-pane__pane {
  pointer-events: none;
}

.t-split-pane__handle {
  position: relative;
  flex: none;
  z-index: 1;
  cursor: col-resize;
  touch-action: none;
  outline: none;
  transition: background-color var(--t-duration) ease;
}

/* Невидима зона захоплення по центру роздільника — ширша за видиму частину. */
.t-split-pane__handle::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(50% - var(--t-split-hit) / 2);
  width: var(--t-split-hit);
}

.t-split-pane__handle:hover,
.t-split-pane__handle:focus-visible,
.t-split-pane.is-dragging > .t-split-pane__handle {
  --t-split-color: var(--t-color-accent);
}

.t-split-pane__track {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.t-split-pane__grip {
  position: absolute;
  pointer-events: none;
}

/* ── gutter: жолобок 6px між панелями-картками ─────────────────────────── */
/* Вкладений TSplitPane не має відступу й тла, а панель, яку він заповнює (прямо чи через одну обгортку), — рамки. */
.t-split-pane.variant-gutter:not(:where(.t-split-pane__pane *)) {
  padding: var(--t-space-1);
  background: var(--t-color-bg);
}

.t-split-pane.variant-gutter > .t-split-pane__pane:not(:where(:has(> .t-split-pane, > * > .t-split-pane))) {
  background: var(--t-color-surface);
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-small);
}

.t-split-pane.variant-gutter > .t-split-pane__handle {
  width: 6px;
  border-radius: var(--t-radius-mini);
}

.t-split-pane.variant-gutter > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-flat > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  --t-split-grip-h: 18px;
}

.t-split-pane.variant-gutter > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  background:
    linear-gradient(var(--t-split-color), var(--t-split-color)) 1px 50% / 1px var(--t-split-grip-h) no-repeat,
    linear-gradient(var(--t-split-color), var(--t-split-color)) 4px 50% / 1px var(--t-split-grip-h) no-repeat;
}

/* ── flat: щілина 5px між панелями без карток ──────────────────────────── */
.t-split-pane.variant-flat > .t-split-pane__handle {
  width: 5px;
  background: var(--t-color-bg);
}

.t-split-pane.variant-flat > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  background:
    linear-gradient(var(--t-split-color), var(--t-split-color)) 1px 50% / 1px var(--t-split-grip-h) no-repeat,
    linear-gradient(var(--t-split-color), var(--t-split-color)) 3px 50% / 1px var(--t-split-grip-h) no-repeat;
}

.t-split-pane.variant-gutter > .t-split-pane__handle:hover,
.t-split-pane.variant-gutter > .t-split-pane__handle:focus-visible,
.t-split-pane.variant-gutter.is-dragging > .t-split-pane__handle,
.t-split-pane.variant-flat > .t-split-pane__handle:hover,
.t-split-pane.variant-flat > .t-split-pane__handle:focus-visible,
.t-split-pane.variant-flat.is-dragging > .t-split-pane__handle {
  background: var(--t-color-accent-plain-bg);
}

.t-split-pane.variant-gutter > .t-split-pane__handle:hover > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-gutter > .t-split-pane__handle:focus-visible > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-gutter.is-dragging > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-flat > .t-split-pane__handle:hover > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-flat > .t-split-pane__handle:focus-visible > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-flat.is-dragging > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  --t-split-grip-h: 100%;
}

.t-split-pane.variant-gutter > .t-split-pane__handle:focus-visible,
.t-split-pane.variant-flat > .t-split-pane__handle:focus-visible {
  box-shadow: inset 0 0 0 2px var(--t-color-focus-ring);
}

/* ── line: лінія 1px з ручкою-крапками по центру ───────────────────────────
   Лінія 1px, ручка 9px з left:-4px — центр обох на одній осі до пікселя.
   Лінія переривається за 3px від ручки (37px / 2 + 3px) і крізь неї не проходить. */
.t-split-pane.variant-line > .t-split-pane__handle {
  --t-split-gap: calc(18.5px + 3px);
  --t-split-line-w: 1px;
  width: 1px;
}

.t-split-pane.variant-line > .t-split-pane__handle > .t-split-pane__track::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc((1px - var(--t-split-line-w)) / 2);
  width: var(--t-split-line-w);
  pointer-events: none;
  background: linear-gradient(
    var(--t-split-color) calc(50% - var(--t-split-gap)),
    transparent 0 calc(50% + var(--t-split-gap)),
    var(--t-split-color) 0
  );
}

.t-split-pane.variant-line > .t-split-pane__handle:hover,
.t-split-pane.variant-line > .t-split-pane__handle:focus-visible,
.t-split-pane.variant-line.is-dragging > .t-split-pane__handle {
  --t-split-line-w: 3px;
}

.t-split-pane.variant-line > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  z-index: 1;
  top: calc(50% - 18.5px);
  left: -4px;
  width: 9px;
  height: 37px;
  box-sizing: border-box;
  border: 1px solid var(--t-split-color);
  border-radius: 999px;
  background:
    radial-gradient(circle at 3.5px 3.5px, var(--t-split-color) 1.5px, transparent 1.6px) 0 0 / 7px 7px repeat-y,
    var(--t-color-surface);
}

.t-split-pane.variant-line > .t-split-pane__handle:focus-visible > .t-split-pane__track > .t-split-pane__grip {
  box-shadow: 0 0 0 3px var(--t-color-focus-ring);
}

/* ── hidden: невидима зона 8px, лінія 2px лише під курсором, у фокусі й під час перетягування ── */
.t-split-pane.variant-hidden > .t-split-pane__handle {
  width: 8px;
}

.t-split-pane.variant-hidden > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  inset: 0 3px;
  border-radius: 1px;
  background: var(--t-split-color);
  opacity: 0;
  transition: opacity var(--t-duration) ease;
}

.t-split-pane.variant-hidden > .t-split-pane__handle:hover > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-hidden > .t-split-pane__handle:focus-visible > .t-split-pane__track > .t-split-pane__grip,
.t-split-pane.variant-hidden.is-dragging > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  opacity: 1;
}

.t-split-pane.variant-hidden > .t-split-pane__handle:focus-visible > .t-split-pane__track > .t-split-pane__grip {
  box-shadow: 0 0 0 3px var(--t-color-focus-ring);
}

/* ── horizontal: панелі згори й знизу, роздільник горизонтальний ──────────
   Ті самі вигляди, повернуті на 90°: розміри й градієнти — по іншій осі. */
.t-split-pane.is-horizontal {
  flex-direction: column;
}

.t-split-pane.is-horizontal.is-dragging,
.t-split-pane.is-horizontal > .t-split-pane__handle {
  cursor: row-resize;
}

.t-split-pane.is-horizontal > .t-split-pane__handle::before {
  top: calc(50% - var(--t-split-hit) / 2);
  bottom: auto;
  left: 0;
  right: 0;
  width: auto;
  height: var(--t-split-hit);
}

.t-split-pane.is-horizontal.variant-gutter > .t-split-pane__handle {
  width: auto;
  height: 6px;
}

.t-split-pane.is-horizontal.variant-gutter > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  background:
    linear-gradient(var(--t-split-color), var(--t-split-color)) 50% 1px / var(--t-split-grip-h) 1px no-repeat,
    linear-gradient(var(--t-split-color), var(--t-split-color)) 50% 4px / var(--t-split-grip-h) 1px no-repeat;
}

.t-split-pane.is-horizontal.variant-flat > .t-split-pane__handle {
  width: auto;
  height: 5px;
}

.t-split-pane.is-horizontal.variant-flat > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  background:
    linear-gradient(var(--t-split-color), var(--t-split-color)) 50% 1px / var(--t-split-grip-h) 1px no-repeat,
    linear-gradient(var(--t-split-color), var(--t-split-color)) 50% 3px / var(--t-split-grip-h) 1px no-repeat;
}

.t-split-pane.is-horizontal.variant-line > .t-split-pane__handle {
  width: auto;
  height: 1px;
}

.t-split-pane.is-horizontal.variant-line > .t-split-pane__handle > .t-split-pane__track::after {
  top: calc((1px - var(--t-split-line-w)) / 2);
  bottom: auto;
  left: 0;
  right: 0;
  width: auto;
  height: var(--t-split-line-w);
  background: linear-gradient(
    to right,
    var(--t-split-color) calc(50% - var(--t-split-gap)),
    transparent 0 calc(50% + var(--t-split-gap)),
    var(--t-split-color) 0
  );
}

.t-split-pane.is-horizontal.variant-line > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  top: -4px;
  left: calc(50% - 18.5px);
  width: 37px;
  height: 9px;
  background:
    radial-gradient(circle at 3.5px 3.5px, var(--t-split-color) 1.5px, transparent 1.6px) 0 0 / 7px 7px repeat-x,
    var(--t-color-surface);
}

.t-split-pane.is-horizontal.variant-hidden > .t-split-pane__handle {
  width: auto;
  height: 8px;
}

.t-split-pane.is-horizontal.variant-hidden > .t-split-pane__handle > .t-split-pane__track > .t-split-pane__grip {
  inset: 3px 0;
}
</style>
