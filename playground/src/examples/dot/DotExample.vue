<script setup lang="ts">
import { TDot } from '@vitaliysimkin/t-components'

const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
    <TDot
      v-for="tone in tones"
      :key="tone"
      :tone="tone"
      :label="tone"
    />
    <TDot
      tone="danger"
      pulse
    />
    <TDot
      tone="success"
      size="small"
    />
    <TDot tone="success" />
    <TDot
      tone="success"
      size="large"
    />
  </div>
</template>
