<script setup lang="ts" generic="M extends boolean = false">
import { computed, nextTick, ref } from 'vue'
import TDot from './TDot.vue'
import TDropdown from './TDropdown.vue'
import TIcon from './TIcon.vue'
import TInput from './TInput.vue'
import TMenu from './TMenu.vue'
import OptionList from './OptionList.vue'
import { OptionMark, optionRow, summaryText, useActiveRow, useOptionSearch, type OptionRow, type OptionValue } from './useOptions'
import type { TOption, TTone } from './types'

export interface TFilterPillProps<M extends boolean = boolean> {
  label: string
  icon?: string
  /** The text after the label; without it the text comes from the chosen options. */
  value?: string
  /** The accent look; without it: something is chosen. */
  active?: boolean
  /** A cross at the end of the pill. */
  removable?: boolean
  removeLabel?: string
  /** A dot of the state in place of the icon. */
  dot?: TTone
  modelValue?: OptionValue | OptionValue[] | null
  /** `value`, `label`, also `icon`, `dot`, `avatar` (photo URL, `''` = initials), `avatarColor`, `disabled`; with `load`: fixed rows above the found ones. */
  options?: TOption[]
  /** Several values: the model is an array, the menu stays open on a choice. */
  multiple?: M & boolean
  /** Finds the records on the server. */
  load?: (query: string) => Promise<TOption[]>
  searchable?: boolean
  /** The row and the text for "nothing chosen" */
  allLabel?: string
  /** The text for three values and more. */
  summary?: (count: number) => string
  searchPlaceholder?: string
  emptyText?: string
  loadingText?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<TFilterPillProps<M>>(), {
  active: undefined,
  options: () => [],
  allLabel: 'All',
  summary: (n: number) => `${n} selected`,
  removeLabel: 'Remove',
  searchPlaceholder: 'Search',
  emptyText: 'Nothing found',
  loadingText: 'Loading…',
})

const emit = defineEmits<{
  /** `null` (or `[]`): the row "all". */
  'update:modelValue': [value: M extends true ? OptionValue[] : OptionValue | null]
  remove: []
  'update:open': [open: boolean]
}>()

defineSlots<{
  /** In place of the menu. */
  default?(p: { close: () => void }): unknown
}>()

const valueOf = (o: TOption) => (typeof o === 'object' ? o.value : o) as OptionValue
const labelOf = (o: TOption) => String(typeof o === 'object' ? o.label ?? o.value : o)

const { query, found, loading, known, ensure } = useOptionSearch<TOption>({
  load: () => props.load,
  debounce: () => 250,
  valueOf,
})

const chosen = computed<OptionValue[]>(() => {
  const v = props.modelValue
  return Array.isArray(v) ? v : v == null || v === '' ? [] : [v]
})
const isChosen = (o: TOption) => chosen.value.includes(valueOf(o))
const row = (o: TOption) => optionRow(o, valueOf(o), labelOf(o), isChosen(o))
const chosenOptions = computed(() => chosen.value.map(v => props.options.find(o => valueOf(o) === v) ?? known.value.get(v) ?? v))

const text = computed(() => props.value
  ?? (chosen.value.length ? summaryText(chosenOptions.value.map(labelOf), props.summary) : props.allLabel))
const isSet = computed(() => props.active ?? chosen.value.length > 0)

// ---- the rows: "all", the fixed ones, the chosen, the found
const plain = computed(() => !props.searchable && !props.load && !props.multiple)
const hasSearch = computed(() => props.searchable || !!props.load)
const allRow = computed<OptionRow>(() => ({
  value: null, label: props.allLabel, option: null, selected: !chosen.value.length, disabled: false, icon: props.icon,
}))
const hits = computed(() => {
  if (!props.load) {
    const q = query.value.trim().toLowerCase()
    return props.options.filter(o => labelOf(o).toLowerCase().includes(q))
  }
  const fixed = new Set(props.options.map(valueOf))
  return [
    ...chosenOptions.value.filter(o => !fixed.has(valueOf(o))),
    ...found.value.filter(o => !isChosen(o) && !fixed.has(valueOf(o))),
  ]
})
const fixedRows = computed(() => {
  const list = [allRow.value, ...(props.load ? props.options.map(row) : [])]
  return list.map((x, i) => ({ ...x, line: hasSearch.value && i === list.length - 1 }))
})
const rows = computed<OptionRow[]>(() => [...fixedRows.value, ...hits.value.map(row)])
const state = computed(() => hits.value.length ? '' : loading.value ? props.loadingText : props.emptyText)
const { active: activeRow, step, current } = useActiveRow(rows)

const menuItems = computed(() => [allRow.value, ...props.options.map(row)].map(x => ({
  id: String(x.value ?? ''), label: x.label, selected: x.selected, disabled: x.disabled, row: x,
})))

// ---- open, choose, close
const dropdown = ref<InstanceType<typeof TDropdown>>()
const button = ref<HTMLButtonElement>()
const pop = ref<HTMLElement>()
const isOpen = ref(false)

