<script setup lang="ts">
import { TSaveBar } from '@vitaliysimkin/t-components'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TSaveBar />
    <TSaveBar
      dirty
      :count="2"
    />
    <TSaveBar
      dirty
      busy
      status-text="Saving…"
    />
    <TSaveBar
      dirty
      error="No connection"
    />
  </div>
</template>
