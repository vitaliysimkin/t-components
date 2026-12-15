<script setup lang="ts">
import { ref } from 'vue'
import { TSelect } from '@vitaliysimkin/t-components'

const PEOPLE = [
  { value: 'ann', label: 'Ann Lee', avatar: '', avatarColor: 'var(--t-color-tag-blue)' },
  { value: 'bob', label: 'Bob Ray', avatar: '', avatarColor: 'var(--t-color-tag-orange)' },
  { value: 'cid', label: 'Cid Fox', avatar: '', avatarColor: 'var(--t-color-tag-teal)' },
  { value: 'dan', label: 'Dan Moss', avatar: '' },
]
const blocks = ref<(string | number)[]>(['jobs', 'llm', 'mail'])
const who = ref<(string | number)[]>(['ann', 'bob'])
</script>

<template>
  <div class="stack">
    <TSelect
      v-model="blocks"
      multiple
      value-mode="value"
      :options="['jobs', 'llm', 'security', 'mail']"
      :summary="n => `${n} blocks`"
      clearable
      placeholder="All blocks"
    />
    <TSelect
      v-model="who"
      multiple
      tags
      searchable
      clearable
      value-mode="value"
      :options="PEOPLE"
      placeholder="Add a person"
    />
    <TSelect
      v-model="who"
      multiple
      tags
      size="small"
      value-mode="value"
      :options="PEOPLE"
    />
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-3);
  max-width: 320px;
}
</style>
