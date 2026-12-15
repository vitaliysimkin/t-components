<script setup lang="ts">
import { computed, useAttrs, type StyleValue } from 'vue'

defineOptions({ inheritAttrs: false })

export type TTextareaSize = 'mini' | 'small' | 'default' | 'medium' | 'large' | 'fit'

const props = withDefaults(
  defineProps<{
    size?: TTextareaSize
    placeholder?: string
    modelValue?: string
    rows?: number
    disabled?: boolean
    readonly?: boolean
    error?: string | boolean
    /** No frame and no fill: the field fills a card */
    frameless?: boolean
  }>(),
  {
    size: 'default',
    rows: 3,
    disabled: false,
    readonly: false,
    error: false
  }
)

defineEmits<{
  'update:modelValue': [value: string]
}>()

const attrs = useAttrs()
const fieldAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs as Record<string, unknown>
  return rest
})

const hasError = computed(() => props.error !== false && props.error !== '' && props.error !== undefined)
const errorMessage = computed(() => (typeof props.error === 'string' ? props.error : ''))
</script>

<template>
  <div
    class="t-textarea-root"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
  >
    <div
      class="t-textarea-field"
      :class="[`size-${props.size}`, { 'is-frameless': frameless }]"
    >
      <textarea
        v-bind="fieldAttrs"
        class="t-textarea"
        :placeholder="placeholder"
        :value="modelValue"
        :rows="rows"
        :disabled="disabled"
        :readonly="readonly"
        :data-error="hasError ? '' : null"
        :aria-invalid="hasError || undefined"
        @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
    </div>
    <div
      v-if="errorMessage"
      class="t-textarea__error"
    >
      {{ errorMessage }}
    </div>
  </div>
</template>

<style scoped>
/* ========================================
   ROOT WRAPPER (textarea + error message)
   ======================================== */
.t-textarea-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: var(--t-space-1);
}

/* ========================================
   BASE STYLES
   Geometry, typography, spacing, transitions
   ======================================== */
.t-textarea {
  padding: var(--t-space-1) var(--t-space-3);
  min-height: var(--t-textarea-height);
  border-radius: var(--t-textarea-radius);
  border: 1px solid var(--t-color-border);
  font-size: var(--t-textarea-font-size);
  cursor: text;
  transition: all 0.15s ease;
  display: block;
  font-weight: var(--t-font-weight-regular);
  background-color: var(--t-color-surface);
  color: var(--t-color-text);
  box-sizing: border-box;
  resize: vertical;
  font-family: inherit;
  width: 100%;
}

.t-textarea:focus-visible {
  outline: none;
  border-color: var(--t-color-accent);
}

/* Focus ring is a pseudo-element: it settles in by transform + opacity only. */
.t-textarea-field {
  position: relative;
}

.t-textarea-field::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--t-textarea-radius);
  box-shadow: 0 0 0 3px var(--t-color-focus-ring);
  opacity: 0;
  pointer-events: none;
}

.t-textarea-field:has(.t-textarea:focus-visible)::after {
  opacity: 1;
  animation: t-ring-settle var(--t-duration-slow) var(--t-ease);
}

.t-textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.t-textarea[readonly] {
  cursor: default;
}

.t-textarea[data-error] {
  border-color: var(--t-color-danger);
}

.t-textarea[data-error]:focus-visible {
  border-color: var(--t-color-danger);
}

.t-textarea-field:has(.t-textarea[data-error]:focus-visible)::after {
  box-shadow: 0 0 0 3px var(--t-color-danger-plain-bg);
}

.t-textarea::placeholder {
  color: var(--t-color-text-muted);
}

/* ========================================
   ERROR MESSAGE
   ======================================== */
.t-textarea__error {
  color: var(--t-color-danger);
  font-size: var(--t-font-size-mini);
  line-height: 1.3;
}

/* ========================================
   SIZE VARIANTS
   Map size prop to CSS variables
   ======================================== */
.t-textarea-field.size-mini {
  --t-textarea-height: var(--t-control-h-mini);
  --t-textarea-font-size: var(--t-font-size-mini);
  --t-textarea-radius: var(--t-radius-mini);
}

.t-textarea-field.size-small {
  --t-textarea-height: var(--t-control-h-small);
  --t-textarea-font-size: var(--t-font-size-small);
  --t-textarea-radius: var(--t-radius-small);
}

.t-textarea-field.size-default {
  --t-textarea-height: var(--t-control-h-default);
  --t-textarea-font-size: var(--t-font-size-default);
  --t-textarea-radius: var(--t-radius-default);
}

.t-textarea-field.size-medium {
  --t-textarea-height: var(--t-control-h-medium);
  --t-textarea-font-size: var(--t-font-size-medium);
  --t-textarea-radius: var(--t-radius-medium);
}

.t-textarea-field.size-large {
  --t-textarea-height: var(--t-control-h-large);
  --t-textarea-font-size: var(--t-font-size-large);
  --t-textarea-radius: var(--t-radius-large);
}

/* ========================================
   FRAMELESS
   The focus ring is inside the field
   ======================================== */
.t-textarea-field.is-frameless {
  --t-textarea-radius: 0;
  --t-field-edge: transparent;
  --t-field-edge-hover: transparent;
}

.t-textarea-field.is-frameless .t-textarea:not(:disabled) {
  background-color: transparent;
}

.t-textarea-field.is-frameless .t-textarea:focus {
  border-color: transparent;
  outline-offset: -2px;
}

.t-textarea-field.is-frameless + .t-textarea__error {
  padding: 0 var(--t-space-3) var(--t-space-2);
}
</style>
