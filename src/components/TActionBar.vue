<script setup lang="ts">
import { computed, ref } from 'vue'
import TButton from './TButton.vue'
import TDropdown from './TDropdown.vue'
import TMenu, { type TMenuItem } from './TMenu.vue'

export interface TActionBarItem extends TMenuItem {
  /** Runs on click; an item with `children` opens its submenu instead. */
  action?(): void
  /** Items of a submenu: in the ⋯ menu the item opens them in place of the menu, with a back row. */
  children?: TActionBarItem[]
  primary?: boolean
}

const props = defineProps<{
  items: TActionBarItem[]
  compact?: boolean
  /** aria-label of the back row of a submenu */
  backLabel?: string
  /** aria-label of the ⋯ button */
  moreLabel?: string
}>()

const primary = computed(() => props.items.filter(i => i.primary))
const rest = computed(() => props.items.filter(i => !i.primary))

const dropdown = ref<InstanceType<typeof TDropdown>>()

function pick(item: TMenuItem) {
  dropdown.value?.close()
  ;(item as TActionBarItem).action?.()
}
</script>

<template>
  <div class="t-action-bar">
    <slot />
    <TButton
      v-for="item in primary"
      :key="item.id"
      :icon="item.icon"
      :label="compact && item.icon ? undefined : item.label"
      :title="compact && item.icon ? item.label : undefined"
      :aria-label="compact && item.icon ? item.label : undefined"
      :variant="item.danger ? 'danger' : 'neutral'"
      :disabled="item.disabled"
      @click="item.action?.()"
    />
    <TDropdown
      v-if="rest.length"
      ref="dropdown"
      placement="bottom-end"
      card
      :close-on-panel-click="false"
    >
      <template #trigger="{ triggerProps }">
        <TButton
          v-bind="triggerProps"
          mode="ghost"
          label="⋯"
          :aria-label="moreLabel ?? 'More'"
        />
      </template>
      <TMenu
        :items="rest"
        :back-label="backLabel"
        @select="pick"
      />
    </TDropdown>
  </div>
</template>

<style scoped>
.t-action-bar {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}
</style>
