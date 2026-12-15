<script setup lang="ts">
import { TAvatar, TSubList } from '@vitaliysimkin/t-components'

const columns = [
  { key: 'name', label: 'Meeting' },
  { key: 'date', label: 'Date', width: '120px' },
  { key: 'minutes', label: 'Minutes', align: 'right' as const, width: '100px' },
]
const rows = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, name: `Weekly call ${i + 1}`, date: `2026-12-${String(i + 1).padStart(2, '0')}`, minutes: 30 + i * 11 }))
const to = (row: { id: number }) => (row.id === 2 ? undefined : `/components/sub-list?id=${row.id}`)
</script>

<template>
  <div class="stack">
    <TSubList
      :rows="rows"
      row-key="id"
      :columns="columns"
      :to="to"
    />
    <div class="narrow">
      <TSubList
        :rows="rows"
        row-key="id"
        :columns="columns"
        :to="to"
        :limit="3"
      >
        <template #lead="{ row }">
          <TAvatar
            :name="row.name"
            size="small"
          />
        </template>
      </TSubList>
    </div>
    <TSubList
      :rows="[]"
      row-key="id"
      :columns="columns"
      empty-text="No meetings"
    />
  </div>
</template>

<style scoped>
.stack { display: grid; gap: var(--t-space-5); width: 100%; min-width: 0; }
.narrow { max-width: 340px; }
</style>
