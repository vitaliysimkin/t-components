<script setup lang="ts">
import { ref } from 'vue'
import { TPager } from '@vitaliysimkin/t-components'

const offset = ref(0)
</script>

<template>
  <TPager
    v-model:offset="offset"
    :limit="20"
    :total="57"
  />
</template>
