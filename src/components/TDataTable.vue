<script setup lang="ts" generic="T extends Record<string, unknown>">
// A table bound to a data source: the caller gives the source and the columns. Built on TTable: the pager, the sort, the
// resizable columns and the fill (the rows scroll inside, the header row and the pager stay) are on by default; loading,
// empty and error states; refresh(); the sort and the column widths are saved under `storageKey` (localStorage).
// Every other TTable prop and listener (size, expanded, selectable, row-click, row-dblclick, labels) passes through.
import { computed, isRef, onMounted, ref, useSlots, watch, type Ref, type Slots } from 'vue'
import TTable, { type TTableColumn, type TTableSort } from './TTable.vue'
import Button from './TButton.vue'
import Empty from './TEmpty.vue'

export interface TDataQuery {
  offset: number
  limit: number
  sort: TTableSort | null
}

export interface TDataPage<Row> {
  items: Row[]
  /** The total row count, when known. */
  total?: number
  /** Without `total`: whether a next page exists. */
  hasMore?: boolean
}

/** An array (or a ref to one): sorted and paged on the client; a function: called per page, sorted and paged by the server. */
export type TDataSource<Row> = readonly Row[] | Ref<readonly Row[]> | ((q: TDataQuery) => Promise<TDataPage<Row>>)

const props = withDefaults(
  defineProps<{
    source: TDataSource<T>
    columns: TTableColumn<T>[]
    rowKey: string
    /** Rows per page. */
    pageSize?: number
    /** The localStorage key prefix of the saved sort (`<key>.sort`) and column widths (`<key>.widths`); none = not saved. */
    storageKey?: string
    /** Fill the parent height (TTable `fill`). */
    fill?: boolean
    /** Columns can be resized (TTable `resizable`). */
    resizable?: boolean
    emptyText?: string
    /** The error text; the message of the error follows it. */
    errorText?: string
    retryLabel?: string
  }>(),
  {
    pageSize: 50,
    storageKey: undefined,
    fill: true,
    resizable: true,
    emptyText: 'No data',
    errorText: 'Could not load the data',
    retryLabel: 'Retry',
  }
)

defineSlots<{
  empty?: () => unknown
  loading?: () => unknown
  [slot: `cell-${string}`]: ((scope: { row: T; value: unknown; index: number }) => unknown) | undefined
  [header: `header-${string}`]: ((scope: { column: TTableColumn<T> }) => unknown) | undefined
  range?: (scope: { from: number; to: number; total: number | undefined; page: number }) => unknown
  expanded?: (scope: { row: T; index: number }) => unknown
}>()
const slots: Slots = useSlots()
/** The slots passed on to TTable as they are (`empty` is wrapped for the error state). */
const forwarded = computed<`cell-${string}`[]>(() => Object.keys(slots).filter((n) => n !== 'empty') as `cell-${string}`[])

function load<V>(key: string, ok: (v: unknown) => v is V): V | undefined {
  if (!props.storageKey) return undefined
  try {
    const raw = localStorage.getItem(`${props.storageKey}.${key}`)
    const v: unknown = raw === null ? undefined : JSON.parse(raw)
    return ok(v) ? v : undefined
  } catch {
    return undefined
  }
}
function save(key: string, v: unknown) {
  if (!props.storageKey) return
  try {
    if (v == null) localStorage.removeItem(`${props.storageKey}.${key}`)
    else localStorage.setItem(`${props.storageKey}.${key}`, JSON.stringify(v))
  } catch {
    /* no storage */
  }
}
const isSort = (v: unknown): v is TTableSort =>
  !!v && typeof v === 'object' && typeof (v as TTableSort).key === 'string' && ['asc', 'desc'].includes((v as TTableSort).direction)
const isWidths = (v: unknown): v is Record<string, number> =>
  !!v && typeof v === 'object' && Object.values(v).every((x) => typeof x === 'number')

const sort = ref<TTableSort | null>(load('sort', isSort) ?? null)
const widths = ref<Record<string, number> | undefined>(load('widths', isWidths))
watch(sort, (v) => save('sort', v))
watch(widths, (v) => save('widths', v))

const offset = ref(0)
const remote = computed(() => typeof props.source === 'function')
const list = computed<readonly T[]>(() => {
  const s = props.source
  return typeof s === 'function' ? [] : isRef(s) ? s.value : s
})

function compare(a: unknown, b: unknown): number {
  if (a === b) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return String(a).localeCompare(String(b))
}
/** Client source: every row is sorted before the page is cut, so a sort spans every page. */
const sorted = computed<readonly T[]>(() => {
  const s = sort.value
  const col = s && props.columns.find((c) => c.key === s.key)
  if (!s || !col) return list.value
  const val = (r: T) => (col.accessor ? col.accessor(r) : r[col.key])
  const dir = s.direction === 'desc' ? -1 : 1
  return [...list.value].sort((a, b) => dir * compare(val(a), val(b)))
})
watch(
  () => list.value.length,
  (n) => {
    if (!remote.value && offset.value >= n) offset.value = 0
  }
)

const page = ref<TDataPage<T> | null>(null) as Ref<TDataPage<T> | null>
const loading = ref(false)
const error = ref<string | null>(null)
let request = 0
async function fetchPage() {
  const s = props.source
  if (typeof s !== 'function') return
  const id = ++request
  loading.value = true
  error.value = null
  try {
    const r = await s({ offset: offset.value, limit: props.pageSize, sort: sort.value })
    if (id === request) page.value = r
  } catch (e) {
    if (id === request) {
      page.value = null
      error.value = e instanceof Error ? e.message : String(e)
    }
  } finally {
    if (id === request) loading.value = false
  }
}
watch(offset, () => void fetchPage())
// a new sort or a new source (e.g. other filters) starts again from page 1
watch([sort, () => props.source], () => {
  if (offset.value === 0) void fetchPage()
  else offset.value = 0
})
onMounted(() => void fetchPage())

/** Reloads the current page (a function source); an array source is reactive and needs none. */
async function refresh() {
  await fetchPage()
}
defineExpose({ refresh, loading })

const rows = computed<T[]>(() =>
  remote.value
    ? ((page.value?.items ?? []) as T[])
    : (sorted.value.slice(offset.value, offset.value + props.pageSize) as T[])
)
const total = computed(() => (remote.value ? page.value?.total : list.value.length))
const hasMore = computed(() => !!page.value?.hasMore)
</script>

<template>
  <TTable
    v-model:sort="sort"
    v-model:offset="offset"
    v-model:widths="widths"
    class="t-data-table"
    :columns="columns"
    :rows="rows"
    :row-key="rowKey"
    :loading="loading && rows.length === 0"
    :page-size="pageSize"
    :total="total"
    :has-more="hasMore"
    :fill="fill"
    :resizable="resizable"
  >
    <template
      v-for="name in forwarded"
      :key="name"
      #[name]="scope"
    >
      <slot
        :name="name"
        v-bind="scope ?? {}"
      />
    </template>
    <template #empty>
      <div
        v-if="error"
        class="t-data-table__error"
        role="alert"
      >
        <span>{{ errorText }}: {{ error }}</span>
        <Button
          size="small"
          mode="ghost"
          :label="retryLabel"
          @click="refresh"
        />
      </div>
      <slot
        v-else
        name="empty"
      >
        <Empty :description="emptyText" />
      </slot>
    </template>
  </TTable>
</template>

<style scoped>
.t-data-table__error {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--t-space-2);
  color: var(--t-color-danger);
  font-size: var(--t-font-size-default);
}
</style>
