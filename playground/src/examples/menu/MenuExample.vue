<script setup lang="ts">
import { computed, ref } from 'vue'
import { TButton, TDropdown, TMenu, type TMenuItem } from '@vitaliysimkin/t-components'

const last = ref('')
const actions: TMenuItem[] = [
  { id: 'copy', label: 'Copy', icon: 'ticon:copy' },
  { id: 'export', label: 'Export', children: [
    { id: 'pdf', label: 'PDF' },
    { id: 'csv', label: 'CSV' },
  ] },
  { id: 'archive', label: 'Archive', disabled: true },
  { id: 'delete', label: 'Delete', danger: true, separator: true },
]

const sort = ref('date')
const fields = computed<TMenuItem[]>(() => ['date', 'status', 'priority'].map(id => ({ id, label: id, selected: id === sort.value, hint: id === sort.value ? '↓' : undefined })))
</script>

<template>
  <TDropdown card>
    <template #trigger="{ triggerProps }">
      <TButton
        v-bind="triggerProps"
        label="Actions"
      />
    </template>
    <TMenu
      :items="actions"
      @select="last = $event.label"
    />
  </TDropdown>
  <TDropdown
    card
    trigger="hover"
  >
    <template #trigger="{ triggerProps }">
      <TButton
        v-bind="triggerProps"
        :label="`Sort: ${sort}`"
      />
    </template>
    <TMenu
      :items="fields"
      selectable
      @select="sort = $event.id"
    />
  </TDropdown>
  <span>Last: {{ last || '—' }}</span>
</template>
