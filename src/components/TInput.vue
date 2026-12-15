<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from './TIcon.vue'
import type { TElementSize, TTone } from './types'

const props = withDefaults(
  defineProps<{
    size?: TElementSize
    modelValue?: string | number
    prefixIcon?: string
    suffixIcon?: string
    /** Colour of the prefix and suffix icons */
    iconTone?: TTone
    clearable?: boolean
    disabled?: boolean
    readonly?: boolean
    error?: string | boolean
  }>(),
  {
    size: 'default',
    clearable: false,
    disabled: false,
    readonly: false,
    error: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'clear': []
}>()

defineSlots<{
  /** Text or buttons inside the frame, before the value */
  prefix?: () => unknown
  /** Text or buttons inside the frame, at its end */
  suffix?: () => unknown
}>()

const inputRef = ref<HTMLInputElement | null>(null)

const hasError = computed(() => props.error !== false && props.error !== '' && props.error !== undefined)
const iconStyle = computed(() => (props.iconTone && props.iconTone !== 'neutral' ? { color: `var(--t-color-${props.iconTone})` } : undefined))
const errorMessage = computed(() => (typeof props.error === 'string' ? props.error : ''))

// The input is only as tall as its line, so a press on the wrapper's free space focuses it.
const focusFromWrapper = (event: MouseEvent) => {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  inputRef.value?.focus()
}

const handleClear = () => {
  emit('update:modelValue', '')
  emit('clear')
}

</script>

<template>
  <div class="t-input-root">
    <div
      class="t-input-wrapper"
      :class="`size-${props.size}`"
      :data-error="hasError ? '' : null"
      :data-disabled="disabled ? '' : null"
      :data-readonly="readonly ? '' : null"
      @mousedown="focusFromWrapper"
    >
      <Icon
        v-if="prefixIcon"
        :icon="prefixIcon"
        class="t-input-icon t-input-icon--prefix"
        :style="iconStyle"
        @mousedown.prevent="inputRef?.focus()"
      />
      <span
        v-if="$slots.prefix"
        class="t-input__slot t-input__slot--prefix"
      >
        <slot name="prefix" />
      </span>
      <input
        ref="inputRef"
        class="t-input"
        :class="{
          'has-prefix': prefixIcon,
          'has-suffix': suffixIcon || (clearable && modelValue)
        }"
        :value="modelValue"
        :disabled="disabled"
        :readonly="readonly"
        :aria-invalid="hasError || undefined"
        v-bind="$attrs"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      >
      <Icon
        v-if="clearable && modelValue && !disabled"
        icon="system-uicons:close"
        class="t-input-icon t-input-icon--clear"
        @click="handleClear"
      />
      <Icon
        v-if="suffixIcon"
        :icon="suffixIcon"
        class="t-input-icon t-input-icon--suffix"
        :style="iconStyle"
        @mousedown.prevent="inputRef?.focus()"
      />
      <span
        v-if="$slots.suffix"
        class="t-input__slot t-input__slot--suffix"
      >
        <slot name="suffix" />
      </span>
    </div>
    <div
      v-if="errorMessage"
      class="t-input__error"
    >
      {{ errorMessage }}
    </div>
  </div>
</template>

<style scoped>
/* ========================================
   ROOT (wrapper + error message)
   ======================================== */
.t-input-root {
  display: inline-flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  gap: var(--t-space-1);
}

/* ========================================
   WRAPPER STYLES
   Container for input and icons
   ======================================== */
.t-input-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: var(--t-input-height);
  cursor: text;
  border-radius: var(--t-input-radius);
  border: 1px solid var(--t-color-border);
  background-color: var(--t-color-surface);
  transition: all 0.15s ease;
  box-sizing: border-box;
  gap: var(--t-space-2);
  padding: 0 var(--t-space-3);
  flex-direction: row;
}

.t-input-wrapper:focus-within {
  border-color: var(--t-color-accent);
}

/* Focus ring is a pseudo-element; it appears without animation. */
.t-input-wrapper::before,
.t-input-wrapper::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  opacity: 0;
  pointer-events: none;
}

