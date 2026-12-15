<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import Icon from './TIcon.vue'

export interface TLinkProps {
  to?: RouteLocationRaw | string
  href?: string
  /** With `href`: opens in a new tab and shows the mark */
  external?: boolean
  icon?: string
  label?: string
}

const props = defineProps<TLinkProps>()

// vue-router is an optional peer: without a router a string `to` is a plain href, an object renders text.
const hasRouter = !!getCurrentInstance()!.proxy!.$router
const outside = computed(() => !!props.external && !!props.href && !props.to)
const link = computed(() => {
  if (props.to && hasRouter) return { is: 'RouterLink', to: props.to }
  const href = props.to ? (typeof props.to === 'string' ? props.to : undefined) : props.href
  if (!href) return { is: 'span' }
  return { is: 'a', href, ...(outside.value && { target: '_blank', rel: 'noopener noreferrer' }) }
})
</script>

<template>
  <component
    v-bind="link"
    :is="link.is"
    class="t-link"
  >
    <Icon
      v-if="icon"
      :icon="icon"
      class="t-link__icon"
    /><slot>{{ label }}</slot><svg
      v-if="outside"
      class="t-link__mark"
      viewBox="0 0 24 24"
      aria-hidden="true"
    ><path
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M8 7h9v9M17 7 7 17"
    /></svg>
  </component>
</template>

<style scoped>
a.t-link {
  color: var(--t-color-accent);
  text-decoration: none;
  text-underline-offset: 0.2em;
  cursor: pointer;
}

a.t-link:is(:hover, :focus-visible) {
  text-decoration: underline;
}

.t-link__icon,
.t-link__mark {
  width: 1em;
  height: 1em;
  vertical-align: -0.125em;
}

.t-link__icon {
  margin-inline-end: 0.3em;
}

.t-link__mark {
  margin-inline-start: 0.15em;
}
</style>
