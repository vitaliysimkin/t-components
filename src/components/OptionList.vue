<script setup lang="ts">
// Internal: the list of options of TSelect and TFilterPill.
import { ref, watch } from 'vue'
import Icon from './TIcon.vue'
import { OptionMark, type OptionRow } from './useOptions'
import type { TElementSize, TOption } from './types'

const props = defineProps<{
  rows: OptionRow[]
  active: number
  /** The text under the rows: loading, nothing found. */
  state?: string
  size?: TElementSize
  /** A check mark at the chosen rows. */
  check?: boolean
  multiple?: boolean
  /** The rows look like TMenu; the frame is around the list. */
  menu?: boolean
}>()
const emit = defineEmits<{ pick: [row: OptionRow]; 'update:active': [index: number] }>()
defineSlots<{ option?(p: { option: TOption; selected: boolean; active: boolean }): unknown }>()

// The arrows keep the active row in sight; a row under the mouse stays where it is.
const root = ref<HTMLElement>()
watch(() => props.active, (i) => {
  const el = root.value?.querySelectorAll('.t-select__item')[i]
  if (el && !el.matches(':hover')) el.scrollIntoView?.({ block: 'nearest' })
}, { flush: 'post' })
</script>

<template>
  <ul
    ref="root"
    :class="menu ? 't-option-menu' : 't-select__list'"
    :data-size="size || 'default'"
    role="listbox"
    :aria-multiselectable="multiple || undefined"
  >
    <li
      v-for="(row, index) in rows"
      :key="row.value ?? ''"
      class="t-select__item"
      :class="{
        't-select__item--selected': row.selected,
        't-select__item--active': index === active,
        't-select__item--line': row.line,
      }"
      role="option"
      :aria-selected="row.selected"
      :aria-disabled="row.disabled || undefined"
      :data-value="row.value ?? ''"
      @click="row.disabled || emit('pick', row)"
      @mouseenter="emit('update:active', index)"
    >
      <slot
        v-if="$slots.option && row.option !== null"
        name="option"
        :option="row.option"
        :selected="row.selected"
        :active="index === active"
      />
      <template v-else>
        <OptionMark :row="row" />
        <span class="t-select__label">{{ row.label }}</span>
      </template>
      <Icon
        v-if="check && row.selected"
        class="t-select__check"
        icon="ticon:check"
      />
    </li>
    <li
      v-if="state"
      class="t-select__state"
      role="presentation"
    >
      {{ state }}
    </li>
  </ul>
</template>

<style scoped>
.t-select__list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-medium);
  background-color: var(--t-color-surface);
  box-shadow: var(--t-shadow-2);
  max-height: 20em;
  overflow: auto;
}

.t-select__list[data-size="mini"] .t-select__item {
  font-size: var(--t-font-size-mini);
  padding: var(--t-space-1) var(--t-space-2);
}

.t-select__list[data-size="small"] .t-select__item {
  font-size: var(--t-font-size-small);
  padding: var(--t-space-2) var(--t-space-3);
}

.t-select__list[data-size="default"] .t-select__item {
  font-size: var(--t-font-size-default);
  padding: var(--t-space-2) var(--t-space-4);
}

.t-select__list[data-size="medium"] .t-select__item {
  font-size: var(--t-font-size-medium);
  padding: var(--t-space-3) var(--t-space-4);
}

.t-select__list[data-size="large"] .t-select__item {
  font-size: var(--t-font-size-large);
  padding: var(--t-space-3) var(--t-space-5);
}

.t-select__item {
  /* Cascade: items drop in one after another (first 5 staggered); shift is 0 at reduced, duration/delay are 0 at off. */
  animation: t-select-item-in var(--t-duration) var(--t-ease) both;
  cursor: pointer;
  transition: background-color 0.2s ease;
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}

@keyframes t-select-item-in {
  from {
    opacity: 0;
    transform: translateY(calc(-4px * var(--t-motion-move)));
  }
}

.t-select__item:nth-child(2) { animation-delay: calc(20ms * var(--t-motion-scale)); }
.t-select__item:nth-child(3) { animation-delay: calc(40ms * var(--t-motion-scale)); }
.t-select__item:nth-child(4) { animation-delay: calc(60ms * var(--t-motion-scale)); }
.t-select__item:nth-child(n + 5) { animation-delay: calc(80ms * var(--t-motion-scale)); }

.t-select__icon,
.t-select__check {
  flex-shrink: 0;
}

.t-select__check {
  margin-inline-start: auto;
  color: var(--t-color-accent);
}

.t-select__item[aria-disabled] {
  opacity: 0.5;
  cursor: default;
}

.t-select__item:hover {
  background-color: var(--t-color-surface);
}

.t-select__item:not(:last-child) {
  border-bottom: 1px solid var(--t-color-border);
}

.t-select__item--selected {
  background-color: var(--t-color-accent-plain-bg);
  font-weight: var(--t-font-weight-medium);
}

.t-select__item--active {
  background-color: var(--t-color-hover);
}

.t-select__item--selected.t-select__item--active {
  background-color: var(--t-color-accent-plain-bg);
}

.t-select__state {
  padding: var(--t-space-2) var(--t-space-4);
  color: var(--t-color-text-muted);
  text-align: center;
  cursor: default;
  user-select: none;
}

.t-select__list[data-size="mini"] .t-select__state {
  font-size: var(--t-font-size-mini);
  padding: var(--t-space-1) var(--t-space-2);
}

.t-select__list[data-size="small"] .t-select__state {
  font-size: var(--t-font-size-small);
  padding: var(--t-space-2) var(--t-space-3);
}

.t-select__list[data-size="medium"] .t-select__state {
  font-size: var(--t-font-size-medium);
  padding: var(--t-space-3) var(--t-space-4);
}

.t-select__list[data-size="large"] .t-select__state {
  font-size: var(--t-font-size-large);
  padding: var(--t-space-3) var(--t-space-5);
}

/* The rows of TFilterPill: the same as in TMenu */
.t-option-menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 20em;
  margin: 0;
  padding: var(--t-space-1);
  overflow: auto;
  list-style: none;
}

.t-option-menu .t-select__item {
  flex: none;
  min-height: var(--t-control-h-small);
  box-sizing: border-box;
  padding: var(--t-space-1) var(--t-space-2);
  border: 0;
  border-radius: var(--t-radius-default);
  font-size: var(--t-font-size-small);
}

.t-option-menu .t-select__item--active:not(.t-select__item--selected) {
  background-color: var(--t-color-hover);
}

.t-option-menu .t-select__item--selected {
  background-color: var(--t-color-accent-plain-bg);
  color: var(--t-color-accent);
  font-weight: inherit;
}

.t-option-menu .t-select__item--line {
  position: relative;
  margin-bottom: calc(2 * var(--t-space-1));
}

.t-option-menu .t-select__item--line::after {
  content: '';
  position: absolute;
  inset: auto 0 calc(-1 * var(--t-space-1) - 1px);
  height: 1px;
  background: var(--t-color-border);
}

.t-option-menu .t-select__state {
  padding: var(--t-space-1) var(--t-space-2);
  font-size: var(--t-font-size-small);
}
</style>
