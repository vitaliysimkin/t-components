<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TDataTable, TSwitch, TTable, type TTableColumn } from '@vitaliysimkin/t-components'

interface Call { id: number; model: string; prompt: string; cost: number }

const columns: TTableColumn<Call>[] = [
  { key: 'model', label: 'Model', width: '140px', sortable: true },
  { key: 'prompt', label: 'Prompt', width: '260px', truncate: true },
  { key: 'cost', label: 'Cost', align: 'right', sortable: true },
]
const rows: Call[] = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  model: ['small', 'medium', 'large', 'small'][i]!,
  prompt: 'Summarise the meeting and list every decision with its owner and date',
  cost: [111.11, 8.4, 1240, 0.52][i]!,
}))
const selection = ref<(string | number)[]>([1])
const frameless = ref(false)
const loading = ref(false)
</script>

<template>
  <div class="stack">
    <TSwitch
      v-model="frameless"
      label="frameless"
    />
    <TSwitch
      v-model="loading"
      label="loading"
    />
    <TTable
      v-model:selection="selection"
      :columns="columns"
      :rows="rows"
      row-key="id"
      cards
      clickable
      selectable
      row-actions="hover"
      :frameless="frameless"
      :loading="loading"
    >
      <template #row-actions>
        <TButton
          size="small"
          mode="ghost"
          label="Retry"
        />
      </template>
    </TTable>
    <TDataTable
      :source="rows"
      :columns="columns"
      row-key="id"
      :fill="false"
      cards
    >
      <template #card="{ row }">
        <strong>{{ row.model }} · ${{ row.cost }}</strong>
        <div>{{ row.prompt }}</div>
      </template>
    </TDataTable>
    <div class="fill">
      <TDataTable
        :source="rows"
        :columns="columns"
        row-key="id"
        wrap
      >
        <template #row-actions>
          <TButton
            size="small"
            mode="ghost"
            label="Open"
          />
        </template>
      </TDataTable>
    </div>
  </div>
</template>

<style scoped>
.stack { display: grid; gap: var(--t-space-5); width: 100%; min-width: 0; }
.fill { display: flex; height: 180px; min-width: 0; }
</style>
