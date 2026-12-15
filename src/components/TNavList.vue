<script setup lang="ts">
import { computed, getCurrentInstance, useId } from 'vue'
import type {} from 'vue-router'
import Icon from './TIcon.vue'
import { isNavItemActive, type TNavItem } from './nav'

export interface TNavListGroup {
  id: string
  label: string
}

export interface TNavListProps {
  items: TNavItem[]
  /** Id of the current item; without it the current route decides */
  active?: string
  /** Order and titles of the groups; without it the title is the `group` of the items */
  groups?: TNavListGroup[]
  ariaLabel?: string
}

const props = defineProps<TNavListProps>()
const emit = defineEmits<{ select: [item: TNavItem] }>()
defineSlots<{ item?: (p: { item: TNavItem; active: boolean }) => unknown }>()

const uid = useId()
// vue-router is an optional peer: without a router a string `to` is a plain href, any other row is a button.
const vm = getCurrentInstance()!.proxy!
const hasRouter = !!vm.$router
const route = computed(() => vm.$route)

/** Rows without a group first, then `groups` in their order, then the other groups as they come. */
const sections = computed(() => {
  const map = new Map<string, { label: string; items: TNavItem[] }>([['', { label: '', items: [] }]])
  for (const g of props.groups ?? []) map.set(g.id, { label: g.label, items: [] })
  for (const item of props.items) {
    const id = item.group ?? ''
    if (!map.has(id)) map.set(id, { label: id, items: [] })
    map.get(id)!.items.push(item)
  }
  return [...map.values()].filter((s) => s.items.length)
})

const isActive = (item: TNavItem) =>
  props.active !== undefined ? props.active === item.id : isNavItemActive(item, route.value)

function row(item: TNavItem) {
  if (item.to && !item.disabled) {
    if (hasRouter) return { is: 'RouterLink', to: item.to }
    if (typeof item.to === 'string') return { is: 'a', href: item.to }
  }
  return { is: 'button', type: 'button', disabled: item.disabled }
}
</script>

<template>
  <nav
    class="t-nav-list"
    :aria-label="ariaLabel"
  >
    <div
      v-for="(section, i) in sections"
      :key="i"
      class="t-nav-list__group"
      :role="section.label ? 'group' : undefined"
      :aria-labelledby="section.label ? `${uid}-${i}` : undefined"
    >
      <div
        v-if="section.label"
        :id="`${uid}-${i}`"
        class="t-nav-list__title"
      >
        {{ section.label }}
      </div>
      <component
        v-bind="row(item)"
        :is="row(item).is"
        v-for="item in section.items"
        :key="item.id"
        class="t-nav-list__item"
        :class="{ 'is-active': isActive(item) }"
        :aria-current="isActive(item) ? 'page' : undefined"
        @click="emit('select', item)"
      >
        <slot
          name="item"
          :item="item"
          :active="isActive(item)"
        >
          <Icon
            v-if="item.icon"
            :icon="item.icon"
            class="t-nav-list__icon"
          />
          <span class="t-nav-list__label">{{ item.label }}</span>
          <span
            v-if="item.extra"
            class="t-nav-list__extra"
          >{{ item.extra }}</span>
        </slot>
      </component>
    </div>
  </nav>
</template>

<style scoped>
/* The row of TSidebar. Consumer var (unset by default): --t-nav-list-item-h, the height of a row, e.g. 48px on a phone. */
.t-nav-list,
.t-nav-list__group {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.t-nav-list__title {
  padding: var(--t-space-2) var(--t-space-3) 2px;
  font-size: var(--t-font-size-mini);
  font-weight: var(--t-font-weight-semibold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--t-color-text-muted);
}

.t-nav-list__item {
  display: flex;
  align-items: center;
  gap: var(--t-space-3);
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: var(--t-nav-list-item-h, 38px);
  flex-shrink: 0;
  padding: 0 var(--t-space-3);
  border: none;
  border-radius: var(--t-radius-default);
  background: none;
  color: var(--t-color-text-muted);
  font-family: var(--t-font-ui);
  font-size: var(--t-font-size-default);
  font-weight: var(--t-font-weight-medium);
  text-align: start;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--t-duration) var(--t-ease),
    color var(--t-duration) var(--t-ease);
}

.t-nav-list__item:hover {
  background: var(--t-color-hover);
  color: var(--t-color-text);
}

.t-nav-list__item:focus-visible {
  outline: 2px solid var(--t-color-focus-ring);
  outline-offset: -2px;
}

.t-nav-list__item:disabled {
  background: none;
  color: var(--t-color-text-muted);
  opacity: 0.5;
  cursor: not-allowed;
}

.t-nav-list__item.is-active {
  background: var(--t-color-surface);
  box-shadow: inset 0 0 0 1px var(--t-color-border);
  color: var(--t-color-text);
}

.t-nav-list__icon {
  flex: none;
  width: 20px;
  height: 20px;
}

.t-nav-list__item.is-active .t-nav-list__icon {
  color: var(--t-color-accent);
}

.t-nav-list__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.t-nav-list__extra {
  flex: none;
  font-size: var(--t-font-size-mini);
  font-weight: var(--t-font-weight-normal, 400);
  font-variant-numeric: tabular-nums;
  color: var(--t-color-text-muted);
}
</style>
