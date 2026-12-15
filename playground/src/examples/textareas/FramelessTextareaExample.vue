<script setup lang="ts">
import { ref } from 'vue'
import { TTextarea } from '@vitaliysimkin/t-components'

const text = ref('The field fills the card.')
</script>

<template>
  <div style="border: 1px solid var(--t-color-border); border-radius: 8px; overflow: hidden;">
    <TTextarea
      v-model="text"
      frameless
      aria-label="Note"
    />
  </div>
</template>
