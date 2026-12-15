<script setup lang="ts" generic="T extends object">
// A list inside a card of a page: a TTable whose first column is the name of the record, a link when the row has a route.
// More than `limit` rows are behind «Show more»; in a narrow place a row wraps.
import { computed, getCurrentInstance, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import TTable, { type TTableColumn } from './TTable.vue'
import Button from './TButton.vue'
import Empty from './TEmpty.vue'
import Link from './TLink.vue'

type Row = T & Record<string, unknown>

const props = withDefaults(
  defineProps<{
    rows: T[]
    rowKey: string
    columns: TTableColumn<Row>[]
    /** The route a row opens; undefined: the name is plain text and the row does nothing. */
    to?: (row: T) => RouteLocationRaw | undefined
    /** Rows shown before «Show more». */
    limit?: number
    emptyText?: string
    moreLabel?: (n: number) => string
  }>(),
  { to: undefined, limit: 5, emptyText: '', moreLabel: (n: number) => `Show more · ${n}` }
)

defineSlots<{
  [cell: `cell-${string}`]: ((scope: { row: T }) => unknown) | undefined
  /** Before the name (an avatar). */
  lead?: (scope: { row: T }) => unknown
}>()

const app = getCurrentInstance()!.proxy!
const expanded = ref(false)
const shown = computed(() => (expanded.value ? props.rows : props.rows.slice(0, props.limit)) as Row[])
const route = (row: T) => props.to?.(row)

// Without a router a string route is a plain address, as in TLink.
function open(row: T) {
  const to = route(row)
  if (!to) return
  if (app.$router) void app.$router.push(to)
  else if (typeof to === 'string') window.location.assign(to)
}
</script>

<template>
  <div class="t-sub-list">
    <Empty
      v-if="!rows.length"
      compact
      class="t-sub-list__empty"
      :description="emptyText"
    />
    <TTable
      v-else
      wrap
      :clickable="(row) => !!route(row)"
      :columns="columns"
      :rows="shown"
      :row-key="rowKey"
      @row-click="open"
    >
      <template
        v-for="(column, index) in columns"
        :key="column.key"
        #[`cell-${column.key}`]="{ row, value }"
      >
        <slot
          :name="`cell-${column.key}`"
          :row="row"
        >
          <span
            v-if="index === 0"
            class="t-sub-list__name"
          >
            <slot
              name="lead"
              :row="row"
            />
            <Link
              v-if="route(row)"
              :to="route(row)"
              class="t-sub-list__link"
              :label="String(value ?? '')"
              @click.stop
            />
            <span v-else>{{ value }}</span>
          </span>
          <template v-else>
            {{ value }}
          </template>
        </slot>
      </template>
    </TTable>
    <Button
      v-if="!expanded && rows.length > limit"
      type="button"
      size="small"
      mode="plain"
      class="t-sub-list__more"
      :label="moreLabel(rows.length - limit)"
      @click="expanded = true"
    />
  </div>
</template>

<style scoped>
.t-sub-list {
  min-width: 0;
}

.t-sub-list__empty {
  padding: var(--t-space-2) 0;
}

.t-sub-list__name {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  min-width: 0;
}

.t-sub-list__link {
  font-weight: var(--t-font-weight-medium);
}

.t-sub-list :deep(.align-right) {
  white-space: nowrap;
}
</style>
