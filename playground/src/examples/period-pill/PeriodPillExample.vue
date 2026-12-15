<script setup lang="ts">
import { ref } from 'vue'
import { TPeriodPill, type TPeriodValue } from '@vitaliysimkin/t-components'

const presets = [
  { value: 'today', label: 'Today', days: 1 },
  { value: '7d', label: '7 days', days: 7 },
  { value: '30d', label: '30 days', days: 30 },
  { value: 'all', label: 'All time' },
]
const recent = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '24h', label: 'Last 24 hours' },
]
const timed = ref<TPeriodValue>({ from: '2026-12-01T09:30', to: '2026-12-12T18:00' })
const usual = ref<TPeriodValue>({ preset: 'all' })
const own = ref<TPeriodValue>({ from: '2026-12-01', to: '2026-12-12' })
const short = (d: Date) => d.toLocaleDateString('en', { day: 'numeric', month: 'short' })
</script>

<template>
  <div class="row">
    <TPeriodPill
      v-model="usual"
      :presets="presets"
      default="all"
      icon="ticon:calendar"
    />
    <TPeriodPill
      v-model="own"
      :presets="presets"
      default="7d"
      label="Created"
      :format-date="short"
    />
    <TPeriodPill
      v-model="timed"
      :presets="recent"
      default="24h"
      label="Traces"
      time
    />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--t-space-2);
}
</style>
