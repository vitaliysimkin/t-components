<script setup lang="ts" generic="M extends string | string[]">
// One picker of a related record (a team, a user, a role, a record of the app). Modes: `single` (a form field), `filter` (small, for the
// filters strip of a list), `multi` (a tag per record and a field that adds), `readonly` (tags only).
// A row: the avatar or the icon (a circle of the same size) and the name; a record with `level` is indented under its parent.
// With `storageKey` the records this browser picks most often are first. Nothing chosen: '' (multi: []).
import { computed, h, ref, shallowRef } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import TAvatar from './TAvatar.vue'
import TLink from './TLink.vue'
import TSelect from './TSelect.vue'
import TTag from './TTag.vue'

export interface TPickerItem {
  id: string
  label: string
  /** More text the search finds (a login, an email, an id); not shown. */
  search?: string
  /** The depth in a tree (0 = top); the items are in the order of the tree. */
  level?: number
  icon?: string
  /** An avatar instead of the icon: the URL of the photo, `''` = the initials. */
  avatar?: string
  /** The colour of the person, any CSS colour. */
  avatarColor?: string
  /** The page of the record: its tag links there. */
  to?: RouteLocationRaw | string
  /** `multi`: the tag has no ✕. */
  fixed?: boolean
}

export interface TEntityPickerProps<M extends string | string[] = string | string[]> {
  modelValue: M
  items?: TPickerItem[]
  /** Finds the records on the server instead of `items`. */
  load?: (query: string) => Promise<TPickerItem[]>
  mode?: 'single' | 'filter' | 'multi' | 'readonly'
  /** The icon of a record without its own `icon` or `avatar`. */
  icon?: string
  /** The full localStorage key of the pick counts. */
  storageKey?: string
  /** The text of an empty field. */
  emptyLabel?: string
  ariaLabel?: string
  inputId?: string
  error?: boolean
  disabled?: boolean
  clearable?: boolean
  size?: 'small' | 'default'
  /** The last row offers to add the typed text when no record has this name. */
  create?: boolean
  createLabel?: (text: string) => string
  emptyText?: string
  loadingText?: string
  /** `aria-label` of the cross of a tag */
  removeLabel?: string
}

const props = withDefaults(defineProps<TEntityPickerProps<M>>(), {
  items: () => [],
  mode: 'single',
  emptyLabel: '',
  clearable: true,
  size: 'default',
  createLabel: (text: string) => `Add "${text}"`,
  emptyText: 'Nothing found',
  loadingText: 'Loading…',
  removeLabel: 'Remove',
})
const emit = defineEmits<{ 'update:modelValue': [value: M]; create: [text: string] }>()

// The records the server found: a picked one keeps its name.
const known = shallowRef(new Map<string, TPickerItem>())
const picked = computed<string[]>(() => {
  const v: string | string[] = props.modelValue
  return typeof v === 'string' ? (v ? [v] : []) : v
})
const pickedItems = computed<TPickerItem[]>(() =>
  picked.value.map(id => props.items.find(x => x.id === id) ?? known.value.get(id) ?? { id, label: id }))

// ---- the records picked most often
const TOP = 'top:'
function readCounts(): Record<string, number> {
  try {
    const v: unknown = props.storageKey && JSON.parse(localStorage.getItem(props.storageKey) ?? '{}')
    return v && typeof v === 'object' ? (v as Record<string, number>) : {}
  } catch {
    return {}
  }
}
const counts = ref(readCounts())
function count(id: string) {
  if (!props.storageKey) return
  const now = readCounts()
  counts.value = { ...now, [id]: (now[id] ?? 0) + 1 }
  try {
    localStorage.setItem(props.storageKey, JSON.stringify(counts.value))
  } catch {
    // Storage is off: the order stays for this page only.
  }
}

// ---- the options
const CREATE = 'create:'
const query = ref('')
interface Option extends Record<string, unknown> {
  value: string
  label: string
  item: TPickerItem
}
const option = (item: TPickerItem, value = item.id): Option => ({ value, label: item.label, item })
const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()
/** The row "Add …" for a text that is not the name of a record. */
const createRow = (text: string, list: TPickerItem[]): Option[] =>
  props.create && text && ![...list, ...pickedItems.value].some(x => same(x.label, text))
    ? [option({ id: CREATE, label: props.createLabel(text), icon: 'system-uicons:plus' }, CREATE)]
    : []
const options = computed<Option[]>(() => {
  const list = props.items.filter(x => props.mode !== 'multi' || !picked.value.includes(x.id))
  if (query.value) return [...list.map(x => option(x)), ...createRow(query.value, list)]
  const of = (x: TPickerItem) => counts.value[x.id] ?? 0
  const top = list
    .filter(of)
    .sort((a, b) => of(b) - of(a))
    .slice(0, 3)
  // A tree stays whole, so its frequent records are repeated on top; the records of a flat list move up.
  const tree = list.some(x => x.level)
  return [
    ...top.map(x => option({ ...x, level: 0 }, tree ? TOP + x.id : x.id)),
    ...list.filter(x => tree || !top.includes(x)).map(x => option(x)),
  ]
})
const matches = (x: Option, q: string) =>
  x.value === CREATE || `${x.label} ${x.item.search ?? ''}`.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())
