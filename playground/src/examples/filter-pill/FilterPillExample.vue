<script setup lang="ts">
import { ref } from 'vue'
import { TFilterPill } from '@vitaliysimkin/t-components'

const STATUS = [
  { value: 'ready', label: 'Ready', dot: 'success' },
  { value: 'live', label: 'Live', dot: 'accent' },
  { value: 'failed', label: 'Failed', dot: 'danger' },
]
const PEOPLE = [
  { value: 'ann', label: 'Ann Lee', avatar: '', avatarColor: 'var(--t-color-tag-blue)' },
  { value: 'bob', label: 'Bob Ray', avatar: '', avatarColor: 'var(--t-color-tag-orange)' },
  { value: 'cid', label: 'Cid Fox', avatar: '', avatarColor: 'var(--t-color-tag-teal)' },
  { value: 'dan', label: 'Dan Moss', avatar: '' },
]
const status = ref<string | number | null>('ready')
const team = ref<string | number | null>(null)
const blocks = ref<(string | number)[]>(['jobs', 'llm'])
const who = ref<(string | number)[]>([])

const findPeople = async (query: string) => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return PEOPLE.filter(x => x.label.toLowerCase().includes(query.toLowerCase()))
}
</script>

<template>
  <div class="row">
    <TFilterPill
      v-model="status"
      label="Status"
      icon="system-uicons:circle-split"
      :options="STATUS"
    />
    <TFilterPill
      v-model="team"
      label="Team"
      icon="system-uicons:users"
      searchable
      :options="['Sales', 'Product', 'Support']"
    />
    <TFilterPill
      v-model="blocks"
      label="Block"
      multiple
      :options="['jobs', 'llm', 'security', 'mail']"
      :summary="n => `${n} blocks`"
    />
    <TFilterPill
      v-model="who"
      label="People"
      icon="system-uicons:users"
      multiple
      :load="findPeople"
      :options="[{ value: 'me', label: 'Created by me', icon: 'system-uicons:user-male' }]"
      all-label="Everyone"
      search-placeholder="Find a person"
    />
    <TFilterPill
      label="Connection"
      value="Own content"
      active
      removable
    >
      <template #default="{ close }">
        <button
          type="button"
          class="own"
          @click="close"
        >
          Any content, a click closes
        </button>
      </template>
    </TFilterPill>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--t-space-2);
}

.own {
  padding: var(--t-space-3);
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
}
</style>
