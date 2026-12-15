<script setup lang="ts">
import type { TTone } from './types'

export interface TDotProps {
  tone?: TTone
  /** Blinks; stands still with reduced motion. */
  pulse?: boolean
  size?: 'small' | 'default' | 'large'
  /** Accessible name; without it the dot is hidden from screen readers. */
  label?: string
}

withDefaults(defineProps<TDotProps>(), {
  tone: 'neutral',
  size: 'default',
})
</script>

<template>
  <span
    class="t-dot"
    :class="[`t-dot--${tone}`, `t-dot--${size}`, { 't-dot--pulse': pulse }]"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  />
</template>

<style scoped>
.t-dot {
  display: inline-block;
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--t-color-text-muted);
}

.t-dot--small { width: 5px; height: 5px; }
.t-dot--large { width: 10px; height: 10px; }

.t-dot--accent { background: var(--t-color-accent); }
.t-dot--info { background: var(--t-color-tag-blue); }
.t-dot--success { background: var(--t-color-success); }
.t-dot--warning { background: var(--t-color-warning); }
.t-dot--danger { background: var(--t-color-danger); }

/* Zero duration at reduced/off: no blinking. */
.t-dot--pulse {
  animation: t-dot-pulse calc(1.2s * var(--t-motion-scale) * var(--t-motion-move)) ease-in-out infinite;
}

@keyframes t-dot-pulse {
  50% { opacity: 0.3; }
}
</style>
