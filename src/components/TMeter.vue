<script setup lang="ts">
import { computed } from 'vue'
import type { TTone } from './types'

export interface TMeterPart {
  value: number
  tone?: TTone
  /** Any CSS colour; wins over `tone`. */
  color?: string
  label?: string
}

export interface TMeterProps {
  value?: number
  max?: number
  tone?: TTone
  /** Several parts in one bar instead of `value`. */
  parts?: TMeterPart[]
  /** Accessible name. */
  label?: string
}

const props = withDefaults(defineProps<TMeterProps>(), {
  value: 0,
  max: 100,
  tone: 'accent',
})

const bars = computed<TMeterPart[]>(() => props.parts ?? [{ value: props.value }])
const total = computed(() => Math.min(props.max, Math.max(0, bars.value.reduce((sum, p) => sum + p.value, 0))))
const name = computed(() => props.label || bars.value.map(p => p.label).filter(Boolean).join(', ') || undefined)
const width = (v: number) => `${props.max > 0 ? Math.min(100, Math.max(0, (v / props.max) * 100)) : 0}%`
</script>

<template>
  <div
    class="t-meter"
    role="meter"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="total"
    :aria-label="name"
  >
    <span
      v-for="(part, i) in bars"
      :key="i"
      class="t-meter__part"
      :class="`t-meter__part--${part.tone ?? tone}`"
      :style="{ width: width(part.value), background: part.color }"
      :title="part.label"
    />
  </div>
</template>

<style scoped>
.t-meter {
  display: flex;
  width: 100%;
  height: 6px;
  overflow: hidden;
  border-radius: var(--t-radius-pill);
  background: color-mix(in srgb, var(--t-color-text) 10%, transparent);
}

.t-meter__part {
  flex: none;
  transition: width var(--t-duration-slow) var(--t-ease);
}

.t-meter__part--neutral { background: var(--t-color-text-muted); }
.t-meter__part--accent { background: var(--t-color-accent); }
.t-meter__part--info { background: var(--t-color-tag-blue); }
.t-meter__part--success { background: var(--t-color-success); }
.t-meter__part--warning { background: var(--t-color-warning); }
.t-meter__part--danger { background: var(--t-color-danger); }
</style>
