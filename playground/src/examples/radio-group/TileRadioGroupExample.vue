<script setup lang="ts">
import { ref } from 'vue'
import { TRadioGroup } from '@vitaliysimkin/t-components'

const one = ref('a')
const many = ref(['a', 'c'])
const options = [
  { value: 'a', mark: 'A', label: 'Pills above the table' },
  { value: 'b', mark: 'B', label: 'Fields behind a button' },
  { value: 'c', mark: 'C', label: 'Side panel' },
]
</script>

<template>
  <div style="display: grid; gap: 16px;">
    <TRadioGroup
      v-model="one"
      variant="tile"
      aria-label="One answer"
      :options="options"
    />
    <TRadioGroup
      v-model="many"
      variant="tile"
      multiple
      aria-label="Several answers"
      :options="options"
    />
  </div>
</template>
