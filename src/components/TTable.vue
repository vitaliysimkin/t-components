<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import Icon from './TIcon.vue'
import Checkbox from './TCheckbox.vue'
import Pager from './TPager.vue'
import Skeleton from './TSkeleton.vue'
import { compareValues } from './compare'
import type { TElementSize } from './types'

export type TTableSortDirection = 'asc' | 'desc'

export interface TTableSort {
  key: string
  direction: TTableSortDirection
}

export interface TTableColumn<Row = Record<string, unknown>> {
  key: string
  label: string
  width?: string
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  /** Smallest width in px when the table is `resizable`; default: the width of the header. */
  minWidth?: number
  /** One line, the rest cut with an ellipsis; the full text is in `title`. */
  truncate?: boolean
  /**
   * Optional accessor — returns the value used for client-side sort and as the
   * default rendered text. Defaults to `row[column.key]`.
   */
  accessor?: (row: Row) => unknown
  /** Stays at this edge while the other columns scroll sideways; the pinned columns stand at their edge, in the order of `columns`. */
  pin?: 'left' | 'right'
  /** `false`: the user cannot pin or unpin this column (with the table `pinnable`), so `pin` always holds. */
  pinnable?: boolean
  /** `false`: the user cannot resize this column (with the table `resizable`); it always has its `width` (px). */
  resizable?: boolean
}

/** The columns pinned by the user (keys). */
export interface TTablePinned {
  left: string[]
  right: string[]
}

// Primitive value usable as a row key (string | number).
type TTablePrimaryKey = string | number

const props = withDefaults(
  defineProps<{
    columns: TTableColumn<T>[]
    rows: T[]
    rowKey: string
    loading?: boolean
    selectable?: boolean
    sort?: TTableSort | null
    selection?: TTablePrimaryKey[]
    size?: TElementSize
    clientSideSort?: boolean
    /** Rows per page. Set it to show the pager in the table footer. */
    pageSize?: number
    /** The choices of the rows per page in the pager (`v-model:page-size`). */
    pageSizes?: number[]
    /** Index of the first row of the page (`v-model:offset`). */
    offset?: number
    /** Total row count, when known; it disables Next on the last page. */
    total?: number
    /** Without `total`: whether a next page exists. */
    hasMore?: boolean
    previousLabel?: string
    nextLabel?: string
    pageLabel?: string
    /**
     * Keeps the header row (and the pager footer) visible while the rows scroll. The table scrolls with
     * the nearest scrolling ancestor (for example the body of a page layout) instead of in its own box,
     * and grows to the width of its columns.
     */
    stickyHeader?: boolean
    /**
     * Fills the height of its parent (a flex column or a box with a height): the rows scroll inside the table, the header
     * row and the pager stay in place, outside the scroll box (no row ever passes under the header; the vertical scrollbar
     * runs only along the rows). Fixed layout: a column without a width shares the rest.
     */
    fill?: boolean
    /** Keys of the rows whose `expanded` slot is shown in a full-width row under them. */
    expanded?: TTablePrimaryKey[]
    /**
     * Columns can be resized: drag the grip at the end of a header, double-click it to fit the content,
     * or use the arrow keys on it. The widths go out through `update:widths`.
     */
    resizable?: boolean
    /** Column widths in px by column key (`v-model:widths`); they win over `column.width`. */
    widths?: Record<string, number>
    resizeLabel?: string
    /** Where the free width goes when the columns are narrower than the table: after the last column that is not pinned to the right
     *  (`end`), or before the last column, which then stands at the right edge without a pin (`before-last`). */
    rest?: 'end' | 'before-last'
    /** The user pins and unpins the columns: a pin in the header, under the pointer. */
    pinnable?: boolean
    /** The pinned columns (`v-model:pinned`); they win over `column.pin`, except for a column with `pinnable: false`. */
    pinned?: TTablePinned
    /** Below this width of the table (px) no column is pinned. */
    pinFrom?: number
    pinLabel?: string
    unpinLabel?: string
    /** On a phone (720px and less) every row is a card: the slot `card`, or the cells one under another with their labels. */
    cards?: boolean
    /** In a narrow place (the table is 480px or less) the header goes away and the cells of a row wrap. */
    wrap?: boolean
    /** A click on a row does something: the pointer cursor, for every row or for those the function picks. */
    clickable?: boolean | ((row: T) => boolean)
    /** No border, corners or fill of its own. */
    frameless?: boolean
    /** When the slot `row-actions` is visible; `hover`: under the pointer, on focus and always on a touch screen. */
    rowActions?: 'always' | 'hover'
    /** Accessible name of the skeleton shown while `loading`. */
    loadingText?: string
    emptyText?: string
    selectAllLabel?: string
    deselectAllLabel?: string
    selectRowLabel?: (n: number) => string
    pagesLabel?: string
    ofText?: string
  }>(),
  {
    loading: false,
    selectable: false,
    sort: null,
    selection: () => [],
    size: 'default',
    clientSideSort: false,
    pageSize: undefined,
    pageSizes: undefined,
    offset: 0,
    total: undefined,
    hasMore: false,
    previousLabel: 'Previous',
    nextLabel: 'Next',
    pageLabel: 'Page',
    stickyHeader: false,
    fill: false,
    expanded: () => [],
    resizable: false,
    widths: undefined,
    resizeLabel: 'Resize column',
    rest: 'end',
    pinnable: false,
    pinned: undefined,
    pinFrom: 0,
    pinLabel: 'Pin column',
    unpinLabel: 'Unpin column',
    cards: false,
    wrap: false,
    clickable: false,
    frameless: false,
    rowActions: 'always',
    loadingText: 'Loading…',
    emptyText: 'No data',
    selectAllLabel: 'Select all rows',
    deselectAllLabel: 'Deselect all rows',
    selectRowLabel: (n: number) => `Select row ${n}`,
    pagesLabel: 'Pages',
    ofText: 'of',
  }
)

const emit = defineEmits<{
  (e: 'update:sort', value: TTableSort | null): void
  (e: 'update:selection', value: TTablePrimaryKey[]): void
  (e: 'row-click', row: T, index: number): void
  (e: 'row-dblclick', row: T, index: number): void
  (e: 'update:offset', value: number): void
  (e: 'update:pageSize', value: number): void
  (e: 'update:widths', value: Record<string, number>): void
  (e: 'update:pinned', value: TTablePinned): void
}>()

const slots = defineSlots<{
  empty?: () => unknown
  loading?: () => unknown
  [slot: `cell-${string}`]: ((scope: { row: T; value: unknown; index: number }) => unknown) | undefined
  [header: `header-${string}`]: ((scope: { column: TTableColumn<T> }) => unknown) | undefined
  /** Left side of the pager footer; default: `from–to` (and `of total` when known). */
  range?: (scope: { from: number; to: number; total: number | undefined; page: number }) => unknown
  /** Details of a row listed in `expanded`, in a full-width row under it. */
  expanded?: (scope: { row: T; index: number }) => unknown
  /** The content of a card (`cards`). */
  card?: (scope: { row: T }) => unknown
  /** Buttons at the end of a row; a click on them does not click the row. */
  'row-actions'?: (scope: { row: T }) => unknown
}>()

// --- Selection internal state (Set for cheap toggle + watch sync) ---
const selectionSet = ref<Set<TTablePrimaryKey>>(new Set(props.selection))

