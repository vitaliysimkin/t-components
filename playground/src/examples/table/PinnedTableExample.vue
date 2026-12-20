<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TTable } from '@vitaliysimkin/t-components'
import type { TTableColumn, TTablePinned } from '@vitaliysimkin/t-components'

interface Release {
  name: string
  platform: string
  version: string
  updated: string
  folder: string
}

// `name` and `actions` are always pinned; the user pins and unpins the others with the pin in the header.
const columns: TTableColumn<Release>[] = [
  { key: 'name', label: 'Name', pin: 'left', pinnable: false },
  { key: 'platform', label: 'Platform', pin: 'left' },
  { key: 'version', label: 'Version' },
  { key: 'updated', label: 'Updated' },
  { key: 'folder', label: 'Folder' },
  { key: 'actions', label: '', width: '110px', align: 'right', pin: 'right', pinnable: false, resizable: false },
]

const rows: Release[] = [
  { name: 'studio-8.3.0', platform: 'Linux · .NET 8.0', version: '8.3.0.3070', updated: '2026-12-09', folder: '/data/releases/studio-8.3.0' },
  { name: 'sales-8.2.1', platform: 'Linux · .NET 8.0', version: '8.2.1.1234', updated: '2026-12-02', folder: '/data/releases/sales-8.2.1' },
  { name: 'studio-8.1.5', platform: 'Windows', version: '8.1.5.2176', updated: '2026-11-21', folder: '/data/releases/studio-8.1.5' },
]

const widths = ref<Record<string, number>>({ name: 140, platform: 170, version: 150, updated: 150, folder: 300 })
const pinned = ref<TTablePinned>()
</script>

<template>
  <TTable
    v-model:widths="widths"
    v-model:pinned="pinned"
    :columns="columns"
    :rows="rows"
    row-key="name"
    resizable
    pinnable
    :pin-from="480"
  >
    <template #cell-actions>
      <TButton
        size="small"
        label="Deploy"
      />
    </template>
  </TTable>
</template>
