<script setup lang="ts">
import { TDescriptionList } from '@vitaliysimkin/t-components'

const items = [
  { label: 'Started', value: '15.12.2026 10:00', icon: 'ticon:clock' },
  { label: 'State', value: 'done', tone: 'success' as const },
  { label: 'Series', value: 'Weekly sync', to: '/' },
  { label: 'Note' },
]
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TDescriptionList :items="items" />
    <TDescriptionList
      :items="items"
      striped
    />
    <TDescriptionList
      :items="items"
      layout="ends"
      striped
      size="small"
    />
    <TDescriptionList>
      <dt>Own row</dt>
      <dd>from the slot</dd>
    </TDescriptionList>
  </div>
</template>