watch(
  () => props.selection,
  (next) => {
    const incoming = new Set(next)
    // Avoid pointless updates when identical.
    if (incoming.size === selectionSet.value.size) {
      let same = true
      for (const k of incoming) {
        if (!selectionSet.value.has(k)) { same = false; break }
      }
      if (same) return
    }
    selectionSet.value = incoming
  },
  { deep: true }
)

function getRowKey(row: T): TTablePrimaryKey {
  const v = (row as Record<string, unknown>)[props.rowKey]
  return v as TTablePrimaryKey
}

function getCellValue(row: T, column: TTableColumn<T>): unknown {
  if (column.accessor) return column.accessor(row)
  return (row as Record<string, unknown>)[column.key]
}

// --- Sorting ---
function onHeaderClick(column: TTableColumn<T>) {
  if (!column.sortable || resizedJustNow) return
  const current = props.sort
  let next: TTableSort | null
  if (!current || current.key !== column.key) {
    next = { key: column.key, direction: 'asc' }
  } else if (current.direction === 'asc') {
    next = { key: column.key, direction: 'desc' }
  } else {
    next = null
  }
  emit('update:sort', next)
}

const displayRows = computed<T[]>(() => {
  if (!props.clientSideSort || !props.sort) return props.rows
  const sort = props.sort
  const column = props.columns.find((c) => c.key === sort.key)
  if (!column) return props.rows
  const copy = props.rows.slice()
  copy.sort((a, b) => compareValues(getCellValue(a, column), getCellValue(b, column), sort.direction))
  return copy
})

// --- Selection helpers ---
const allSelected = computed(() => {
  if (props.rows.length === 0) return false
  for (const row of props.rows) {
    if (!selectionSet.value.has(getRowKey(row))) return false
  }
  return true
})

const someSelected = computed(() => {
  if (allSelected.value) return false
  for (const row of props.rows) {
    if (selectionSet.value.has(getRowKey(row))) return true
  }
  return false
})

function emitSelection() {
  emit('update:selection', Array.from(selectionSet.value))
}

function toggleRow(row: T, checked: boolean) {
  const key = getRowKey(row)
  const next = new Set(selectionSet.value)
  if (checked) next.add(key)
  else next.delete(key)
  selectionSet.value = next
  emitSelection()
}

function toggleAll(checked: boolean) {
  const next = new Set(selectionSet.value)
  if (checked) {
    for (const row of props.rows) next.add(getRowKey(row))
  } else {
    for (const row of props.rows) next.delete(getRowKey(row))
  }
  selectionSet.value = next
  emitSelection()
}

function isRowSelected(row: T): boolean {
  return selectionSet.value.has(getRowKey(row))
}

function onRowClick(row: T, index: number) {
  emit('row-click', row, index)
}

// --- A11y helpers ---
function ariaSort(column: TTableColumn<T>): 'ascending' | 'descending' | 'none' | undefined {
  if (!column.sortable) return undefined
  if (props.sort?.key !== column.key) return 'none'
  return props.sort.direction === 'asc' ? 'ascending' : 'descending'
}

function sortIcon(column: TTableColumn<T>): string {
  if (props.sort?.key !== column.key) return 'ticon:unfold'
  return props.sort.direction === 'asc'
    ? 'ticon:arrow-up'
    : 'ticon:arrow-down'
}

// --- New-row flash ---
// Rows that appear after the first non-empty render get `is-new` (plays once on insert).
let knownKeys = new Set(props.rows.map(getRowKey))
const newKeys = ref<Set<TTablePrimaryKey>>(new Set())
watch(
  () => props.rows.map(getRowKey),
  (keys) => {
    // Flash only rows added to an existing set; a full replacement (no overlap) flashes nothing.
    const overlaps = keys.some((k) => knownKeys.has(k))
    newKeys.value = overlaps ? new Set(keys.filter((k) => !knownKeys.has(k))) : new Set()
    knownKeys = new Set(keys)
  }
)

// --- Expanded rows ---
const expandedSet = computed(() => new Set(props.expanded))
const isExpanded = (row: T) => expandedSet.value.has(getRowKey(row))

const isEmpty = computed(() => !props.loading && props.rows.length === 0)

const hasPager = computed(() => props.pageSize !== undefined && props.pageSize > 0)

// --- Cards on a phone ---
const phone = ref(false)
const isCards = computed(() => props.cards && phone.value)
let phoneMedia: MediaQueryList | undefined
const syncPhone = () => { phone.value = !!phoneMedia?.matches }
onMounted(() => {
  phoneMedia = window.matchMedia?.('(max-width: 720px)')
  phoneMedia?.addEventListener?.('change', syncPhone)
  syncPhone()
})
onBeforeUnmount(() => phoneMedia?.removeEventListener?.('change', syncPhone))

// --- Pinned columns: `column.pin`, or the choice of the user (`pinnable`, `pinned`) ---
const pinState = ref<TTablePinned | undefined>(props.pinned)
watch(
  () => props.pinned,
  (next) => { pinState.value = next },
  { deep: true }
)
/** Width of the scroll box; 0 = not measured yet. */
const boxWidth = ref(0)
const pinsOn = computed(() => {
  if (isCards.value) return false
  // `wrap` drops the table layout at 480px
  const from = Math.max(props.pinFrom, props.wrap ? 481 : 0)
  return boxWidth.value === 0 || boxWidth.value >= from
})
function pinOf(column: TTableColumn<T>): 'left' | 'right' | undefined {
  if (column.pinnable === false || !pinState.value) return column.pin
  if (pinState.value.left.includes(column.key)) return 'left'
  return pinState.value.right.includes(column.key) ? 'right' : undefined
}
const leftPins = computed(() => (pinsOn.value ? props.columns.filter((c) => pinOf(c) === 'left') : []))
const rightPins = computed(() => (pinsOn.value ? props.columns.filter((c) => pinOf(c) === 'right') : []))
const hasPins = computed(() => leftPins.value.length + rightPins.value.length > 0)
/** The columns in the order on screen. */
const shownColumns = computed(() =>
  hasPins.value
    ? [...leftPins.value, ...props.columns.filter((c) => !leftPins.value.includes(c) && !rightPins.value.includes(c)), ...rightPins.value]
    : props.columns
)
/** The columns after the free width: they hold the right edge, so their grip is on the left. */
const endColumns = computed(() =>
  rightPins.value.length ? rightPins.value : props.rest === 'before-last' ? shownColumns.value.slice(-1) : []
)
const isEndColumn = (column: TTableColumn<T>) => endColumns.value.includes(column)

const canPin = (column: TTableColumn<T>) => props.pinnable && pinsOn.value && column.pinnable !== false
function togglePin(column: TTableColumn<T>, e: MouseEvent) {
  const next: TTablePinned = { left: [], right: [] }
  for (const c of props.columns) {
    const side = c.key !== column.key ? pinOf(c) : pinOf(c) ? undefined : column.pin ?? 'left'
    if (side) next[side].push(c.key)
  }
  pinState.value = next
  emit('update:pinned', next)
  // the header cell moves to its new place and the browser drops the focus of a moved element
  const button = e.currentTarget as HTMLElement
  void nextTick(() => button.focus({ preventScroll: true }))
}

const isClickable = (row: T) => (typeof props.clickable === 'function' ? props.clickable(row) : props.clickable)

/** A truncated cell: its full text, whatever its slot renders. */
function fillTitle(column: TTableColumn<T>, e: Event) {
  if (!column.truncate) return
  const cell = e.currentTarget as HTMLElement
  cell.title = cell.textContent?.trim() ?? ''
}

