<script setup lang="ts">
import { computed } from 'vue'
import TAvatar, { type TAvatarProps } from './TAvatar.vue'

export type TAvatarGroupItem = { name: string } & Pick<TAvatarProps, 'src' | 'color' | 'tone' | 'icon'>

export interface TAvatarGroupProps {
  items: TAvatarGroupItem[]
  /** Avatars shown; the rest is "+N". */
  max?: number
  size?: TAvatarProps['size']
}

const props = withDefaults(defineProps<TAvatarGroupProps>(), {
  max: 3,
  size: 'default',
})

const shown = computed(() => props.items.slice(0, props.max))
const rest = computed(() => props.items.slice(props.max))
const names = (items: TAvatarGroupItem[]) => items.map(i => i.name).join(', ')
</script>

<template>
  <span
    class="t-avatar-group"
    role="img"
    :aria-label="names(items)"
  >
    <TAvatar
      v-for="(item, i) in shown"
      :key="i"
      class="t-avatar-group__item"
      v-bind="item"
      :size="size"
      :title="item.name"
    />
    <TAvatar
      v-if="rest.length"
      class="t-avatar-group__item t-avatar-group__rest"
      :size="size"
      :title="names(rest)"
    >+{{ rest.length }}</TAvatar>
  </span>
</template>

<style scoped>
.t-avatar-group {
  display: inline-flex;
}

.t-avatar-group__item {
  box-shadow: 0 0 0 2px var(--t-color-bg);
}

.t-avatar-group__item + .t-avatar-group__item {
  margin-left: calc(var(--t-avatar-size) * -0.2);
}

.t-avatar-group__rest {
  background: var(--t-color-surface-2);
  color: var(--t-color-text-muted);
}
</style>
