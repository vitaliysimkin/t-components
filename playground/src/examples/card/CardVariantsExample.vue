<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TCard } from '@vitaliysimkin/t-components'

const small = ref(false)
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TCard
      v-for="variant in ['outline', 'island', 'plain'] as const"
      :key="variant"
      :variant="variant"
      :padding="small ? 'small' : 'default'"
    >
      <template #title>
        {{ variant }}
      </template>
      <template #actions>
        <TButton
          size="small"
          label="Padding"
          @click="small = !small"
        />
      </template>
      Content
    </TCard>
    <TCard padding="none">
      padding none
    </TCard>
  </div>
</template>