.t-input-wrapper::after {
  box-shadow: 0 0 0 3px var(--t-color-focus-ring);
}

.t-input-wrapper:focus-within::after {
  opacity: 1;
}

.t-input-wrapper:has(.t-input:disabled),
.t-input-wrapper[data-disabled] {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.t-input-wrapper[data-error] {
  border-color: var(--t-color-danger);
}

.t-input-wrapper[data-error]:focus-within {
  border-color: var(--t-color-danger);
}

.t-input-wrapper[data-error]:focus-within::after {
  box-shadow: 0 0 0 3px var(--t-color-danger-plain-bg);
}

/* Error appears: a danger ring spreads out once and fades. */
.t-input-wrapper[data-error]::before {
  box-shadow: 0 0 0 3px var(--t-color-danger);
  animation: t-ring-pulse calc(2 * var(--t-duration-slow)) ease-out;
}

/* ========================================
   INPUT STYLES
   ======================================== */
.t-input {
  flex: 1;
  width: 100%;
  min-width: 0;
  padding: 0;
  /* Auto height (not 100%): a stretched input centres its text at a fractional offset
     under browser zoom (e.g. 110%) and clips the descenders, such as "_". */
  height: auto;
  border: none;
  background: transparent;
  font-size: var(--t-input-font-size);
  font-weight: var(--t-font-weight-regular);
  color: var(--t-color-text);
  outline: none;
  box-sizing: border-box;
}

.t-input::placeholder {
  color: var(--t-color-text-muted);
}

/* ========================================
   ICON STYLES
   ======================================== */
.t-input-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  color: var(--t-color-text-muted);
  font-size: var(--t-input-font-size);
  line-height: 1;
  flex-shrink: 0;
  font-size: 1.3em;
}


.t-input-icon--clear {
  cursor: pointer;
  transition: color 0.15s ease;
  font-size: 1.3em;
  animation: t-input-clear-in var(--t-duration) var(--t-ease);
}

/* Clear button slides in from the right by 6px (fade only when motion is reduced). */
@keyframes t-input-clear-in {
  from { opacity: 0; transform: translateX(calc(6px * var(--t-motion-move))); }
}

/* Suffix icon fades in. */
.t-input-icon--suffix {
  animation: t-input-clear-in var(--t-duration) var(--t-ease);
}

.t-input-icon--clear:hover {
  color: var(--t-color-text);
}

/* Text and buttons inside the frame */
.t-input__slot {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-1);
  font-size: var(--t-input-font-size);
  color: var(--t-color-text-muted);
  white-space: nowrap;
}

/* A button stands closer to the frame than text. */
.t-input__slot--prefix:has(> .t-button:first-child) {
  margin-left: calc(-1 * var(--t-space-2));
}

.t-input__slot--suffix:has(> .t-button:last-child) {
  margin-right: calc(-1 * var(--t-space-2));
}

/* ========================================
   ERROR MESSAGE
   ======================================== */
.t-input__error {
  color: var(--t-color-danger);
  font-size: var(--t-font-size-mini);
  line-height: 1.3;
}

/* ========================================
   SIZE VARIANTS
   Map size prop to CSS variables
   ======================================== */
.t-input-wrapper.size-mini {
  --t-input-height: var(--t-control-h-mini);
  --t-input-font-size: var(--t-font-size-mini);
  --t-input-radius: var(--t-radius-mini);
}

.t-input-wrapper.size-small {
  --t-input-height: var(--t-control-h-small);
  --t-input-font-size: var(--t-font-size-small);
  --t-input-radius: var(--t-radius-small);
}

.t-input-wrapper.size-default {
  --t-input-height: var(--t-control-h-default);
  --t-input-font-size: var(--t-font-size-default);
  --t-input-radius: var(--t-radius-default);
}

.t-input-wrapper.size-medium {
  --t-input-height: var(--t-control-h-medium);
  --t-input-font-size: var(--t-font-size-medium);
  --t-input-radius: var(--t-radius-medium);
}

.t-input-wrapper.size-large {
  --t-input-height: var(--t-control-h-large);
  --t-input-font-size: var(--t-font-size-large);
  --t-input-radius: var(--t-radius-large);
}
</style>
