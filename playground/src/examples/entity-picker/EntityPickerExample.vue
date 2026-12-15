<script setup lang="ts">
import { ref } from 'vue'
import { TEntityPicker, type TPickerItem } from '@vitaliysimkin/t-components'

const people = ref<TPickerItem[]>([
  { id: 'ann', label: 'Ann Lee', search: 'ann@acme.com', avatar: '', avatarColor: 'var(--t-color-tag-blue)' },
  { id: 'bob', label: 'Bob Ray', avatar: '', avatarColor: 'var(--t-color-tag-orange)' },
  { id: 'cid', label: 'Cid Fox', avatar: '' },
])
const teams: TPickerItem[] = [
  { id: 'it', label: 'IT' },
  { id: 'web', label: 'Web', level: 1 },
  { id: 'sales', label: 'Sales' },
]
const person = ref('ann')
const team = ref('')
const members = ref(['bob', 'cid'])

function add(label: string) {
  people.value = [...people.value, { id: label, label, avatar: '' }]
  person.value = label
}
</script>

<template>
  <div class="stack">
    <TEntityPicker
      v-model="person"
      :items="people"
      storage-key="playground.picked.person"
      empty-label="Person"
      create
      @create="add"
    />
    <TEntityPicker
      v-model="team"
      :items="teams"
      mode="filter"
      icon="system-uicons:users"
      empty-label="All teams"
    />
    <TEntityPicker
      v-model="members"
      :items="people"
      mode="multi"
      empty-label="Add a person"
    />
    <TEntityPicker
      v-model="members"
      :items="people"
      mode="readonly"
    />
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--t-space-4);
  max-width: 420px;
}
</style>