// --- Column resize ---
const rootEl = ref<HTMLElement | null>(null)
const tableEl = ref<HTMLTableElement | null>(null)

// --- Fill: the header row in its own table above the scroll box (the thead is teleported there), the same colgroup and
// width; it follows the horizontal scroll and leaves room for the vertical scrollbar of the box. ---
const headId = `t-table-head-${useId()}`
const scrollEl = ref<HTMLElement | null>(null)
const headEl = ref<HTMLElement | null>(null)
const gutter = ref(0)
/** Height of the horizontal scrollbar of the box. */
const gutterBottom = ref(0)
/** There are more rows beyond the top or the bottom edge of the box: the edge has a shadow. */
const moreAbove = ref(false)
const moreBelow = ref(false)
function syncHead() {
  const box = scrollEl.value
  if (!box) return
  gutter.value = box.offsetWidth - box.clientWidth
  gutterBottom.value = box.offsetHeight - box.clientHeight
  moreAbove.value = box.scrollTop > 2
  moreBelow.value = box.scrollHeight - box.clientHeight - box.scrollTop > 2
  if (headEl.value) headEl.value.scrollLeft = box.scrollLeft
  syncPins()
}
/** The box that scrolls the table sideways: its own, or with `stickyHeader` the nearest scrolling ancestor. */
function scroller(): Element | null {
  if (!props.stickyHeader) return scrollEl.value
  let el = rootEl.value?.parentElement ?? null
  while (el && !/auto|scroll/.test(getComputedStyle(el).overflowX)) el = el.parentElement
  return el ?? document.scrollingElement
}
/** Content is hidden under the pinned columns of a side: their edge has a shadow. */
const hiddenLeft = ref(false)
const hiddenRight = ref(false)
function syncPins() {
  const box = scroller()
  if (!box) return
  boxWidth.value = box.clientWidth
  hiddenLeft.value = hasPins.value && box.scrollLeft > 1
  hiddenRight.value = hasPins.value && box.scrollLeft + box.clientWidth < box.scrollWidth - 1
}
const onOuterScroll = () => { if (props.stickyHeader && hasPins.value) syncPins() }
onMounted(() => document.addEventListener('scroll', onOuterScroll, { capture: true, passive: true }))
onBeforeUnmount(() => document.removeEventListener('scroll', onOuterScroll, { capture: true }))
let boxObserver: ResizeObserver | undefined
onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !scrollEl.value) return
  boxObserver = new ResizeObserver(() => {
    const w = scrollEl.value?.clientWidth ?? 0
    if (w !== lastBoxWidth) {
      lastBoxWidth = w
      measureWidths()
    }
    measurePins()
    syncHead()
  })
  boxObserver.observe(scrollEl.value)
  if (tableEl.value) boxObserver.observe(tableEl.value)
  const outer = scroller()
  if (outer && outer !== scrollEl.value) boxObserver.observe(outer)
  lastBoxWidth = scrollEl.value.clientWidth
  measureWidths()
  measurePins()
  syncHead()
})
onBeforeUnmount(() => boxObserver?.disconnect())
const widthState = ref<Record<string, number>>({ ...props.widths })
watch(
  () => props.widths,
  (next) => { widthState.value = { ...next } },
  { deep: true }
)
/** Key of the column being dragged: its cells show the accent edge through the whole table. */
const resizingKey = ref<string | null>(null)
let resizedJustNow = false

/** Fill: the widths the browser gives the columns without a width of the user (measured, see `measureWidths`). */
const autoWidths = ref<Record<string, number>>({})
/** The width of a column the user cannot resize (`resizable: false`, `width` in px), else 0. */
const lockedPx = (column?: TTableColumn<T>) =>
  column?.resizable === false && /^[\d.]+px$/.test(column.width ?? '') ? parseFloat(column.width!) : 0
/** Width in px of a column: the locked one, the user's (resizable), else the measured one (fill). */
function pxOf(key: string): number {
  const locked = lockedPx(props.columns.find((c) => c.key === key))
  if (locked) return locked
  const own = props.resizable ? widthState.value[key] : undefined
  return own && own > 0 ? own : (props.fill ? autoWidths.value[key] ?? 0 : 0)
}
/** Fixed layout once every column has a width in px; otherwise the browser lays out as before. Each column keeps its
 *  width: the table is as wide as their sum and an empty column takes the rest of the box (its place: `rest`). */
const fixedLayout = computed(
  () => !isCards.value && props.columns.length > 0 && (props.resizable || props.fill) && props.columns.every((c) => pxOf(c.key) > 0)
)
const tableStyle = computed(() => {
  if (!fixedLayout.value) return undefined
  const sum = props.columns.reduce((n, c) => n + pxOf(c.key), 0)
  const own = sum + actionsWidth.value
  return { width: props.selectable ? `calc(${own}px + 2.25rem)` : `${own}px` }
})
/** The cells of a row in their order: the columns and, in the fixed layout, the empty one (no `column`). */
const cells = computed<{ key: string; column?: TTableColumn<T> }[]>(() => {
  const all: { key: string; column?: TTableColumn<T> }[] = shownColumns.value.map((column) => ({ key: column.key, column }))
  if (fixedLayout.value) all.splice(all.length - endColumns.value.length, 0, { key: '__rest' })
  return all
})

const colspan = computed(() => props.columns.length + (props.selectable ? 1 : 0) + (fixedLayout.value ? 1 : 0) + (slots['row-actions'] ? 1 : 0))

/** Width in px with its fraction, untouched by a transform (a window that opens with a zoom), unlike getBoundingClientRect. */
const layoutWidth = (el: Element) => parseFloat(getComputedStyle(el).width) || 0

/** Fixed layout: the column of the row actions is as wide as the widest of them. */
const actionsWidth = ref(0)
function measureActions() {
  const boxes = Array.from(tableEl.value?.querySelectorAll<HTMLElement>(':scope > tbody > tr > td > .t-table__row-actions') ?? [])
  if (!boxes.length || isCards.value) return
  const cs = getComputedStyle(boxes[0]!.parentElement!)
  const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
  actionsWidth.value = Math.ceil(Math.max(...boxes.map(layoutWidth)) + pad)
}
const actionsStyle = computed(() => ({ width: fixedLayout.value && actionsWidth.value ? `${actionsWidth.value}px` : '1px' }))

/** Without the fixed layout the widths of the pinned columns come from the header on screen. */
const pinWidths = ref<Record<string, number>>({})
function measurePins() {
  if (!hasPins.value || fixedLayout.value) return
  const next: Record<string, number> = {}
  for (const th of Array.from(rootEl.value?.querySelectorAll<HTMLElement>('thead > tr > th') ?? [])) {
    next[th.dataset.column ?? (th.classList.contains('t-table__th--select') ? '__select' : '__actions')] = layoutWidth(th)
  }
  const keys = Object.keys(next)
  if (keys.length !== Object.keys(pinWidths.value).length || keys.some((k) => next[k] !== pinWidths.value[k])) pinWidths.value = next
}
/** Distance of each pinned column from its edge: the pinned cells between them. */
const pinStyles = computed(() => {
  const out: Record<string, { left?: string; right?: string }> = {}
  const px = (key: string) => (fixedLayout.value ? pxOf(key) : pinWidths.value[key] ?? 0)
  const select = props.selectable && fixedLayout.value ? '2.25rem + ' : ''
  let x = props.selectable && !fixedLayout.value ? pinWidths.value.__select ?? 0 : 0
  for (const c of leftPins.value) {
    out[c.key] = { left: select ? `calc(${select}${x}px)` : `${x}px` }
    x += px(c.key)
  }
  x = slots['row-actions'] ? (fixedLayout.value ? actionsWidth.value : pinWidths.value.__actions ?? 0) : 0
  for (const c of [...rightPins.value].reverse()) {
    out[c.key] = { right: `${x}px` }
    x += px(c.key)
  }
  return out
})
const pinClass = (column: TTableColumn<T>) => ({
  'is-pinned': !!pinStyles.value[column.key],
  'is-pin-edge-left': leftPins.value[leftPins.value.length - 1] === column,
  'is-pin-edge-right': rightPins.value[0] === column,
})
watch([hasPins, pinsOn, shownColumns, displayRows, fixedLayout], () => {
  measurePins()
  syncPins()
}, { flush: 'post' })

