<script setup lang="ts">
import { ref } from 'vue'
import { TDateInput } from '@vitaliysimkin/t-components'

const date = ref<string | null>('2026-12-15')
const format = (d: Date) => d.toLocaleDateString('en-GB', { dateStyle: 'long' })
</script>

<template>
  <div class="example-cnt">
    <div class="example__row">
      <span class="example__label">TDateInput</span>
      <TDateInput
        v-model="date"
        :format="format"
      />
    </div>
  </div>
</template>

<style scoped>
.example-cnt {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 600px;
}

.example__row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.example__label {
  width: 9rem;
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
  flex-shrink: 0;
}
</style>
