<script setup lang="ts">
import { getCurrentInstance } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

export interface TBreadcrumbsItem {
  title: string
  to?: RouteLocationRaw | string
}

export interface TBreadcrumbsProps {
  items: TBreadcrumbsItem[]
  /** `aria-label` of the `<nav>` */
  label?: string
}

defineProps<TBreadcrumbsProps>()

// vue-router is an optional peer: use RouterLink only when a router is installed.
const hasRouter = !!getCurrentInstance()!.proxy!.$router
</script>

<template>
  <nav
    class="t-breadcrumbs"
    :aria-label="label"
  >
    <ol class="t-breadcrumbs__list">
      <li
        v-for="(item, i) in items"
        :key="i"
        class="t-breadcrumbs__item"
      >
        <RouterLink
          v-if="item.to && hasRouter"
          :to="item.to"
          class="t-breadcrumbs__link"
          :aria-current="i === items.length - 1 ? 'page' : undefined"
        >
          {{ item.title }}
        </RouterLink>
        <a
          v-else-if="typeof item.to === 'string'"
          :href="item.to"
          class="t-breadcrumbs__link"
          :aria-current="i === items.length - 1 ? 'page' : undefined"
        >{{ item.title }}</a>
        <span
          v-else
          class="t-breadcrumbs__text"
          :aria-current="i === items.length - 1 ? 'page' : undefined"
        >{{ item.title }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.t-breadcrumbs {
  min-width: 0;
}

.t-breadcrumbs__list {
  display: flex;
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  white-space: nowrap;
}

/* Earlier items shrink first; the last one only when they are at their minimum. */
.t-breadcrumbs__item {
  display: flex;
  flex: 0 1000 auto;
  min-width: 0;
  color: var(--t-color-text-muted);
}

.t-breadcrumbs__item:last-child {
  flex-shrink: 1;
  color: var(--t-color-text);
}

.t-breadcrumbs__item + .t-breadcrumbs__item::before {
  content: '/';
  flex: none;
  padding: 0 var(--t-space-2);
  color: var(--t-color-border-strong);
}

.t-breadcrumbs__link,
.t-breadcrumbs__text {
  min-width: 2ch;
  overflow: hidden;
  text-overflow: ellipsis;
  color: inherit;
  text-decoration: none;
}
</style>