function colStyle(column: TTableColumn<T>) {
  const px = pxOf(column.key)
  if (px) return { width: `${px}px` }
  return column.width ? { width: column.width } : undefined
}

/** Fill: the header and the rows are two tables, so the widths must be px. The browser lays the rows out once with a copy
 *  of the header row among them (each column at least as wide as its header and its widest cell, all together the box),
 *  and these widths are kept for the columns the user has not resized. Before the paint, so nothing jumps. */
function measureWidths() {
  measureActions()
  const table = tableEl.value
  const headRow = rootEl.value?.querySelector<HTMLTableRowElement>('.t-table__head thead > tr')
  if (!props.fill || isCards.value || !table || !headRow) return
  const open = props.columns.filter((c) => !lockedPx(c) && !(props.resizable && (widthState.value[c.key] ?? 0) > 0))
  if (!open.length) return
  const cols = Array.from(table.querySelectorAll<HTMLElement>(':scope > colgroup > col'))
  // the measured table is narrower: the browser cuts the scroll position to it
  const box = scrollEl.value
  const left = box?.scrollLeft ?? 0
  const top = box?.scrollTop ?? 0
  const saved = { layout: table.style.tableLayout, width: table.style.width, cols: cols.map((c) => c.style.width) }
  table.style.tableLayout = 'auto'
  table.style.width = '100%'
  for (const col of cols) {
    const column = props.columns.find((c) => c.key === col.dataset.column)
    if (col.classList.contains('t-table__col--actions')) col.style.width = `${actionsWidth.value}px`
    else if (!column) col.style.width = col.classList.contains('t-table__col--rest') ? '0' : col.style.width
    else if (open.includes(column)) col.style.width = column.width ?? ''
  }
  const copy = headRow.cloneNode(true) as HTMLTableRowElement
  copy.setAttribute('aria-hidden', 'true')
  const body = table.tBodies[0] ?? table
  body.insertBefore(copy, body.firstChild)
  const next: Record<string, number> = {}
  for (const th of Array.from(copy.querySelectorAll<HTMLElement>('th[data-column]'))) {
    next[th.dataset.column!] = Math.ceil(layoutWidth(th))
  }
  for (const c of props.columns) if (lockedPx(c)) next[c.key] = lockedPx(c)
  const selectCell = copy.querySelector('.t-table__th--select')
  const select = selectCell ? layoutWidth(selectCell) : 0
  copy.remove()
  // whole px, together exactly the box (the empty last column may have taken a share): the open columns get the
  // difference in proportion; nothing goes below its header
  const room = Math.floor(table.parentElement!.clientWidth - select - actionsWidth.value)
  const used = props.columns.reduce((n, c) => n + (next[c.key] ?? 0), 0)
  const openSum = open.reduce((n, c) => n + (next[c.key] ?? 0), 0)
  if (openSum > 0 && used !== room) {
    let left = room - used
    open.forEach((c, i) => {
      const share = i === open.length - 1 ? left : Math.round(((room - used) * (next[c.key] ?? 0)) / openSum)
      const w = Math.max(minWidthOf(c), (next[c.key] ?? 0) + share)
      left -= w - (next[c.key] ?? 0)
      next[c.key] = w
    })
  }
  table.style.tableLayout = saved.layout
  table.style.width = saved.width
  cols.forEach((c, i) => (c.style.width = saved.cols[i] ?? ''))
  if (box && box.scrollLeft !== left) box.scrollLeft = left
  if (box && box.scrollTop !== top) box.scrollTop = top
  const same = props.columns.every((c) => autoWidths.value[c.key] === next[c.key])
  if (!same) autoWidths.value = next
}
watch(
  () => [props.fill, props.columns, displayRows.value, props.loading, widthState.value, isCards.value],
  () => measureWidths(),
  { flush: 'post' }
)
let lastBoxWidth = 0

function headerCells(): HTMLElement[] {
  return Array.from(rootEl.value?.querySelectorAll<HTMLElement>('thead > tr > th[data-column]') ?? [])
}

function headerCell(key: string): HTMLElement | undefined {
  return headerCells().find((th) => th.dataset.column === key)
}

/** Current width of a column; at the first resize every column keeps the width it has on screen. */
function freezeWidths() {
  const next = { ...widthState.value }
  for (const th of headerCells()) {
    const key = th.dataset.column!
    if (!((next[key] ?? 0) > 0)) next[key] = pxOf(key) || Math.round(th.getBoundingClientRect().width)
  }
  widthState.value = next
}

/** The header must fit: padding + label + sort icon + grip. */
function minWidthOf(column: TTableColumn<T>): number {
  if (column.minWidth !== undefined) return column.minWidth
  const th = headerCell(column.key)
  if (!th) return 48
  const cs = getComputedStyle(th)
  const content = th.querySelector<HTMLElement>('.t-table__th-content')
  const inner = content ? content.scrollWidth : 0
  return Math.max(48, Math.ceil(inner + parseFloat(cs.paddingLeft || '0') + parseFloat(cs.paddingRight || '0')))
}

function setWidth(column: TTableColumn<T>, px: number) {
  widthState.value = { ...widthState.value, [column.key]: Math.max(minWidthOf(column), Math.round(px)) }
}

function emitWidths() {
  emit('update:widths', { ...widthState.value })
}

let stopDrag: (() => void) | null = null

function onResizeStart(column: TTableColumn<T>, e: PointerEvent) {
  if (e.button !== undefined && e.button !== 0) return
  e.preventDefault()
  freezeWidths()
  const startX = e.clientX
  const startW = widthState.value[column.key] ?? 0
  resizingKey.value = column.key
  const grow = isEndColumn(column) ? -1 : 1
  const move = (ev: PointerEvent) => setWidth(column, startW + grow * (ev.clientX - startX))
  const up = () => {
    stopDrag?.()
    resizingKey.value = null
    // The click that ends the drag on the header must not sort.
    resizedJustNow = true
    setTimeout(() => { resizedJustNow = false })
    emitWidths()
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  stopDrag = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
    stopDrag = null
  }
}

onBeforeUnmount(() => stopDrag?.())

function onResizeKey(column: TTableColumn<T>, e: KeyboardEvent) {
  const step = e.shiftKey ? 50 : 10
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!dir) return
  e.preventDefault()
  freezeWidths()
  setWidth(column, (widthState.value[column.key] ?? 0) + (isEndColumn(column) ? -dir : dir) * step)
  emitWidths()
}

