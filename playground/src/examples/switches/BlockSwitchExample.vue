<script setup lang="ts">
import { ref } from 'vue'
import { TSwitch } from '@vitaliysimkin/t-components'

const on = ref(true)
</script>

<template>
  <TSwitch
    v-model="on"
    block
    label-position="left"
    label="Notifications"
  />
</template>
