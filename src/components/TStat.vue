<script setup lang="ts">
export interface TStatProps {
  label: string
  value: string | number
  size?: 'small' | 'default'
}

withDefaults(defineProps<TStatProps>(), {
  size: 'default',
})
</script>

<template>
  <div
    class="t-stat"
    :class="`t-stat--${size}`"
  >
    <div
      v-if="$slots.trend"
      class="t-stat__trend"
    >
      <slot name="trend" />
    </div>
    <div class="t-stat__text">
      <b class="t-stat__value">{{ value }}</b>
      <span class="t-stat__label">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped>
.t-stat {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  min-width: 0;
}

.t-stat__trend {
  flex: none;
  color: var(--t-color-text-muted);
}

.t-stat__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.t-stat__value {
  font-size: var(--t-font-size-display);
  font-weight: var(--t-font-weight-semibold);
  font-variant-numeric: tabular-nums;
  line-height: var(--t-line-height-tight);
}

.t-stat__label {
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
}

.t-stat--small .t-stat__value { font-size: var(--t-font-size-default); }
.t-stat--small .t-stat__label { font-size: var(--t-font-size-mini); }
</style>