/** Double-click: the width of the widest cell of the column, at most the width of the table box. */
function onResizeFit(column: TTableColumn<T>) {
  const table = tableEl.value
  const th = headerCell(column.key)
  if (!table || !th) return
  freezeWidths()
  const col = Array.from(table.querySelectorAll<HTMLElement>(':scope > colgroup > col[data-column]'))
    .find((c) => c.dataset.column === column.key)
  const saved = {
    layout: table.style.tableLayout,
    width: table.style.width,
    minWidth: table.style.minWidth,
    col: col?.style.width ?? '',
  }
  table.style.tableLayout = 'auto'
  table.style.width = 'max-content'
  table.style.minWidth = '0'
  if (col) col.style.width = ''
  // fill: the header is in its own table; the widest body cell of the column, at least the header content
  const index = (th as HTMLTableCellElement).cellIndex + 1
  const cells = props.fill
    ? Array.from(table.querySelectorAll<HTMLElement>(`:scope > tbody > tr.t-table__tr > td:nth-child(${index})`))
    : []
  const natural = props.fill
    ? Math.max(minWidthOf(column), ...cells.map((c) => c.getBoundingClientRect().width))
    : th.getBoundingClientRect().width
  table.style.tableLayout = saved.layout
  table.style.width = saved.width
  table.style.minWidth = saved.minWidth
  if (col) col.style.width = saved.col
  const box = table.parentElement?.clientWidth ?? 0
  setWidth(column, box > 0 ? Math.min(natural, box) : natural)
  emitWidths()
}
</script>

<template>
  <div
    ref="rootEl"
    class="t-table"
    :class="[
      `size-${props.size}`,
      {
        'is-sticky-header': props.stickyHeader,
        'is-fill': props.fill,
        'is-resizable': props.resizable,
        'is-fixed-layout': fixedLayout,
        'is-resizing': resizingKey !== null,
        'is-cards': isCards,
        'is-wrap': props.wrap && !isCards,
        'is-frameless': props.frameless,
        'is-actions-hover': props.rowActions === 'hover',
        'has-pins': hasPins,
        'has-pin-buttons': props.pinnable && pinsOn,
        'is-hidden-left': hiddenLeft,
        'is-hidden-right': hiddenRight
      }
    ]"
  >
    <div
      v-if="props.fill"
      ref="headEl"
      class="t-table__head"
      :style="{ marginRight: `${gutter}px` }"
    >
      <table
        :id="headId"
        class="t-table__el"
        role="presentation"
        :style="tableStyle"
      >
        <colgroup>
          <col
            v-if="props.selectable"
            class="t-table__col--select"
          >
          <col
            v-for="cell in cells"
            :key="cell.key"
            :class="{ 't-table__col--rest': !cell.column }"
            :data-column="cell.column?.key"
            :style="cell.column && colStyle(cell.column)"
          >
          <col
            v-if="$slots['row-actions']"
            class="t-table__col--actions"
            :style="actionsStyle"
          >
        </colgroup>
      </table>
    </div>
    <div
      v-if="props.fill"
      class="t-table__edge is-top"
      :class="{ 'is-on': moreAbove }"
    >
      <div :style="{ right: `${gutter}px` }" />
    </div>
    <div
      ref="scrollEl"
      class="t-table__scroll"
      @scroll="syncHead"
    >
      <table
        ref="tableEl"
        class="t-table__el"
        role="table"
        :style="tableStyle"
      >
        <colgroup>
          <col
            v-if="props.selectable"
            class="t-table__col--select"
          >
          <col
            v-for="cell in cells"
            :key="cell.key"
            :class="{ 't-table__col--rest': !cell.column }"
            :data-column="cell.column?.key"
            :style="cell.column && colStyle(cell.column)"
          >
          <col
            v-if="$slots['row-actions']"
            class="t-table__col--actions"
            :style="actionsStyle"
          >
        </colgroup>
        <Teleport
          :to="`#${headId}`"
          :disabled="!props.fill"
          defer
        >
          <thead>
            <tr>
              <th
                v-if="props.selectable"
                class="t-table__th t-table__th--select"
                :class="{ 'is-pinned': leftPins.length > 0 }"
                :style="leftPins.length > 0 ? { left: 0 } : undefined"
                scope="col"
              >
                <Checkbox
                  class="t-table__checkbox"
                  size="small"
                  :model-value="allSelected"
                  :indeterminate="someSelected"
                  :aria-label="allSelected ? props.deselectAllLabel : props.selectAllLabel"
                  @update:model-value="toggleAll"
                />
              </th>
              <template
                v-for="{ key, column } in cells"
                :key="key"
              >
                <th
                  v-if="column"
                  role="columnheader"
                  scope="col"
                  class="t-table__th"
                  :class="[
                    `align-${column.align || 'left'}`,
                    {
                      'is-sortable': column.sortable,
                      'is-resize-edge': resizingKey === column.key,
                      'is-end-column': isEndColumn(column)
                    },
                    pinClass(column)
                  ]"
                  :style="pinStyles[column.key]"
                  :data-column="column.key"
                  :aria-sort="ariaSort(column)"
                  @click="onHeaderClick(column)"
                >
                  <slot
                    :name="`header-${column.key}`"
                    :column="column"
                  >
                    <span class="t-table__th-content">
                      <span class="t-table__th-label">{{ column.label }}</span>
                      <Icon
                        v-if="column.sortable"
                        :key="sortIcon(column)"
                        :icon="sortIcon(column)"
                        class="t-table__sort-icon"
                        :class="{ 'is-active': props.sort?.key === column.key }"
                        aria-hidden="true"
                      />
                    </span>
                  </slot>
                  <button
                    v-if="canPin(column)"
                    type="button"
                    class="t-table__pin"
                    :title="pinOf(column) ? props.unpinLabel : props.pinLabel"
                    :aria-label="`${pinOf(column) ? props.unpinLabel : props.pinLabel}: ${column.label || column.key}`"
                    @click.stop="togglePin(column, $event)"
                  >
                    <Icon
                      :icon="pinOf(column) ? 'ticon:pin-filled' : 'ticon:pin'"
                      aria-hidden="true"
                    />
                  </button>
                  <span
                    v-if="props.resizable && column.resizable !== false"
                    class="t-table__resizer"
                    :class="{
                      'is-active': resizingKey === column.key,
                      'is-edge': !isEndColumn(column) && column === shownColumns[shownColumns.length - 1]
                    }"
                    role="separator"
                    aria-orientation="vertical"
                    :aria-label="props.resizeLabel"
                    :aria-valuenow="widthState[column.key]"
                    tabindex="0"
                    @pointerdown="onResizeStart(column, $event)"
                    @dblclick.stop="onResizeFit(column)"
                    @keydown="onResizeKey(column, $event)"
                    @click.stop
                  />
                </th>
                <th
                  v-else
                  class="t-table__th t-table__rest"
                  aria-hidden="true"
                />
              </template>
              <th
                v-if="$slots['row-actions']"
                class="t-table__th t-table__th--actions"
                :class="{ 'is-pinned': rightPins.length > 0 }"
                :style="rightPins.length > 0 ? { right: 0 } : undefined"
                aria-hidden="true"
              />
            </tr>
          </thead>
        </Teleport>
        <tbody>
          <template v-if="props.loading">
            <tr class="t-table__state-row is-loading">
              <td
                :colspan="colspan"
                class="t-table__state-cell"
                :class="{ 'is-skeleton': !$slots.loading }"
              >
                <slot name="loading">
                  <Skeleton
                    shape="table"
                    :count="props.pageSize ? Math.min(props.pageSize, 8) : undefined"
                    :label="props.loadingText"
                  />
                </slot>
              </td>
            </tr>
          </template>
          <template v-else-if="isEmpty">
            <tr class="t-table__state-row">
              <td
                :colspan="colspan"
                class="t-table__state-cell"
              >
                <slot name="empty">
                  <span class="t-table__state-text">{{ props.emptyText }}</span>
                </slot>
              </td>
            </tr>
          </template>
          <template v-else>
            <template
              v-for="(row, index) in displayRows"
              :key="getRowKey(row)"
            >
              <tr
                class="t-table__tr"
                :class="{
                  'is-selected': isRowSelected(row),
                  'is-new': newKeys.has(getRowKey(row)),
                  'is-expanded': isExpanded(row),
                  'is-clickable': isClickable(row)
                }"
                :aria-expanded="$slots.expanded ? isExpanded(row) : undefined"
                @click="onRowClick(row, index)"
                @dblclick="emit('row-dblclick', row, index)"
              >
                <td
                  v-if="props.selectable"
                  class="t-table__td t-table__td--select"
                  :class="{ 'is-pinned': leftPins.length > 0 }"
                  :style="leftPins.length > 0 ? { left: 0 } : undefined"
                  @click.stop
                  @dblclick.stop
                >
                  <Checkbox
                    class="t-table__checkbox"
                    size="small"
                    :model-value="isRowSelected(row)"
                    :aria-label="props.selectRowLabel(index + 1)"
                    @update:model-value="toggleRow(row, $event)"
                  />
                </td>
                <td
                  v-if="isCards && $slots.card"
                  class="t-table__td t-table__card"
                >
                  <slot
                    name="card"
                    :row="row"
                  />
                </td>
                <template
                  v-for="({ key, column }, cellIndex) in isCards && $slots.card ? [] : cells"
                  :key="key"
                >
                  <td
                    v-if="column"
                    class="t-table__td"
                    :class="[
                      `align-${column.align || 'left'}`,
                      {
                        'is-resize-edge': resizingKey === column.key,
                        'is-end-column': isEndColumn(column),
                        'is-truncate': column.truncate,
                        'has-width': column.width
                      },
                      pinClass(column)
                    ]"
                    :style="pinStyles[column.key]"
                    @mouseenter="fillTitle(column, $event)"
                  >
                    <span
                      v-if="isCards && cellIndex > 0 && column.label"
                      class="t-table__card-label"
                    >{{ column.label }}</span>
                    <slot
                      :name="`cell-${column.key}`"
                      :row="row"
                      :value="getCellValue(row, column)"
                      :index="index"
                    >
                      {{ getCellValue(row, column) ?? '' }}
                    </slot>
                  </td>
                  <td
                    v-else
                    class="t-table__td t-table__rest"
                    aria-hidden="true"
                  />
                </template>
                <td
                  v-if="$slots['row-actions']"
                  class="t-table__td t-table__td--actions"
                  :class="{ 'is-pinned': rightPins.length > 0 }"
                  :style="rightPins.length > 0 ? { right: 0 } : undefined"
                  @click.stop
                  @dblclick.stop
                >
                  <span class="t-table__row-actions">
                    <slot
                      name="row-actions"
                      :row="row"
                    />
                  </span>
                </td>
              </tr>
              <tr
                v-if="$slots.expanded && isExpanded(row)"
                class="t-table__details-row"
              >
                <td
                  :colspan="colspan"
                  class="t-table__details-cell"
                >
                  <slot
                    name="expanded"
                    :row="row"
                    :index="index"
                  />
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="props.fill"
      class="t-table__edge is-bottom"
      :class="{ 'is-on': moreBelow }"
    >
      <div :style="{ right: `${gutter}px`, bottom: `${gutterBottom}px` }" />
    </div>
    <Pager
      v-if="hasPager"
      class="t-table__footer"
      :offset="props.offset"
      :limit="props.pageSize!"
      :limits="props.pageSizes"
      :total="props.total"
      :has-more="props.hasMore"
      :count="props.rows.length"
      :loading="props.loading"
      :previous-label="props.previousLabel"
      :next-label="props.nextLabel"
      :page-label="props.pageLabel"
      :of-text="props.ofText"
      :aria-label="props.pagesLabel"
      @update:offset="emit('update:offset', $event)"
      @update:limit="emit('update:pageSize', $event)"
    >
      <template
        v-if="$slots.range"
        #range="scope"
      >
        <slot
          name="range"
          v-bind="scope"
        />
      </template>
    </Pager>
  </div>
