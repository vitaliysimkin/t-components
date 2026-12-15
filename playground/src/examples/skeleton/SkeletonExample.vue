<script setup lang="ts">
import { ref } from 'vue'
import { TButtonGroup, TSkeleton } from '@vitaliysimkin/t-components'

const shape = ref<'blocks' | 'grid' | 'list' | 'table' | 'form'>('list')
const options = ['blocks', 'grid', 'list', 'table', 'form'].map(value => ({ value, label: value }))
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TButtonGroup
      v-model="shape"
      :options="options"
    />
    <TSkeleton
      :shape="shape"
      label="Loading…"
    />
  </div>
</template>
