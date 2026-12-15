<script setup lang="ts">
import { TSteps } from '@vitaliysimkin/t-components'

const steps = [
  { key: 'record', label: 'Recording', state: 'done' as const, time: '10:02' },
  { key: 'upload', label: 'Upload', state: 'failed' as const, note: 'No connection' },
  { key: 'text', label: 'Transcript', state: 'active' as const, note: '40%' },
  { key: 'translate', label: 'Translation', state: 'skipped' as const },
  { key: 'analysis', label: 'Analysis', state: 'pending' as const },
]
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TSteps
      v-for="variant in ['pills', 'list', 'dots'] as const"
      :key="variant"
      :steps="steps"
      :variant="variant"
    />
  </div>
</template>