</template>

<style scoped>
.t-table {
  width: 100%;
  color: var(--t-color-text);
  font-family: var(--t-font-ui);
  font-size: var(--t-font-size-default);
  font-variant-numeric: tabular-nums;
  background: var(--t-color-surface);
  border: 1px solid var(--t-color-border);
  /* --t-table-radius: the corner radius (set it from outside, e.g. a nested radius --t-radius-nested) */
  border-radius: var(--t-table-radius, var(--t-radius-large));
  overflow: hidden;
}

/* The size of every table can be overridden from outside (data-t-table-size="comfortable", theme.css): --t-table-font, --t-table-row-height,
   --t-table-cell-pad, --t-table-pager-h, --t-table-pager-font, --t-table-pager-btn, --t-table-tag-font, --t-table-tag-pad;
   unset, the size prop applies. */
.t-table.size-mini { font-size: var(--t-table-font, var(--t-font-size-mini)); --t-table-row-h: var(--t-table-row-height, var(--t-control-h-mini)); }
.t-table.size-small { font-size: var(--t-table-font, var(--t-font-size-small)); --t-table-row-h: var(--t-table-row-height, var(--t-control-h-small)); }
.t-table.size-default { font-size: var(--t-table-font, var(--t-font-size-default)); --t-table-row-h: var(--t-table-row-height, var(--t-control-h-default)); }
.t-table.size-medium { font-size: var(--t-table-font, var(--t-font-size-medium)); --t-table-row-h: var(--t-table-row-height, var(--t-control-h-medium)); }
.t-table.size-large { font-size: var(--t-table-font, var(--t-font-size-large)); --t-table-row-h: var(--t-table-row-height, var(--t-control-h-large)); }

.t-table__scroll {
  width: 100%;
  overflow-x: auto;
}

/* Resizable columns: a grip at the end of each header; while dragging, an accent edge runs through the column. */
.t-table.is-resizable .t-table__th {
  position: relative;
  padding-right: calc(var(--t-space-3) + 9px);
}

.t-table.is-sticky-header.is-resizable .t-table__th {
  position: sticky;
}

.t-table.is-fixed-layout .t-table__el {
  table-layout: fixed;
  min-width: 100%;
}

.t-table.is-fixed-layout .t-table__td:not(.t-table__td--actions) {
  overflow: hidden;
  text-overflow: ellipsis;
}

/* The empty column: the rest of the box, so a resize changes only its own column. */
.t-table__th.t-table__rest,
.t-table__td.t-table__rest {
  padding: 0;
}

.t-table.is-resizing {
  cursor: col-resize;
  user-select: none;
}

.t-table__resizer {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: 9px;
  cursor: col-resize;
  touch-action: none;
  background: linear-gradient(var(--t-color-border-strong), var(--t-color-border-strong)) center / 1px 50% no-repeat;
  border-radius: var(--t-radius-pill);
}

/* The grip of the last column lies on the right edge of the table, next to the scrollbar of the scrolling ancestor, where its
   line reads as a second scrollbar: it shows only on hover, focus and drag. */
.t-table__resizer.is-edge {
  background: none;
}

/* A column after the free width holds the right edge: its grip is on the left. */
.t-table__th.is-end-column .t-table__resizer {
  right: auto;
  left: 0;
}

