<script setup lang="ts">
import { TMetaStrip } from '@vitaliysimkin/t-components'
</script>

<template>
  <TMetaStrip
    :items="[
      { kind: 'tag', label: 'In progress', tone: 'blue' },
      { kind: 'mono', label: 'T-42' },
      { kind: 'text', label: 'Bug' },
      { kind: 'link', label: 'Parent ticket', to: '/' },
      { kind: 'time', value: '2026-11-30T10:00:00Z' }
    ]"
    :format-time="(v) => new Date(v).toLocaleDateString()"
  />
</template>
