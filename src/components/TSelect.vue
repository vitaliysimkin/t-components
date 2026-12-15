<script setup lang="ts" generic="T extends TOption, M extends boolean = false">
// Select: choose from options (strings/numbers/objects)
// Autocomplete: free text input with string suggestions
import { ref, computed, watch } from 'vue'
import Icon from './TIcon.vue'
import TInput from './TInput.vue'
import TDropdown from './TDropdown.vue'
import TTag from './TTag.vue'
import OptionList from './OptionList.vue'
import { OptionMark, optionRow, summaryText, useActiveRow, useOptionSearch, type OptionRow } from './useOptions'
import type { TElementSize, TOption } from './types'

// `valueMode: 'value'` emits a primitive derived from the option via `valueKey`,
// so `modelValue` for that mode is `string | number | null`. Representing both
// modes in a single generic would require overloads that Vue's <script setup>
// does not support, so the prop type here is a union. When `valueMode: 'option'`
// (default) `modelValue` is `T | null`.
// An option may also carry `icon`, `dot` (TTone), `avatar` (photo URL, '' = initials), `avatarColor` and `disabled`.
export interface TSelectProps<T extends TOption = TOption, M extends boolean = boolean> {
  autocomplete?: boolean
  options?: T[]
  modelValue?: T | string | number | null | (T | string | number)[]
  disabled?: boolean
  error?: string | boolean
  placeholder?: string
  clearable?: boolean
  size?: TElementSize
  valueKey?: string | ((option: T) => string)
  labelKey?: string | ((option: T) => string)
  iconKey?: string
  searchable?: boolean
  loading?: boolean
  emptyText?: string
  loadingText?: string
  filterFn?: (option: T, query: string) => boolean
  loadOptions?: (query: string) => Promise<T[]>
  filterLoaded?: boolean
  debounce?: number
  valueMode?: 'option' | 'value'
  inputProps?: Record<string, unknown>
  /** Several values: the model is an array, the list stays open on a choice. */
  multiple?: M & boolean
  /** The text of the field for three values and more. */
  summary?: (count: number) => string
  /** `multiple`: the chosen values are removable tags in the field. */
  tags?: boolean
  /** `aria-label` of the cross of a tag */
  removeLabel?: string
}

const props = withDefaults(defineProps<TSelectProps<T, M>>(), {
  autocomplete: false,
  options: () => [] as unknown as T[],
  valueKey: 'value',
  labelKey: 'label',
  iconKey: '',
  emptyText: 'No options',
  loadingText: 'Loading...',
  debounce: 300,
  valueMode: 'option',
  inputProps: () => ({}),
  error: false,
  summary: (n: number) => `${n} selected`,
  removeLabel: 'Remove',
})

const dropdownRef = ref<InstanceType<typeof TDropdown> | null>(null)
const isOpen = ref(false)
const emit = defineEmits<{
  'update:modelValue': [value: M extends true ? (T | string | number)[] : T | string | number | null]
  'clear': []
  'load-error': [error: unknown]
  'open': []
  'close': []
}>()

const slots = defineSlots<{
  option?(p: { option: T; selected: boolean; active: boolean }): unknown
  /** In place of the list; the button and the frame stay. */
  panel?(p: { close: () => void; query: string }): unknown
  /** With `panel`: the content of the closed field. */
  value?(): unknown
}>()

type Model = T | string | number | null | (T | string | number)[]
const send = (value: Model) => emit('update:modelValue', value as never)

const { query: searchQuery, found, loading: internalLoading, known, ensure } = useOptionSearch<T>({
  load: () => props.loadOptions,
  debounce: () => props.debounce,
  valueOf: option => getValue(option),
  onError: error => emit('load-error', error),
})

function commitAutocompleteValue() {
  if (props.autocomplete && searchQuery.value) {
    send(searchQuery.value)
  }
}

// Determine which options to use (async or sync)
const isAsyncMode = computed(() => !!props.loadOptions)
const currentOptions = computed(() => isAsyncMode.value ? found.value : props.options)
const isLoading = computed(() => props.loading || internalLoading.value)

// Helper to get value from option
function getValue(option: TOption): string | number {
  if (typeof option === 'string' || typeof option === 'number') {
    return option
  }
  if (typeof props.valueKey === 'function') return props.valueKey(option as T)
  return option[props.valueKey] as string | number
}