.t-table__resizer:hover,
.t-table__resizer:focus-visible,
.t-table__resizer.is-active {
  background: linear-gradient(var(--t-color-accent), var(--t-color-accent)) center / 2px 100% no-repeat;
  outline: none;
}

.t-table__th.is-resize-edge,
.t-table__td.is-resize-edge {
  box-shadow: inset -2px 0 0 var(--t-color-accent);
}

.t-table__th.is-resize-edge.is-end-column,
.t-table__td.is-resize-edge.is-end-column {
  box-shadow: inset 2px 0 0 var(--t-color-accent);
}

.t-table__th.is-resize-edge .t-table__resizer.is-active {
  background: none;
}

/* The surface of some themes is translucent: under the header and the pager lies the page colour, so no row shines through. */
.t-table.is-sticky-header {
  --t-table-ground: linear-gradient(var(--t-color-surface), var(--t-color-surface)), var(--t-color-app-bg);
}

/* Sticky header: no scroll box inside the table, so the header and the pager stick to the scrolling ancestor. */
.t-table.is-sticky-header {
  overflow: clip;
  width: max-content;
  min-width: 100%;
  box-sizing: border-box;
}

.t-table.is-sticky-header .t-table__scroll {
  overflow: visible;
}

/* Fill: the table is a flex column as high as its parent: the header row (its own table, .t-table__head), the scroll box of the
   rows, the pager. No row passes under the header, so the header has no fill of its own. Fixed layout: both tables share the
   colgroup. */
.t-table.is-fill {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  overflow: clip;
}


.t-table__head {
  flex: none;
  overflow: hidden;
  box-sizing: border-box;
}

.t-table.is-fill .t-table__scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

/* The edge with more rows beyond it: a zero-height box above and below the scroll box, its shadow lies over the rows. */
.t-table__edge {
  position: relative;
  z-index: 3;
  flex: none;
  height: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity var(--t-duration);
}

.t-table__edge.is-on {
  opacity: 1;
}

.t-table__edge > div {
  position: absolute;
  left: 0;
  height: 16px;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--t-shadow-color) 10%, transparent), transparent);
}

.t-table__edge.is-top > div {
  top: 0;
}

.t-table__edge.is-bottom > div {
  background: linear-gradient(to top, color-mix(in srgb, var(--t-shadow-color) 10%, transparent), transparent);
}

.t-table.is-fill .t-table__footer {
  flex: none;
}

/* When the rows scroll inside the table (its scroll box has a height), the vertical scrollbar runs only along the rows:
   its track starts under the header row (--t-table-head-h, default the row height); the pager is outside the box. */
.t-table.is-sticky-header .t-table__scroll::-webkit-scrollbar-track:vertical {
  margin-top: var(--t-table-head-h, var(--t-table-row-h));
}

.t-table.is-sticky-header .t-table__th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--t-table-ground);
}

.t-table.is-sticky-header .t-table__th.is-sortable:hover {
  background: linear-gradient(var(--t-color-hover), var(--t-color-hover)), var(--t-table-ground);
}

.t-table.is-sticky-header .t-table__footer {
  position: sticky;
  bottom: 0;
  z-index: 1;
  background: var(--t-table-ground);
}

.t-table__el {
  width: 100%;
  border-collapse: collapse;
  border-spacing: 0;
}

.t-table__th,
.t-table__td {
  padding: 0 var(--t-table-cell-pad, var(--t-space-3));
  text-align: left;
  vertical-align: middle;
  box-sizing: border-box;
}

.t-table__th {
  height: var(--t-table-row-h);
  background: transparent;
  color: var(--t-color-text-muted);
  font-weight: var(--t-font-weight-medium);
  font-size: 0.875em;
  border-bottom: 1px solid var(--t-color-border);
  user-select: none;
  white-space: nowrap;
}

.t-table__th.is-sortable {
  cursor: pointer;
}

.t-table__th.is-sortable:hover {
  color: var(--t-color-text);
  background: var(--t-color-hover);
}

.t-table__th.align-left,
.t-table__td.align-left { text-align: left; }
.t-table__th.align-center,
.t-table__td.align-center { text-align: center; }
.t-table__th.align-right,
.t-table__td.align-right { text-align: right; }

.t-table__th-content {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-1);
}

/* The sort arrows show only while the pointer (or the focus) is in the table; the sorted column keeps its arrow. */
.t-table__sort-icon {
  font-size: 1em;
  opacity: 0;
  transition: opacity 120ms ease;
}
.t-table:hover .t-table__sort-icon,
.t-table:focus-within .t-table__sort-icon {
  opacity: 0.5;
}
.t-table .t-table__sort-icon.is-active {
  opacity: 1;
  animation: t-table-sort-flip var(--t-duration-slow) var(--t-ease);
}
@keyframes t-table-sort-flip {
  from { transform: rotate(calc(-180deg * var(--t-motion-move))); }
}

.t-table__td {
  height: var(--t-table-row-h);
  border-bottom: 1px solid var(--t-color-border);
}

.t-table__tr:last-child .t-table__td {
  border-bottom: none;
}

.t-table__tr {
  transition: background-color 120ms ease;
}

.t-table__tr:hover {
  background: var(--t-color-hover);
}

.t-table__tr.is-selected {
  background: var(--t-color-accent-plain-bg);
}

/* Selected row: accent bar grows on the left (fades at reduced, instant at off). */
.t-table__tr .t-table__td:first-child {
  position: relative;
}

.t-table__tr .t-table__td:first-child::before {
  content: '';
  position: absolute;
  left: 0;
  top: 15%;
  bottom: 15%;
  width: 3px;
  border-radius: 2px;
  background: var(--t-color-accent);
  opacity: 0;
  transform: scaleY(calc(1 - var(--t-motion-move)));
  transition: transform var(--t-duration) var(--t-ease), opacity var(--t-duration) var(--t-ease);
}

.t-table__tr.is-selected .t-table__td:first-child::before {
  opacity: 1;
  transform: scaleY(1);
}

/* Expanded row: the details under it, on the second surface, one border below both. */
.t-table__tr.is-expanded .t-table__td {
  border-bottom: none;
}

.t-table__details-cell {
  padding: var(--t-space-2) var(--t-space-3) var(--t-space-3);
  background: var(--t-color-surface-2);
  border-bottom: 1px solid var(--t-color-border);
}

.t-table__details-row:last-child .t-table__details-cell {
  border-bottom: none;
}

.t-table__th--select,
.t-table__td--select {
  width: 2.25rem;
  padding: 0 var(--t-space-2);
  text-align: center;
}

.t-table__col--select {
  width: 2.25rem;
}

.t-table__checkbox {
  vertical-align: middle;
}

.t-table__state-row {
  cursor: default;
}

.t-table__state-row:hover {
  background: transparent;
}

.t-table__state-cell {
  position: relative;
  overflow: hidden;
  padding: var(--t-space-5) var(--t-space-3);
  text-align: center;
  color: var(--t-color-text-muted);
  border-bottom: none;
}

.t-table__state-text {
  font-size: var(--t-font-size-default);
}

/* The bars start where the cells do (the skeleton row has its own padding). */
.t-table__state-cell.is-skeleton {
  padding: 0 calc(var(--t-space-3) - var(--t-space-2));
}

.t-table__state-cell.is-skeleton :deep(.t-skeleton__row:last-child) {
  border-bottom: none;
}

