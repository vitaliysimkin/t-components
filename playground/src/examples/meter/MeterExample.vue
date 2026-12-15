<script setup lang="ts">
import { TMeter } from '@vitaliysimkin/t-components'

const parts = [
  { value: 60, tone: 'accent' as const, label: 'Input' },
  { value: 14, tone: 'info' as const, label: 'Output' },
  { value: 20, tone: 'warning' as const, label: 'Cache' },
]
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TMeter
      :value="62"
      label="Share"
    />
    <TMeter
      :value="85"
      :max="100"
      tone="warning"
      label="Disk"
    />
    <TMeter
      :parts="parts"
      label="Tokens"
    />
  </div>
</template>