// Helper to get label from option
function getLabel(option: TOption): string {
  if (typeof option === 'string' || typeof option === 'number') {
    return option.toString()
  }
  if (typeof props.labelKey === 'function') return props.labelKey(option as T)
  if (option[props.labelKey] !== undefined) {
    return String(option[props.labelKey])
  }
  return String(getValue(option))
}

function isOptionLike(value: unknown): value is TOption {
  return typeof value === 'string' || typeof value === 'number' || (typeof value === 'object' && value !== null)
}

// Resolve the current modelValue to a concrete option so we can render its label.
// In `valueMode: 'value'` the modelValue is a primitive (the option's valueKey), so we
// look the matching option up in the available list and render its labelKey. If it
// isn't there yet (e.g. async options not loaded), fall back to the raw primitive.
// In `valueMode: 'option'` the modelValue already is the option.
const selectedOption = computed<TOption | null>(() => {
  const mv = props.modelValue
  if (mv == null) return null
  if (props.valueMode === 'value') {
    if (Array.isArray(mv)) return null
    return optionOf(mv) ?? (isOptionLike(mv) ? mv : null)
  }
  return isOptionLike(mv) ? mv : null
})

// The option of a value: listed now, given in `options` or loaded before.
const optionOf = (value: unknown): T | undefined =>
  [...currentOptions.value, ...props.options].find(option => getValue(option) === value) ?? known.value.get(value as string)

// ---- several values
const hasPanel = computed(() => !!slots.panel)
/** The field draws its own content and buttons: several values or a panel. */
const own = computed(() => props.multiple || hasPanel.value)
const chosen = computed<(T | string | number)[]>(() => props.multiple && Array.isArray(props.modelValue) ? props.modelValue : [])
const valueOf = (item: T | string | number) => props.valueMode === 'value' ? item as string | number : getValue(item)
const chosenRows = computed(() => chosen.value.map((item) => {
  const option = props.valueMode === 'value' ? optionOf(item) ?? item : item
  return toRow(option, true)
}))
const typing = computed(() => isOpen.value && !!props.searchable)
const ownText = computed(() => props.tags ? '' : summaryText(chosenRows.value.map(row => row.label), props.summary))
const showTags = computed(() => !!props.multiple && props.tags && chosen.value.length > 0)
const showValue = computed(() => hasPanel.value && !!slots.value && !typing.value)
const showClear = computed(() => props.clearable && !props.disabled
  && (props.multiple ? chosen.value.length > 0 : props.modelValue != null && props.modelValue !== ''))
const fieldPlaceholder = computed(() => {
  if (!own.value) return props.placeholder
  if (showTags.value || showValue.value) return undefined
  return (typing.value && ownText.value) || props.placeholder
})

function toggle(option: T | string | number) {
  const value = getValue(option)
  const on = chosen.value.some(item => valueOf(item) === value)
  send(on
    ? chosen.value.filter(item => valueOf(item) !== value)
    : [...chosen.value, props.valueMode === 'value' ? value : option])
}

// The tags and the marks are not the input: a press on them keeps the focus in it.
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
function onTriggerMousedown(event: MouseEvent) {
  if (!own.value || (event.target as Element).closest('input, button, a')) return
  event.preventDefault()
  triggerRef.value?.querySelector('input')?.focus()
}
// The cross of a tag does not open the list.
function onTagClick(event: MouseEvent) {
  if ((event.target as Element).closest('button')) event.stopPropagation()
}

// Get display label for selected value.
// Use `!= null` so falsy-but-valid values (`0`, `''`, `false`) are still rendered.
const displayLabel = computed(() => {
  if (own.value) {
    if (typing.value) return searchQuery.value
    return props.multiple ? ownText.value : !showValue.value && selectedOption.value != null ? getLabel(selectedOption.value) : ''
  }
  if (isOpen.value && (props.searchable || props.autocomplete)) {
    return searchQuery.value || (selectedOption.value != null ? getLabel(selectedOption.value) : '')
  }

  return selectedOption.value != null ? getLabel(selectedOption.value) : ''
})

