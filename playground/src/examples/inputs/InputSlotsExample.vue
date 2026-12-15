<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TInput } from '@vitaliysimkin/t-components'

const query = ref('budget')
const at = ref(3)
</script>

<template>
  <TInput
    v-model="query"
    prefix-icon="system-uicons:search"
    icon-tone="accent"
    aria-label="Find"
  >
    <template #suffix>
      {{ at }} / 12
      <TButton
        size="mini"
        mode="text"
        icon="system-uicons:chevron-up"
        aria-label="Previous"
        @click="at = Math.max(1, at - 1)"
      />
      <TButton
        size="mini"
        mode="text"
        icon="system-uicons:chevron-down"
        aria-label="Next"
        @click="at = Math.min(12, at + 1)"
      />
    </template>
  </TInput>
</template>