const loadOptions = computed(() => {
  const load = props.load
  return load && (async (q: string) => {
    const list = await load(q)
    known.value = new Map([...known.value, ...list.map(x => [x.id, x] as const)])
    return [...list.map(x => option(x)), ...createRow(q.trim(), list)]
  })
})

// TSelect sends null both for ✕ and for an erased search text. Only ✕ clears the value: erased text hides it until the field is left.
const erased = ref(false)
function settle() {
  query.value = ''
  erased.value = false
}
function choose(value: unknown) {
  if (value == null || value === '') {
    erased.value = true
    return
  }
  const raw = String(value)
  if (raw === CREATE) {
    const text = query.value
    settle()
    emit('create', text)
    return
  }
  const id = raw.startsWith(TOP) ? raw.slice(TOP.length) : raw
  settle()
  count(id)
  emit('update:modelValue', (props.mode === 'multi' ? [...picked.value, id] : id) as M)
}
function clear() {
  settle()
  emit('update:modelValue', '' as M)
}
const remove = (id: string) => emit('update:modelValue', picked.value.filter(x => x !== id) as M)
const inputProps = computed(() => ({
  ...(props.inputId ? { id: props.inputId } : {}),
  'aria-label': props.ariaLabel,
  'onUpdate:modelValue': (v: unknown) => void (query.value = String(v ?? '').trim()),
  onBlur: settle,
}))

const Row = ({ x, listed }: { x: TPickerItem; listed?: boolean }) => {
  const person = x.avatar !== undefined || !!x.avatarColor
  const icon = x.icon ?? props.icon
  const indent = listed && x.level && !query.value
  return h(
    'span',
    {
      class: 't-entity-picker__row',
      style: indent ? { paddingInlineStart: `calc(${x.level} * var(--t-space-4))` } : undefined,
    },
    [
      person || icon
        ? h(TAvatar, {
            size: 'small',
            class: 't-entity-picker__face',
            ...(person ? { name: x.label, src: x.avatar || undefined, color: x.avatarColor } : { icon }),
          })
        : null,
      x.to && !listed
        ? h(TLink, { to: x.to, class: 't-entity-picker__name' }, () => x.label)
        : h('span', { class: 't-entity-picker__name' }, x.label),
    ],
  )
}
Row.props = ['x', 'listed']
</script>

<template>
  <div
    class="t-entity-picker"
    :class="`t-entity-picker--${mode}`"
    @keydown.esc="settle"
  >
    <template v-if="mode === 'multi' || mode === 'readonly'">
      <TTag
        v-for="x in pickedItems"
        :key="x.id"
        :removable="mode === 'multi' && !disabled && !x.fixed"
        :remove-label="removeLabel"
        :data-id="x.id"
        @remove="remove(x.id)"
      >
        <Row :x="x" />
      </TTag>
      <span
        v-if="mode === 'readonly' && !picked.length"
        class="t-entity-picker__empty"
      >{{ emptyLabel }}</span>
    </template>
    <TSelect
      v-if="mode !== 'readonly'"
      class="t-entity-picker__field"
      :model-value="mode === 'multi' || erased ? null : (picked[0] ?? null)"
      :options="options"
      :load-options="loadOptions"
      value-key="value"
      label-key="label"
      value-mode="value"
      searchable
      :filter-fn="matches"
      :clearable="clearable && mode !== 'multi' && picked.length > 0"
      :size="mode === 'filter' ? 'small' : size"
      :placeholder="emptyLabel"
      :error="error"
      :disabled="disabled"
      :empty-text="emptyText"
      :loading-text="loadingText"
      :input-props="inputProps"
      @update:model-value="choose"
      @clear="clear"
    >
      <template #option="{ option: o }">
        <Row
          :x="o.item"
          :listed="true"
        />
      </template>
    </TSelect>
  </div>
</template>

<!-- Not scoped: the rows are also drawn in the panel of TSelect (in body). -->
<style>
.t-entity-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-2);
  width: 100%;
  min-width: 0;
}

.t-entity-picker--filter {
  flex: 0 1 200px;
  width: auto;
  min-width: 140px;
}

.t-entity-picker--readonly {
  display: inline-flex;
  width: auto;
}

.t-entity-picker__field {
  flex: 1 1 140px;
  min-width: 0;
}

.t-entity-picker__row {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-2);
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
}

.t-entity-picker__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.t-entity-picker .t-tag a.t-entity-picker__name {
  color: inherit;
}

.t-entity-picker__empty {
  color: var(--t-color-text-muted);
}
</style>
