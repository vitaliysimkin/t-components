<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TTag, TTree } from '@vitaliysimkin/t-components'

const data = [
  {
    code: 'meetings',
    title: 'Meetings',
    children: [
      { code: 'meetings.view', title: 'See meetings' },
      { code: 'meetings.edit', title: 'Change meetings' },
      { code: 'meetings.delete', title: 'Delete meetings' },
    ],
  },
  { code: 'people', title: 'People', children: [{ code: 'people.view', title: 'See people' }] },
]
const open = ref<(string | number)[]>(['meetings'])
const checked = ref<(string | number)[]>(['meetings.view'])
</script>

<template>
  <TTree
    v-model:expanded-keys="open"
    v-model:checked-keys="checked"
    class="demo"
    :data="data"
    node-key="code"
    selectable="checkbox"
    :is-disabled="(node) => node.key === 'meetings.delete'"
  >
    <template #node="{ data: item }">
      {{ item.title }}
    </template>
    <template #row="{ node, checked: on }">
      <TTag
        v-if="on"
        size="small"
        variant="green"
      >
        on
      </TTag>
      <TButton
        v-if="node.hasChildren"
        size="mini"
        mode="ghost"
        label="Details"
      />
    </template>
  </TTree>
</template>

<style scoped>
.demo {
  width: 100%;
  max-width: 26rem;
}
</style>