function close() {
  // The focus leaves with the menu: it goes back to the pill.
  const inside = pop.value?.contains(document.activeElement)
  dropdown.value?.close()
  if (inside) button.value?.focus()
}
async function onOpen(open: boolean) {
  isOpen.value = open
  emit('update:open', open)
  if (!open) return
  query.value = ''
  ensure()
  activeRow.value = Math.max(0, rows.value.findIndex(x => x.selected))
  await nextTick()
  pop.value?.querySelector<HTMLInputElement>('.t-filter-pill__search input')?.focus({ preventScroll: true })
}
// The text the user typed: the first hit is the active row, not a fixed one.
function onSearch(value: string | number) {
  query.value = String(value)
  activeRow.value = query.value && hits.value.length ? fixedRows.value.length : 0
}
function pick(x: OptionRow) {
  const send = (value: OptionValue | OptionValue[] | null) => emit('update:modelValue', value as never)
  if (x.value === null) send(props.multiple ? [] : null)
  else if (!props.multiple) send(x.value)
  else return send(x.selected ? chosen.value.filter(v => v !== x.value) : [...chosen.value, x.value])
  close()
}
function onKeydown(event: KeyboardEvent) {
  if (!isOpen.value || plain.value || !pop.value?.querySelector('.t-option-menu')) return
  const run = {
    ArrowDown: () => step(1),
    ArrowUp: () => step(-1),
    Enter: () => { const x = current(); if (x) pick(x) },
  }[event.key]
  if (!run) return
  event.preventDefault()
  run()
}
</script>

<template>
  <TDropdown
    ref="dropdown"
    :close-on-panel-click="false"
    :disabled="disabled"
    card
    @update:is-open="onOpen"
  >
    <template #trigger="{ triggerProps }">
      <span
        class="t-filter-pill"
        :class="{ 'is-set': isSet }"
      >
        <button
          ref="button"
          type="button"
          class="t-filter-pill__main"
          aria-haspopup="true"
          :aria-expanded="isOpen"
          :disabled="disabled"
          v-bind="triggerProps"
          @keydown="onKeydown"
        >
          <TDot
            v-if="dot"
            :tone="dot"
          />
          <TIcon
            v-else-if="icon"
            :icon="icon"
          />
          <span class="t-filter-pill__label">{{ label }}:</span>
          <b class="t-filter-pill__value">{{ text }}</b>
          <TIcon icon="system-uicons:chevron-down" />
        </button>
        <button
          v-if="removable"
          type="button"
          class="t-filter-pill__remove"
          :aria-label="removeLabel"
          :disabled="disabled"
          @click="emit('remove')"
        >
          <TIcon icon="ticon:close" />
        </button>
      </span>
    </template>
    <div
      ref="pop"
      class="t-filter-pill__pop"
    >
      <slot :close="close">
        <TMenu
          v-if="plain"
          class="t-filter-pill__menu"
          :items="menuItems"
          selectable
          :aria-label="label"
          @select="pick(menuItems.find(x => x.id === $event.id)!.row)"
        >
          <template #item="{ item }">
            <OptionMark :row="(item as typeof menuItems[number]).row" />
            <span class="t-filter-pill__name">{{ item.label }}</span>
          </template>
        </TMenu>
        <template v-else>
          <div
            v-if="hasSearch"
            class="t-filter-pill__search"
            @keydown="onKeydown"
          >
            <TInput
              :model-value="query"
              size="small"
              prefix-icon="system-uicons:search"
              :placeholder="searchPlaceholder"
              :aria-label="searchPlaceholder"
              @update:model-value="onSearch"
            />
          </div>
          <OptionList
            v-model:active="activeRow"
            menu
            check
            :rows="rows"
            :state="state"
            :multiple="multiple"
            :aria-label="label"
            @pick="pick"
            @mousedown.prevent
          />
        </template>
      </slot>
    </div>
  </TDropdown>
</template>

<style scoped>
.t-filter-pill {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  height: 30px;
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-pill);
  background: var(--t-color-surface);
  color: var(--t-color-text);
  font-size: var(--t-font-size-small);
}

.t-filter-pill.is-set {
  border-color: var(--t-color-accent);
  background: var(--t-color-accent-plain-bg);
}

.t-filter-pill__main {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 100%;
  padding: 0 var(--t-space-3);
  border: 0;
  border-radius: inherit;
  background: none;
  color: inherit;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

.t-filter-pill__main > :not(.t-filter-pill__value) {
  flex: none;
}

.t-filter-pill button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.t-filter-pill__label {
  color: var(--t-color-text-muted);
}

.t-filter-pill__value {
  overflow: hidden;
  font-weight: var(--t-font-weight-medium);
  text-overflow: ellipsis;
}

.t-filter-pill__remove {
  display: inline-flex;
  padding: 0 var(--t-space-2) 0 0;
  border: 0;
  background: none;
  color: var(--t-color-text-muted);
  cursor: pointer;
}

.t-filter-pill__pop {
  min-width: 200px;
  max-width: calc(100vw - 18px);
}

.t-filter-pill__menu {
  max-height: 20em;
  overflow: auto;
}

.t-filter-pill__menu :deep(.t-menu__item) {
  flex: none;
}

.t-filter-pill__name {
  flex: 1;
}

.t-filter-pill__search {
  padding: var(--t-space-2) var(--t-space-2) var(--t-space-1);
}
</style>
