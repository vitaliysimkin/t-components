<script setup lang="ts">
import { TDataTable, type TTableColumn } from '@vitaliysimkin/t-components'

interface Row { id: number; name: string }

const columns: TTableColumn<Row>[] = [{ key: 'name', label: 'Name' }]
let calls = 0
// The first call fails, Retry loads the rows.
async function source() {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!calls++) throw new Error('503 Service Unavailable')
  return { items: [{ id: 1, name: 'Ada' }], total: 1 }
}
</script>

<template>
  <TDataTable
    :source="source"
    :columns="columns"
    row-key="id"
    :fill="false"
  />
</template>