// Filter options based on search query
const filteredOptions = computed(() => {
  // In async mode, don't filter - options are already filtered by the server (unless `filterLoaded`)
  if (isAsyncMode.value && !props.filterLoaded) {
    return currentOptions.value
  }
  
  if ((!props.searchable && !props.autocomplete) || !searchQuery.value) {
    return currentOptions.value
  }
  
  const query = searchQuery.value
  return currentOptions.value.filter(option => {
    if (props.filterFn) {
      return props.filterFn(option, query)
    }
    // Default filtering: case-insensitive includes
    const label = getLabel(option).toLowerCase()
    return label.includes(query.toLowerCase())
  })
})

const toRow = (option: TOption, selected: boolean) =>
  optionRow(option, getValue(option), getLabel(option), selected, props.iconKey || 'icon')
const rows = computed(() => isLoading.value ? [] : filteredOptions.value.map(option => toRow(option, isSelected(option))))
const listState = computed(() => isLoading.value ? props.loadingText : rows.value.length ? '' : props.emptyText)
const { active: activeIndex, step, current } = useActiveRow(rows)
const activateSelected = () => { activeIndex.value = Math.max(0, rows.value.findIndex(row => row.selected)) }

watch(isOpen, (open) => {
  if (open) {
    if (isAsyncMode.value && !hasPanel.value) ensure()
    activateSelected()
    emit('open')
  } else {
    if (own.value) searchQuery.value = ''
    emit('close')
  }
})

function isSelected(option: T): boolean {
  // `== null` so falsy-but-valid values (`0`, `''`, `false`) still compare.
  if (props.modelValue == null) return false
  if (props.multiple) return chosen.value.some(item => valueOf(item) === getValue(option))
  if (props.valueMode === 'value') {
    // In 'value' mode the modelValue is a primitive (string | number).
    return getValue(option) === props.modelValue
  }
  // In 'option' mode modelValue is an option object/primitive of type T.
  // Narrow via typeof so we don't rely on a lying cast.
  const mv = props.modelValue
  if (isOptionLike(mv)) {
    return getValue(option) === getValue(mv)
  }
  return false
}

function pick(row: OptionRow) {
  const option = row.option as T
  if (props.multiple) return toggle(option)
  send(props.valueMode === 'value' ? getValue(option) : option)
  searchQuery.value = ''
  dropdownRef.value?.close()
}

function handleClear() {
  send(props.multiple ? [] : null)
  emit('clear')
  searchQuery.value = ''
  dropdownRef.value?.close()
}

function handleInputChange(value: string | number) {
  if (props.searchable || props.autocomplete) {
    searchQuery.value = value?.toString() || ''
    if (!searchQuery.value && !own.value) {
      // If search query is cleared it means user deleted selected value
      send(null)
    }
    if (!isOpen.value) {
      dropdownRef.value?.open()
    }
  }
}

function handleBlur() {
  if (props.autocomplete) commitAutocompleteValue()
  setTimeout(() => {
    if (!isOpen.value) {
      searchQuery.value = ''
    }
  }, 200)
}

function handleClose() {
  if (props.autocomplete) commitAutocompleteValue()
  searchQuery.value = ''
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  // The keys of an open panel belong to its content; the arrow down goes into it.
  if (hasPanel.value && isOpen.value && event.key !== 'Escape') {
    if (event.key === 'Enter') event.preventDefault()
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      panelRef.value?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]')?.focus()
    }
    return
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!isOpen.value) {
        dropdownRef.value?.open()
      } else {
        step(1)
      }
      break

    case 'ArrowUp':
      event.preventDefault()
      if (!isOpen.value) {
        dropdownRef.value?.open()
      } else {
        step(-1)
      }
      break

    case 'Enter':
      event.preventDefault()
      if (isOpen.value && !isLoading.value) {
        if (rows.value.length > 0) {
          const row = current()
          if (row) pick(row)
        } else if (props.autocomplete) {
          commitAutocompleteValue()
          dropdownRef.value?.close()
        }
      } else if (!isOpen.value) {
        dropdownRef.value?.open()
      }
      break

    case 'Backspace':
      if (props.multiple && props.tags && props.searchable && !searchQuery.value && chosen.value.length) {
        toggle(chosen.value[chosen.value.length - 1]!)
      }
      break

    case 'Escape':
      event.preventDefault()
      if (isOpen.value) {
        dropdownRef.value?.close()
      }
      break
  }
}

</script>

