<script setup lang="ts" generic="V extends TRadioValue, M extends boolean = false">
import { computed, inject, ref, useTemplateRef } from 'vue'
import { TFormFieldContextKey } from './TFormField.vue'

export type TRadioValue = string | number | boolean

export interface TRadioOption<T = TRadioValue> {
  value: T
  label: string
  /** Muted text under the label */
  description?: string
  /** Short mark (a letter) in the circle of a tile */
  mark?: string
  disabled?: boolean
}

export interface TRadioGroupProps<V, M> {
  /** The chosen value; an array with `multiple` */
  modelValue: M extends true ? V[] : V | null
  options: TRadioOption<V>[]
  /** Several values: checkboxes instead of radios */
  multiple?: boolean & M
  variant?: 'list' | 'tile'
  ariaLabel?: string
  /** Single choice: the arrows, Home and End only move the focus; Space, Enter and a click choose */
  manual?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<TRadioGroupProps<V, M>>(), { variant: 'list', ariaLabel: undefined })

const emit = defineEmits<{
  /** Also emitted by a click on the chosen radio, with the same value */
  'update:modelValue': [value: M extends true ? V[] : V]
}>()

defineSlots<{
  /** Replaces the label and the description */
  option?: (p: { option: TRadioOption<V>; selected: boolean }) => unknown
}>()

// Without a name of its own the group belongs to the TFormField around it: label, hint, error.
const context = inject(TFormFieldContextKey, null)
const field = computed(() => (props.ariaLabel ? null : context))
const hasError = computed(() => !!field.value?.error)

const root = useTemplateRef<HTMLElement>('root')
const chosen = computed(() => (props.multiple ? props.modelValue : [props.modelValue]) as (V | null)[])
const isOn = (o: TRadioOption<V>) => chosen.value.includes(o.value)

function pick(o: TRadioOption<V>) {
  const next = !props.multiple ? o.value : isOn(o) ? chosen.value.filter((v) => v !== o.value) : [...chosen.value, o.value]
  emit('update:modelValue', next as M extends true ? V[] : V)
}

// Radios are one Tab stop; the arrows, Home and End choose, like in native radios, unless `manual`.
const focused = ref(-1)
const tabStop = computed(() => {
  if (props.options[focused.value]) return focused.value
  const on = props.options.findIndex((o) => !o.disabled && isOn(o))
  return on < 0 ? props.options.findIndex((o) => !o.disabled) : on
})

function onKeydown(e: KeyboardEvent) {
  if (props.multiple || e.ctrlKey || e.metaKey || e.altKey) return
  const buttons = [...root.value!.querySelectorAll<HTMLButtonElement>('.t-radio-group__option')]
  const items = buttons.filter((b) => !b.disabled)
  const at = items.indexOf(e.target as HTMLButtonElement)
  const last = items.length - 1
  const to = {
    ArrowDown: at === last ? 0 : at + 1,
    ArrowRight: at === last ? 0 : at + 1,
    ArrowUp: at <= 0 ? last : at - 1,
    ArrowLeft: at <= 0 ? last : at - 1,
    Home: 0,
    End: last,
  }[e.key]
  if (to === undefined || at < 0) return
  e.preventDefault()
  const next = items[to]!
  next.focus()
  const option = props.options[buttons.indexOf(next)]!
  if (!props.manual && !isOn(option)) pick(option)
}
</script>

<template>
  <div
    :id="field?.id"
    ref="root"
    class="t-radio-group"
    :class="[`variant-${variant}`, { 'is-multiple': multiple, 'is-error': hasError }]"
    :role="multiple ? 'group' : 'radiogroup'"
    :aria-label="ariaLabel"
    :aria-labelledby="field?.labelId"
    :aria-describedby="field?.errorId ?? field?.descriptionId"
    :aria-invalid="hasError || undefined"
    :aria-required="(!multiple && field?.required) || undefined"
    :aria-disabled="disabled || undefined"
    @keydown="onKeydown"
    @focusout="focused = -1"
  >
    <button
      v-for="(o, i) in options"
      :key="String(o.value)"
      type="button"
      class="t-radio-group__option"
      :role="multiple ? 'checkbox' : 'radio'"
      :aria-checked="isOn(o)"
      :disabled="disabled || o.disabled"
      :tabindex="multiple || i === tabStop ? 0 : -1"
      @focus="focused = i"
      @click="pick(o)"
    >
      <span
        class="t-radio-group__mark"
        :class="{ 'has-text': variant === 'tile' && !multiple && o.mark }"
        aria-hidden="true"
      >{{ variant === 'tile' && !multiple ? o.mark : '' }}</span>
      <span class="t-radio-group__text">
        <slot
          name="option"
          :option="o"
          :selected="isOn(o)"
        >
          {{ o.label }}
          <span
            v-if="o.description"
            class="t-radio-group__description"
          >{{ o.description }}</span>
        </slot>
      </span>
    </button>
  </div>
</template>

<style scoped>
.t-radio-group {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-1);
  min-width: 0;
}
.t-radio-group__option {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-2);
  padding: var(--t-space-1);
  font: inherit;
  font-size: var(--t-font-size-small);
  text-align: left;
  color: var(--t-color-text);
  background: none;
  border: 0;
  border-radius: var(--t-radius-default);
  cursor: pointer;
  transition: background-color var(--t-duration) var(--t-ease), border-color var(--t-duration) var(--t-ease);
}
.t-radio-group__option:hover {
  background: var(--t-color-hover);
}
.t-radio-group__option:focus-visible {
  outline: 2px solid var(--t-color-accent);
  outline-offset: -2px;
}
.t-radio-group__option:disabled {
  opacity: 0.55;
  background: none;
  cursor: not-allowed;
}
.t-radio-group__text {
  min-width: 0;
  overflow-wrap: anywhere;
}
.t-radio-group__description {
  display: block;
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-mini);
}

/* the circle; a box with a check mark for several values */
.t-radio-group__mark {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 1rem;
  height: 1rem;
  /* centred on the first line of the text */
  margin-top: calc((1lh - 1rem) / 2);
  box-sizing: border-box;
  border: 1px solid var(--t-field-edge);
  border-radius: 50%;
  background: var(--t-color-surface);
}
.is-error .t-radio-group__mark {
  border-color: var(--t-color-danger);
}
[aria-checked='true'] > .t-radio-group__mark {
  border: 5px solid var(--t-color-accent);
}
.is-multiple .t-radio-group__mark {
  border-radius: 4px;
}
.is-multiple [aria-checked='true'] > .t-radio-group__mark {
  border: 0;
  background: var(--t-color-accent);
}
.is-multiple [aria-checked='true'] > .t-radio-group__mark::after {
  content: '';
  width: 0.5rem;
  height: 0.25rem;
  border: solid var(--t-color-accent-contrast);
  border-width: 0 0 2px 2px;
  transform: translateY(-1px) rotate(-45deg);
}

.variant-tile > .t-radio-group__option {
  padding: var(--t-space-2);
  border: 1px solid var(--t-color-border);
}
.variant-tile > [aria-checked='true'] {
  border-color: var(--t-color-accent);
  background: var(--t-color-accent-plain-bg);
}
.t-radio-group__mark.has-text {
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 0;
  font-size: var(--t-font-size-micro);
  font-weight: var(--t-font-weight-semibold);
  line-height: 1;
}
[aria-checked='true'] > .t-radio-group__mark.has-text {
  border: 0;
  color: var(--t-color-accent-contrast);
  background: var(--t-color-accent);
}
</style>
