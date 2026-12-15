<script setup lang="ts">
import { ref } from 'vue'
import { THighlight, TInput } from '@vitaliysimkin/t-components'

const query = ref('meeting notes')
</script>

<template>
  <div class="demo">
    <TInput
      v-model="query"
      placeholder="Search"
    />
    <THighlight
      text="Meeting with the design team: notes, decisions and the next meeting."
      :words="query.split(' ')"
    />
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-3);
  width: 100%;
}
</style>