/* A slot `loading` without a skeleton: a shimmer sweeps the row (hidden at reduced/off). */
.t-table__state-row.is-loading .t-table__state-cell:not(:has(.t-skeleton))::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: var(--t-motion-move);
  background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--t-color-text) 10%, transparent) 50%, transparent 70%);
  animation: t-table-sweep calc(1.1s * var(--t-motion-scale)) ease-in-out infinite;
  pointer-events: none;
}

/* Pager footer (TPager) inside the table frame. */
.t-table__footer {
  padding: var(--t-space-1) var(--t-table-cell-pad, var(--t-space-3));
  border-top: 1px solid var(--t-color-border);
}

@keyframes t-table-sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}

.t-table__tr.is-clickable {
  cursor: pointer;
}

.t-table.is-frameless {
  --t-table-ground: var(--t-color-app-bg);
  border: 0;
  border-radius: 0;
  background: transparent;
}

/* In a card the sticky header takes the fill of the card, not of the page. */
.t-card--outline .t-table.is-frameless {
  --t-table-ground: linear-gradient(var(--t-color-surface), var(--t-color-surface)), var(--t-color-app-bg);
}

/* One line. Outside the fixed layout the cell needs a limit: the width of its column, else 20rem. */
.t-table__td.is-truncate {
  max-width: 20rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.t-table__td.is-truncate.has-width {
  max-width: 0;
}

.t-table.is-fixed-layout .t-table__td.is-truncate {
  max-width: none;
}

/* Row actions: a column as wide as its buttons. */
.t-table .t-table__td--actions {
  overflow: visible;
  text-align: right;
}

.t-table__row-actions {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-1);
  width: max-content;
  vertical-align: middle;
}

@media (hover: hover) {
  .t-table.is-actions-hover .t-table__tr:not(:hover, :focus-within) .t-table__row-actions {
    opacity: 0;
  }
}

/* Pinned columns: they stay at their edge over the cells that scroll sideways. They have no fill of their own, so they look as the
   rest of the row on any ground (also a glass sheet); the cells that pass under them are blurred away. The borders are of the cells
   (a collapsed border belongs to the table and does not stick). */
.t-table.has-pins {
  isolation: isolate;
}

.t-table.has-pins .t-table__el {
  border-collapse: separate;
}

.t-table.has-pins .t-table__tr {
  transition: none;
}

.t-table.has-pins.is-sticky-header .t-table__th,
.t-table.has-pins.is-sticky-header .t-table__footer {
  z-index: 2;
}

.t-table.has-pins .t-table__td.is-pinned {
  position: sticky;
  z-index: 1;
}

.t-table.has-pins .t-table__th.is-pinned {
  position: sticky;
  z-index: 3;
}

.t-table.is-hidden-left .is-pinned,
.t-table.is-hidden-right .is-pinned {
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
}

/* The shadow on the inner edge, only while cells are hidden under it: --t-table-pin-shadow, --t-table-pin-shadow-size. The spread
   keeps it even along the rows, the clip leaves only the inner side. */
.t-table.is-hidden-left .is-pin-edge-left:not(.is-resize-edge) {
  box-shadow: -24px 0 var(--t-table-pin-shadow-size) 24px var(--t-table-pin-shadow);
  clip-path: inset(0 calc(-1 * var(--t-table-pin-shadow-size)) 0 0);
}

.t-table.is-hidden-right .is-pin-edge-right:not(.is-resize-edge) {
  box-shadow: 24px 0 var(--t-table-pin-shadow-size) 24px var(--t-table-pin-shadow);
  clip-path: inset(0 0 0 calc(-1 * var(--t-table-pin-shadow-size)));
}

/* The pin of the header, over the end of the cell (it takes no width): under the pointer, on focus and always on a touch screen. */
.t-table.has-pin-buttons:not(.is-sticky-header) .t-table__th {
  position: relative;
}

.t-table__pin {
  position: absolute;
  top: 50%;
  right: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-top: -11px;
  padding: 0;
  border: 0;
  border-radius: var(--t-radius-small);
  background: var(--t-color-surface-2);
  color: var(--t-color-text-muted);
  font-size: 14px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 120ms ease;
}

.t-table__th.align-right .t-table__pin {
  right: auto;
  left: 10px;
}

.t-table__th:hover .t-table__pin,
.t-table__pin:focus-visible {
  opacity: 1;
}

.t-table__pin:hover {
  color: var(--t-color-text);
}

@media (hover: none) {
  .t-table__pin {
    background: none;
    opacity: 0.4;
  }
}

/* Cards: no header and no frame, every row is a card; the pager and the states stay. */
.t-table.is-cards {
  width: 100%;
  min-width: 0;
  border: 0;
  background: none;
}

.t-table.is-cards .t-table__head,
.t-table.is-cards thead,
.t-table.is-cards colgroup {
  display: none;
}

.t-table.is-cards .t-table__el,
.t-table.is-cards .t-table__state-row,
.t-table.is-cards .t-table__state-cell,
.t-table.is-cards .t-table__details-row,
.t-table.is-cards .t-table__details-cell {
  display: block;
}

.t-table.is-cards tbody {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
}

.t-table.is-cards .t-table__tr {
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-sizing: border-box;
  padding: var(--t-space-3);
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-medium);
  background: var(--t-color-surface);
}

.t-table.is-cards .t-table__tr:hover {
  background: linear-gradient(var(--t-color-hover), var(--t-color-hover)), var(--t-color-surface);
}

.t-table.is-cards .t-table__tr.is-selected {
  border-color: var(--t-color-accent);
}

.t-table.is-cards .t-table__td {
  display: block;
  width: auto;
  min-width: 0;
  max-width: 100%;
  height: auto;
  padding: 0;
  border: 0;
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
}

.t-table.is-cards .t-table__td:first-child::before {
  content: none;
}

.t-table__card-label {
  margin-inline-end: var(--t-space-2);
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-small);
}

.t-table.is-cards .t-table__footer {
  border-top: 0;
}

/* Wrap: by the width of the table itself, not of the screen. */
.t-table.is-wrap {
  width: 100%;
  container: t-table / inline-size;
}

@container t-table (max-width: 480px) {
  .t-table.is-wrap .t-table__head,
  .t-table.is-wrap thead,
  .t-table.is-wrap colgroup,
  .t-table.is-wrap .t-table__rest,
  .t-table.is-wrap .t-table__td:empty {
    display: none;
  }

  .t-table.is-wrap .t-table__el {
    display: block;
    width: auto !important; /* over the inline width of the fixed layout */
    min-width: 0;
  }

  .t-table.is-wrap tbody,
  .t-table.is-wrap .t-table__state-row,
  .t-table.is-wrap .t-table__state-cell,
  .t-table.is-wrap .t-table__details-row,
  .t-table.is-wrap .t-table__details-cell {
    display: block;
  }

  .t-table.is-wrap .t-table__tr {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px var(--t-space-2);
    padding: var(--t-space-2) var(--t-space-3);
    border-bottom: 1px solid var(--t-color-border);
  }

  .t-table.is-wrap .t-table__tr:last-child {
    border-bottom: 0;
  }

  .t-table.is-wrap .t-table__td {
    width: auto;
    max-width: 100%;
    height: auto;
    padding: 0;
    border: 0;
  }

  .t-table.is-wrap .t-table__td:first-child:not(.t-table__td--select),
  .t-table.is-wrap .t-table__td--select + .t-table__td {
    flex: 1 1 auto;
    min-width: 0;
    overflow-wrap: anywhere;
  }
}
</style>
