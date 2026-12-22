<script setup lang="ts" generic="T extends Record<string, unknown>">
// A table bound to a data source: the caller gives the source and the columns. Built on TTable: the pager, the sort, the
// resizable columns and the fill (the rows scroll inside, the header row and the pager stay) are on by default; loading,
// empty and error states; refresh(); the sort, the column widths and the columns the user pinned (pinnable) are saved under `storageKey` (localStorage).
// Every other TTable prop and listener (size, expanded, selectable, cards, wrap, clickable, frameless, rowActions, rest, pinnable, pinFrom, row-click, row-dblclick, texts) passes through.
import { computed, isRef, onMounted, ref, watch, type Ref } from 'vue'
import { compareValues } from './compare'
import TTable, { type TTableColumn, type TTablePinned, type TTableSort } from './TTable.vue'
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
    /** Rows per page at first; the user chooses 25, 50, 100 or 200 in the pager. */
    pageSize?: number
    /** The localStorage key prefix of the saved sort (`<key>.sort`), rows per page (`<key>.pageSize`), column widths (`<key>.widths`) and pinned columns (`<key>.pinned`); none = not saved. */
    storageKey?: string
    /** Fill the parent height (TTable `fill`). */
    fill?: boolean
    /** Columns can be resized (TTable `resizable`). */
    resizable?: boolean
    emptyText?: string
    /** The error text; the message of the error stands under it. */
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

const slots = defineSlots<{
  empty?: () => unknown
  loading?: () => unknown
  [slot: `cell-${string}`]: ((scope: { row: T; value: unknown; index: number }) => unknown) | undefined
  [header: `header-${string}`]: ((scope: { column: TTableColumn<T> }) => unknown) | undefined
  range?: (scope: { from: number; to: number; total: number | undefined; page: number }) => unknown
  expanded?: (scope: { row: T; index: number }) => unknown
  card?: (scope: { row: T }) => unknown
  'row-actions'?: (scope: { row: T }) => unknown
}>()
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

const isKeys = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isPinned = (v: unknown): v is TTablePinned =>
  !!v && typeof v === 'object' && isKeys((v as TTablePinned).left) && isKeys((v as TTablePinned).right)

const sort = ref<TTableSort | null>(load('sort', isSort) ?? null)
const widths = ref<Record<string, number> | undefined>(load('widths', isWidths))
const pinned = ref<TTablePinned | undefined>(load('pinned', isPinned))
watch(sort, (v) => save('sort', v))
watch(widths, (v) => save('widths', v))
watch(pinned, (v) => save('pinned', v))

/** The rows per page the user can choose, with the own one of the table. */
const PAGE_SIZES = [25, 50, 100, 200]
const sizes = computed(() => [...new Set([...PAGE_SIZES, props.pageSize])].sort((a, b) => a - b))
const isSize = (v: unknown): v is number => typeof v === 'number' && sizes.value.includes(v)
const size = ref(load('pageSize', isSize) ?? props.pageSize)
watch(() => props.pageSize, (v) => (size.value = v))
/** The page with the first row of the shown one. */
function chooseSize(v: number) {
  offset.value = Math.floor(offset.value / v) * v
  size.value = v
  save('pageSize', v)
}

const offset = ref(0)
const remote = computed(() => typeof props.source === 'function')
const list = computed<readonly T[]>(() => {
  const s = props.source
  return typeof s === 'function' ? [] : isRef(s) ? s.value : s
})

/** Client source: every row is sorted before the page is cut, so a sort spans every page. */
const sorted = computed<readonly T[]>(() => {
  const s = sort.value
  const col = s && props.columns.find((c) => c.key === s.key)
  if (!s || !col) return list.value
  const val = (r: T) => (col.accessor ? col.accessor(r) : r[col.key])
  return [...list.value].sort((a, b) => compareValues(val(a), val(b), s.direction))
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
    const r = await s({ offset: offset.value, limit: size.value, sort: sort.value })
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
watch([offset, size], () => void fetchPage())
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
    : (sorted.value.slice(offset.value, offset.value + size.value) as T[])
)
const total = computed(() => (remote.value ? page.value?.total : list.value.length))
const hasMore = computed(() => !!page.value?.hasMore)
</script>

<template>
  <TTable
    v-model:sort="sort"
    v-model:offset="offset"
    v-model:widths="widths"
    v-model:pinned="pinned"
    class="t-data-table"
    :columns="columns"
    :rows="rows"
    :row-key="rowKey"
    :loading="loading && rows.length === 0"
    :page-size="size"
    :page-sizes="sizes"
    :total="total"
    :has-more="hasMore"
    :fill="fill"
    :resizable="resizable"
    @update:page-size="chooseSize"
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
      <Empty
        v-if="error"
        class="t-data-table__error"
        tone="danger"
        compact
        retry
        :title="errorText"
        :description="error"
        :retry-label="retryLabel"
        @retry="refresh"
      />
      <slot
        v-else
        name="empty"
      >
        <Empty :description="emptyText" />
      </slot>
    </template>
  </TTable>
</template>
