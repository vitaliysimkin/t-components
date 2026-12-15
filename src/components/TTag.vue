<template>
  <span 
    class="t-tag" 
    :class="[
      `t-tag--${tone ? TONE_CLASS[tone] : variant}`,
      `t-tag--${size}`,
      {
        't-tag--removable': removable,
        't-tag--pop': pop,
        't-tag--dashed': outline === 'dashed',
        't-tag--overlay': overlay,
      }
    ]"
    @animationend.self="pop = false"
  >
    <TDot
      v-if="dot || pulse"
      class="t-tag__dot"
      :class="{ 't-tag__dot--inherit': !tone }"
      :tone="tone"
      :pulse="pulse"
    />
    <slot>{{ label }}</slot>
    <button 
      v-if="removable" 
      class="t-tag__remove"
      type="button"
      :aria-label="removeLabel"
      @click="$emit('remove')"
    >
      ×
    </button>
  </span>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import TDot from './TDot.vue'
import type { TTone } from './types'

export interface TTagProps {
  label?: string
  variant?: 'gray' | 'blue' | 'red' | 'green' | 'teal' | 'yellow' | 'orange'
  /** Colour by meaning; wins over `variant`. */
  tone?: TTone
  size?: 'mini' | 'small' | 'medium' | 'large'
  /** `dashed`: a dashed edge without a fill. */
  outline?: 'dashed'
  /** A dot of the tone before the text. */
  dot?: boolean
  /** The dot blinks ("live"). */
  pulse?: boolean
  /** For text over a picture or a video. */
  overlay?: boolean
  removable?: boolean
  /** `aria-label` of the remove button. */
  removeLabel?: string
}

export interface TTagEmits {
  (e: 'remove'): void
}

const props = withDefaults(defineProps<TTagProps>(), {
  variant: 'gray',
  size: 'medium',
  removable: false,
  removeLabel: 'Remove tag'
})

const TONE_CLASS: Record<TTone, string> = {
  neutral: 'gray',
  accent: 'accent',
  info: 'blue',
  success: 'green',
  warning: 'yellow',
  danger: 'red'
}

defineEmits<TTagEmits>()

// Status change (variant, tone) briefly pops the tag; animationend re-arms it.
const pop = ref(false)
watch(() => [props.variant, props.tone], () => { pop.value = true })
</script>

<style scoped>
.t-tag {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-1);
  border-radius: var(--t-radius-pill);
  font-weight: var(--t-font-weight-medium);
  white-space: nowrap;
  transition: background-color var(--t-duration) ease, color var(--t-duration) ease;
  cursor: default;
}

/* Pop on variant change. Zero duration at reduced/off: no pop. */
.t-tag--pop {
  animation: t-tag-pop var(--t-duration-slow) var(--t-ease-spring);
}

@keyframes t-tag-pop {
  40% { transform: scale(calc(1 + 0.12 * var(--t-motion-move))); }
}

/* Sizes */
.t-tag--mini {
  padding: 0 var(--t-space-1);
  font-size: var(--t-font-size-micro);
  line-height: 1.4;
}

.t-tag--small {
  padding: 2px 6px;
  font-size: 11px;
  line-height: 1.3;
}

.t-tag--medium {
  padding: 4px 8px;
  font-size: 12px;
  line-height: 1.4;
}

.t-tag--large {
  padding: 6px 10px;
  font-size: 13px;
  line-height: 1.4;
}

/* Color variants */
.t-tag--gray {
  color: var(--t-color-tag-gray);
  background: var(--t-color-tag-gray-bg);
}

.t-tag--blue {
  color: var(--t-color-tag-blue);
  background: var(--t-color-tag-blue-bg);
}

.t-tag--red {
  color: var(--t-color-tag-red);
  background: var(--t-color-tag-red-bg);
}

.t-tag--green {
  color: var(--t-color-tag-green);
  background: var(--t-color-tag-green-bg);
}

.t-tag--teal {
  color: var(--t-color-tag-teal);
  background: var(--t-color-tag-teal-bg);
}

.t-tag--yellow {
  color: var(--t-color-tag-yellow);
  background: var(--t-color-tag-yellow-bg);
}

.t-tag--orange {
  color: var(--t-color-tag-orange);
  background: var(--t-color-tag-orange-bg);
}

.t-tag--accent {
  color: var(--t-color-accent);
  background: var(--t-color-accent-plain-bg);
}

.t-tag--dashed {
  outline: 1px dashed currentColor;
  outline-offset: -1px;
  background: transparent;
}

/* Over a picture the colours do not follow the theme. */
.t-tag--overlay {
  color: #fff;
  background: rgb(0 0 0 / 0.62);
}

.t-tag__dot--inherit {
  background: currentColor;
}

/* Remove button */
.t-tag__remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: currentColor;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  opacity: 0.6;
  transition: all 0.2s ease;
  margin-left: 2px;
}

.t-tag__remove:hover {
  opacity: 1;
  background: color-mix(in srgb, currentColor 15%, transparent);
}

.t-tag__remove:active {
  background: color-mix(in srgb, currentColor 25%, transparent);
}

.t-tag--removable {
  padding-right: 4px;
}

.t-tag--small.t-tag--removable {
  padding-right: 2px;
}

.t-tag--small .t-tag__remove {
  width: 14px;
  height: 14px;
  font-size: 12px;
  margin-left: 1px;
}

.t-tag--large .t-tag__remove {
  width: 18px;
  height: 18px;
  font-size: 16px;
  margin-left: 3px;
}
</style>