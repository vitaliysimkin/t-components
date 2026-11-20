<script setup lang="ts">
import { computed, ref } from 'vue'
import { TButton, TFileTree, folderKeys, mergeChains, type TPathNode } from '@vitaliysimkin/t-components'

interface LogFile { size: string }

const nodes: TPathNode<LogFile>[] = mergeChains([
  { key: 'app', label: 'Application', children: [
    { key: 'app/26', label: '2026-09-26', children: [
      { key: 'app/26/common', label: 'Common.log', item: { size: '2 KB' }, title: 'Common.log · 2 KB' },
      { key: 'app/26/error', label: 'Error.log', item: { size: '14 KB' }, class: 'has-errors' },
    ] },
  ] },
  { key: 'web', label: 'web.config', item: { size: '1 KB' } },
], ' / ')

const selected = ref<string | null>('overview')
const collapsed = ref(false)
const closed = ref<string[]>([])
const dirs = folderKeys(nodes)
const allClosed = computed(() => dirs.every((k) => closed.value.includes(k)))
</script>

<template>
  <TFileTree
    v-model="selected"
    v-model:collapsed="collapsed"
    v-model:closed="closed"
    class="tree"
    :class="{ collapsed }"
    :nodes="nodes"
    rail-label="Overview"
  >
    <template #title>
      <b>Logs</b> <small>{{ dirs.length }} folders</small>
    </template>
    <template #actions>
      <TButton
        mode="ghost"
        size="mini"
        icon="ticon:unfold"
        :title="allClosed ? 'Open all folders' : 'Close all folders'"
        @click="closed = allClosed ? [] : [...dirs]"
      />
    </template>
    <template #before>
      <TButton
        mode="ghost"
        size="mini"
        label="Overview"
        @click="selected = 'overview'"
      />
    </template>
    <template #rail-before>
      <TButton
        mode="ghost"
        icon="ticon:file"
        title="Overview"
        @click="selected = 'overview'"
      />
    </template>
    <template #meta="{ node }">
      <small>{{ node.item?.size }}</small>
    </template>
  </TFileTree>
</template>

<style scoped>
.tree {
  width: 18rem;
  height: 18rem;
}

.tree.collapsed {
  width: auto;
}

.tree :deep(.has-errors) {
  color: var(--t-color-danger);
}
</style>
