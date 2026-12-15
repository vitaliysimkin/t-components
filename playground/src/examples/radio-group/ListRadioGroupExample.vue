<script setup lang="ts">
import { ref } from 'vue'
import { TRadioGroup } from '@vitaliysimkin/t-components'

const way = ref('temp')
const options = [
  { value: 'temp', label: 'Temporary password', description: 'The current password stops working.' },
  { value: 'change', label: 'Change at the next sign-in', description: 'The current password works until then.' },
  { value: 'off', label: 'Not available', disabled: true },
]
</script>

<template>
  <TRadioGroup
    v-model="way"
    aria-label="How to reset"
    :options="options"
  />
</template>
