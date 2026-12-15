<script setup lang="ts">
import { TTag } from '@vitaliysimkin/t-components'

const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
    <TTag
      v-for="tone in tones"
      :key="tone"
      :tone="tone"
      :label="tone"
    />
    <TTag
      v-for="tone in tones"
      :key="tone"
      :tone="tone"
      :label="tone"
      size="small"
      dot
    />
    <TTag
      tone="danger"
      size="small"
      dot
      pulse
      label="Live · 4"
    />
    <TTag
      tone="warning"
      outline="dashed"
      label="dashed"
    />
    <TTag
      size="mini"
      label="mini"
    />
    <TTag
      overlay
      size="small"
      label="12:40"
    />
  </div>
</template>
