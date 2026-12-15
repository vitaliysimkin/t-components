<script setup lang="ts">
import { ref } from 'vue'
import { TActionBar, TSwitch } from '@vitaliysimkin/t-components'

const compact = ref(false)
const last = ref('')
const items = [
  { id: 'save', label: 'Save', icon: 'ticon:check', primary: true, action: () => (last.value = 'Save') },
  { id: 'copy', label: 'Copy', icon: 'ticon:copy', primary: true, action: () => (last.value = 'Copy') },
  { id: 'export', label: 'Export', children: [
    { id: 'export-pdf', label: 'PDF', action: () => (last.value = 'Export · PDF') },
    { id: 'export-csv', label: 'CSV', action: () => (last.value = 'Export · CSV') },
  ] },
  { id: 'archive', label: 'Archive', disabled: true, action: () => (last.value = 'Archive') },
  { id: 'delete', label: 'Delete', danger: true, action: () => (last.value = 'Delete') },
]
</script>

<template>
  <TSwitch
    v-model="compact"
    label="compact"
  />
  <TActionBar
    :items="items"
    :compact="compact"
    more-label="More actions"
  >
    <span>Last: {{ last || '—' }}</span>
  </TActionBar>
</template>
