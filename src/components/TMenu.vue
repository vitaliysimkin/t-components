<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import TDot from './TDot.vue'
import TIcon from './TIcon.vue'
import type { TTone } from './types'

export interface TMenuItem {
  id: string
  label: string
  icon?: string
  /** A dot of the state in place of the icon. */
  dot?: TTone
  /** Muted text at the end of the row: a value, a version. */
  hint?: string
  /** The chosen item: accent fill and a check mark; `true` / `false` makes the row a checkbox for screen readers. */
  selected?: boolean
  disabled?: boolean
  danger?: boolean
  /** A line above the item. */
  separator?: boolean
  /** Items of a submenu: it opens in place of the menu, with a back row. */
  children?: TMenuItem[]
}

export interface TMenuProps {
  items: TMenuItem[]
  /** The rows are choices: one of them, or any number with `multiple` (radio or checkbox rows for screen readers). */
  selectable?: boolean
  multiple?: boolean
  /** aria-label of the back row of a submenu */
  backLabel?: string
  ariaLabel?: string
}

const props = withDefaults(defineProps<TMenuProps>(), { backLabel: 'Back' })

const emit = defineEmits<{
  /** A click on an item without `children`. */
  select: [item: TMenuItem]
}>()

defineSlots<{
  /** In place of the icon and the label. */
  item?(p: { item: TMenuItem }): unknown
}>()

const root = ref<HTMLElement>()
// Ids of the open submenus, outermost first.
const path = ref<string[]>([])
const group = computed(() => {
  let found: TMenuItem | undefined
  for (const id of path.value) {
    const next = (found?.children ?? props.items).find(i => i.id === id && i.children?.length)
    if (!next) break
    found = next
  }
  return found
})
const shown = computed(() => group.value?.children ?? props.items)

const rows = () => [...root.value?.querySelectorAll<HTMLElement>('.t-menu__item:not(:disabled)') ?? []]

// The pressed row is gone after the switch: the focus goes to the new rows.
async function enter(item: TMenuItem) {
  path.value = [...path.value, item.id]
  await nextTick()
  const all = rows()
  ;(all[1] ?? all[0])?.focus()
}

async function back() {
  const id = group.value?.id
  path.value = path.value.slice(0, -1)
  await nextTick()
  rows().find(el => el.dataset.id === id)?.focus()
}

function pick(item: TMenuItem, event: MouseEvent) {
  if (!item.children?.length) return emit('select', item)
  // A submenu keeps the TDropdown around it open.
  event.stopPropagation()
  void enter(item)
}

function role(item: TMenuItem) {
  if (item.children?.length) return 'menuitem'
  if (props.selectable) return props.multiple ? 'menuitemcheckbox' : 'menuitemradio'
  return item.selected === undefined ? 'menuitem' : 'menuitemcheckbox'
}

function onKeydown(event: KeyboardEvent) {
  const all = rows()
  const at = all.indexOf(document.activeElement as HTMLElement)
  if (at < 0) return
  const row = all[at]!
  switch (event.key) {
    case 'ArrowDown': all[(at + 1) % all.length]!.focus(); break
    case 'ArrowUp': all[(at - 1 + all.length) % all.length]!.focus(); break
    case 'Home': all[0]!.focus(); break
    case 'End': all[all.length - 1]!.focus(); break
    case 'ArrowRight':
      if (!row.hasAttribute('aria-haspopup')) return
      row.click()
      break
    case 'ArrowLeft':
      if (!group.value) return
      void back()
      break
    default: return
  }
  event.preventDefault()
}
</script>

<template>
  <div
    ref="root"
    class="t-menu"
    role="menu"
    :aria-label="ariaLabel"
    @keydown="onKeydown"
  >
    <button
      v-if="group"
      type="button"
      role="menuitem"
      class="t-menu__item t-menu__back"
      :aria-label="backLabel"
      @click.stop="back"
    >
      <TIcon icon="ticon:chevron-left" />
      <span class="t-menu__label">{{ group.label }}</span>
    </button>
    <template
      v-for="item in shown"
      :key="item.id"
    >
      <div
        v-if="item.separator"
        class="t-menu__separator"
        role="separator"
      />
      <button
        type="button"
        class="t-menu__item"
        :class="{ 'is-selected': item.selected, 'is-danger': item.danger }"
        :data-id="item.id"
        :role="role(item)"
        :aria-checked="role(item) === 'menuitem' ? undefined : !!item.selected"
        :aria-haspopup="item.children?.length ? 'menu' : undefined"
        :disabled="item.disabled"
        @click="pick(item, $event)"
      >
        <slot
          name="item"
          :item="item"
        >
          <TDot
            v-if="item.dot"
            :tone="item.dot"
          />
          <TIcon
            v-else-if="item.icon"
            :icon="item.icon"
          />
          <span class="t-menu__label">{{ item.label }}</span>
        </slot>
        <span
          v-if="item.hint"
          class="t-menu__hint"
        >{{ item.hint }}</span>
        <TIcon
          v-if="item.selected"
          icon="ticon:check"
        />
        <TIcon
          v-if="item.children?.length"
          class="t-menu__chevron"
          icon="ticon:chevron-right"
        />
      </button>
    </template>
  </div>
</template>

<style scoped>
.t-menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--t-space-1);
}

.t-menu__item {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  min-height: var(--t-control-h-small);
  padding: var(--t-space-1) var(--t-space-2);
  border: 0;
  border-radius: var(--t-radius-default);
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--t-font-size-small);
  text-align: start;
  cursor: pointer;
}

.t-menu__item:is(:hover, :focus-visible) {
  background: var(--t-color-hover);
}

.t-menu__item:focus-visible {
  outline: var(--t-focus-ring);
  outline-offset: -2px;
}

.t-menu__item.is-selected {
  background: var(--t-color-accent-plain-bg);
  color: var(--t-color-accent);
}

.t-menu__item.is-danger {
  color: var(--t-color-danger);
}

.t-menu__item:disabled {
  opacity: 0.5;
  pointer-events: none;
}

/* Icons keep their size next to a long label or hint, also one from the `item` slot. */
.t-menu__item > :deep(svg) {
  flex: none;
}

.t-menu__label {
  flex: 1;
}

.t-menu__hint {
  color: var(--t-color-text-muted);
  font-variant-numeric: tabular-nums;
}

.t-menu__chevron {
  opacity: 0.6;
}

.t-menu__back {
  font-weight: var(--t-font-weight-semibold);
  border-bottom: 1px solid var(--t-color-border);
  border-radius: 0;
}

.t-menu__separator {
  height: 1px;
  margin: var(--t-space-1) 0;
  background: var(--t-color-border);
}
</style>
