<script setup lang="ts">
import { getCurrentInstance } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import Icon from './TIcon.vue'
import TTag from './TTag.vue'
import type { TTone } from './types'

export interface TDescriptionItem {
  key?: string
  label: string
  /** Empty = "—". */
  value?: string | number
  icon?: string
  /** The value is a link. */
  to?: RouteLocationRaw | string
  /** The value is a tag of this tone. */
  tone?: TTone
}

export interface TDescriptionListProps {
  items?: TDescriptionItem[]
  /** `columns`: names in one column, values next to them; `ends`: values at the right edge. */
  layout?: 'columns' | 'ends'
  striped?: boolean
  size?: 'small' | 'default'
}

withDefaults(defineProps<TDescriptionListProps>(), {
  items: () => [],
  layout: 'columns',
  size: 'default',
})

// vue-router is an optional peer: use RouterLink only when a router is installed.
const hasRouter = !!getCurrentInstance()!.proxy!.$router

const isEmpty = (v: TDescriptionItem['value']) => v === undefined || v === null || v === ''
</script>

<template>
  <dl
    class="t-description-list"
    :class="[`t-description-list--${layout}`, `t-description-list--${size}`, { 't-description-list--striped': striped }]"
  >
    <div
      v-for="(item, i) in items"
      :key="item.key ?? i"
    >
      <dt>
        <Icon
          v-if="item.icon"
          :icon="item.icon"
          class="t-description-list__icon"
        />
        <slot
          name="label"
          :item="item"
        >
          {{ item.label }}
        </slot>
      </dt>
      <dd>
        <slot
          name="value"
          :item="item"
        >
          <template v-if="isEmpty(item.value)">
            —
          </template>
          <RouterLink
            v-else-if="item.to && hasRouter"
            :to="item.to"
            class="t-description-list__link"
          >
            {{ item.value }}
          </RouterLink>
          <a
            v-else-if="typeof item.to === 'string'"
            :href="item.to"
            class="t-description-list__link"
          >{{ item.value }}</a>
          <TTag
            v-else-if="item.tone"
            size="small"
            :tone="item.tone"
            :label="String(item.value)"
          />
          <template v-else>
            {{ item.value }}
          </template>
        </slot>
      </dd>
    </div>
    <slot />
  </dl>
</template>

<style scoped>
/* A row is a <div> with <dt> and <dd>, or a bare pair; :deep() reaches the rows of the default slot. */
.t-description-list {
  display: grid;
  grid-template-columns: minmax(min(110px, 40%), max-content) minmax(50%, 1fr);
  gap: var(--t-space-1) var(--t-space-4);
  margin: 0;
  font-size: var(--t-font-size-small);
}

.t-description-list--small {
  font-size: var(--t-font-size-mini);
}

.t-description-list--ends {
  grid-template-columns: minmax(min-content, 1fr) fit-content(65%);
}

.t-description-list > :deep(div) {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
}

.t-description-list :deep(dt) {
  display: flex;
  align-items: baseline;
  gap: var(--t-space-2);
  min-width: 0;
  color: var(--t-color-text-muted);
}

.t-description-list :deep(dd) {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.t-description-list--ends :deep(dd) {
  text-align: end;
}

.t-description-list__icon {
  flex: none;
  align-self: center;
  font-size: 1rem;
}

.t-description-list__link {
  color: var(--t-color-accent);
  text-decoration: none;
}

.t-description-list__link:is(:hover, :focus-visible) {
  text-decoration: underline;
}

.t-description-list--striped {
  row-gap: 0;
}

.t-description-list--striped > :deep(div) {
  padding: var(--t-space-1) var(--t-space-2);
  border-radius: var(--t-radius-default);
}

.t-description-list--striped > :deep(div:nth-child(odd)) {
  background: var(--t-color-hover);
}
</style>
