<script setup lang="ts">
import { TTree } from '@vitaliysimkin/t-components'

interface JsonNode extends Record<string, unknown> { id: string; name: string; value?: string; children?: JsonNode[] }

/** The fields of a JSON value as tree nodes; the root is collapsed by default. */
function toNode(value: unknown, name: string, id = '$'): JsonNode {
  if (value === null || typeof value !== 'object') return { id, name, value: JSON.stringify(value) }
  return { id, name, children: Object.entries(value).map(([key, v]) => toNode(v, key, `${id}.${key}`)) }
}

const data = [toNode({
  title: 'Weekly sync',
  people: [{ name: 'Olena', role: 'owner' }, { name: 'Taras', role: null }],
  summary: 'A long value wraps and stays readable: the team agreed on the plan, moved two tasks to the next week and asked for https://example.com/a/very/long/address/without/any/spaces/in/it',
}, 'JSON · 3 fields')]
</script>

<template>
  <TTree
    class="demo"
    :data="data"
    node-key="id"
  >
    <template #node="{ data: field }">
      <span class="field">{{ field.name }}<template v-if="field.value">: <b>{{ field.value }}</b></template></span>
    </template>
  </TTree>
</template>

<style scoped>
.demo {
  width: 100%;
  max-width: 30rem;
}

.field {
  min-width: 0;
  overflow-wrap: anywhere;
  font-family: var(--t-font-mono);
  font-size: var(--t-font-size-small);
  user-select: text;
}

.field b {
  font-weight: inherit;
  color: var(--t-color-text-muted);
}
</style>
