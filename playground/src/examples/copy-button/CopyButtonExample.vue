<script setup lang="ts">
import { TCopyButton } from '@vitaliysimkin/t-components'

const later = () => new Promise<string>((resolve) => setTimeout(() => resolve('Made after the click'), 300))
</script>

<template>
  <div class="demo">
    <TCopyButton value="npm ci" />
    <TCopyButton
      value="npm ci"
      label="Copy command"
      size="small"
    />
    <TCopyButton
      :get-value="later"
      label="Copy report"
      size="small"
    />
    <TCopyButton
      label="Nothing to copy"
      size="small"
      disabled
    />
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-3);
}
</style>