<template>
  <TDropdown
    ref="dropdownRef"
    v-model:is-open="isOpen" 
    :match-trigger-width="true"
    :disabled="disabled"
    style="display: block;width: 100%;"
    :offset="0"
    :close-on-panel-click="false"
    :card="hasPanel"
    @close="handleClose"
  >
    <template #trigger="{ triggerProps }">
      <div
        v-bind="triggerProps"
        ref="triggerRef"
        class="t-select__trigger"
        :class="{ 't-select__trigger--own': showTags || showValue, 't-select__trigger--shown': showValue || (showTags && !searchable) }"
        :show-pointer="!disabled ? '' : null"
        :disabled="disabled ? '' : null"
        @keydown="handleKeydown"
        @mousedown="onTriggerMousedown"
      >
        <TInput
          :model-value="displayLabel"
          :readonly="!searchable && !autocomplete"
          :disabled="disabled"
          :error="error"
          :placeholder="fieldPlaceholder"
          :clearable="clearable && !own"
          :size="size"
          :suffix-icon="own ? undefined : isOpen ? 'system-uicons:chevron-up' : 'system-uicons:chevron-down'"
          v-bind="inputProps"
          @update:model-value="handleInputChange"
          @blur="handleBlur"
          @clear="handleClear"
        >
          <template
            v-if="showTags || showValue"
            #prefix
          >
            <slot
              v-if="showValue"
              name="value"
            />
            <template v-else>
              <TTag
                v-for="row in chosenRows"
                :key="row.value ?? ''"
                class="t-select__tag"
                :size="size === 'mini' ? 'mini' : 'small'"
                :removable="!disabled"
                :remove-label="removeLabel"
                :data-value="row.value"
                @click="onTagClick"
                @remove="toggle(row.option as T)"
              >
                <OptionMark :row="row" />{{ row.label }}
              </TTag>
            </template>
          </template>
          <template
            v-if="own"
            #suffix
          >
            <Icon
              v-if="showClear"
              class="t-select__clear"
              icon="system-uicons:close"
              @click.stop="handleClear"
            />
            <Icon
              class="t-select__chevron"
              :icon="isOpen ? 'system-uicons:chevron-up' : 'system-uicons:chevron-down'"
            />
          </template>
        </TInput>
      </div>
    </template>

    <template #default>
      <div
        v-if="hasPanel"
        ref="panelRef"
      >
        <slot
          name="panel"
          :close="() => dropdownRef?.close()"
          :query="searchQuery"
        />
      </div>
      <OptionList
        v-else
        v-show="!autocomplete || filteredOptions.length > 0"
        v-model:active="activeIndex"
        :rows="rows"
        :state="listState"
        :size="size"
        :multiple="multiple"
        :check="multiple"
        @pick="pick"
        @mousedown="(multiple || searchable) && $event.preventDefault()"
      >
        <template
          v-if="$slots.option"
          #option="p"
        >
          <slot
            name="option"
            :option="(p.option as T)"
            :selected="p.selected"
            :active="p.active"
          />
        </template>
      </OptionList>
    </template>
  </TDropdown>
</template>

<style scoped>
.t-select__trigger  {
  width: 100%;
}

.t-select__trigger[disabled] {
  cursor: not-allowed;
}

.t-select__trigger[show-pointer] {
  cursor: pointer;
}

.t-select__trigger[show-pointer] :deep(input) {
  cursor: pointer;
}

/* Several values, or the own content of `panel`: tags or the `value` slot stand in the frame beside the input */
.t-select__trigger--own :deep(.t-input-wrapper) {
  height: auto;
  min-height: var(--t-input-height);
}

.t-select__trigger--own :deep(.t-input__slot--prefix) {
  flex: 0 1 auto;
  flex-wrap: wrap;
  min-width: 0;
  padding-block: 2px;
  color: inherit;
}

.t-select__trigger--own :deep(.t-input) {
  flex: 1 1 3rem;
}

.t-select__trigger--shown :deep(.t-input__slot--prefix) {
  flex: 1 1 auto;
}

/* The input takes no room, it only holds the focus. */
.t-select__trigger--shown :deep(.t-input) {
  flex: 0 0 1px;
  width: 1px;
}

.t-select__tag {
  max-width: 100%;
}

.t-select__clear,
.t-select__chevron {
  flex-shrink: 0;
  font-size: 1.3em;
}

.t-select__clear {
  cursor: pointer;
}

.t-select__clear:hover {
  color: var(--t-color-text);
}
</style>
