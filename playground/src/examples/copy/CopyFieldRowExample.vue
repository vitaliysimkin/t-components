<script setup lang="ts">
import { TButton, TCopyField } from '@vitaliysimkin/t-components'
</script>

<template>
  <div class="row">
    <TCopyField value="/var/lib/app/data" />
    <TButton
      size="small"
      label="Open"
    />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-2);
  width: 100%;
}
</style>
