<script setup lang="ts">
import { formatValue, type TValueKind } from '@vitaliysimkin/t-components'

const rows: [TValueKind, number | null, number?][] = [
  ['number', 12500],
  ['money', 0.5],
  ['money', 0.00123],
  ['money', 12.3456, 4],
  ['money', null],
  ['bytes', 1610612736],
  ['duration', 3723],
  ['duration', 8.1, 1],
]
</script>

<template>
  <table class="demo">
    <tr
      v-for="([kind, value, digits], i) in rows"
      :key="i"
    >
      <td>{{ kind }}</td>
      <td>{{ value }}{{ digits ? `, digits: ${digits}` : '' }}</td>
      <td><b>{{ formatValue(value, kind, { locale: 'en', digits }) }}</b></td>
      <td><b>{{ formatValue(value, kind, { locale: 'uk', digits }) }}</b></td>
    </tr>
  </table>
</template>

<style scoped>
.demo td {
  padding: var(--t-space-1) var(--t-space-3) var(--t-space-1) 0;
}
</style>
