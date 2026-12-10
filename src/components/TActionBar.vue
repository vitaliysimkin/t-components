<script setup lang="ts">
import { computed, ref } from 'vue'
import TButton from './TButton.vue'
import TDropdown from './TDropdown.vue'
import TIcon from './TIcon.vue'

export interface TActionBarItem {
  id: string
  label: string
  icon?: string
  /** Runs on click; an item with `children` opens its submenu instead. */
  action?(): void
  /** Items of a submenu: in the ⋯ menu the item opens them in place of the menu, with a back row. */
  children?: TActionBarItem[]
  primary?: boolean
  disabled?: boolean
  danger?: boolean
}

const props = defineProps<{
  items: TActionBarItem[]
  compact?: boolean
  /** aria-label of the back row of a submenu */
  backLabel?: string
}>()

const primary = computed(() => props.items.filter(i => i.primary))
const rest = computed(() => props.items.filter(i => !i.primary))

const dropdown = ref<InstanceType<typeof TDropdown>>()
// The open submenu: the id of its item in the menu (null: the menu itself).
const groupId = ref<string | null>(null)
const group = computed(() => rest.value.find(i => i.id === groupId.value && i.children?.length))
const shown = computed(() => group.value?.children ?? rest.value)

function pick(item: TActionBarItem) {
  if (item.children?.length) {
    groupId.value = item.id
    return
  }
  dropdown.value?.close()
  item.action?.()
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
      @close="groupId = null"
    >
      <template #trigger="{ triggerProps }">
        <TButton
          v-bind="triggerProps"
          mode="ghost"
          label="⋯"
          aria-label="More"
        />
      </template>
      <div
        class="t-action-bar__menu"
        role="menu"
      >
        <TButton
          v-if="group"
          class="t-action-bar__back"
          mode="ghost"
          icon="ticon:chevron-left"
          :aria-label="backLabel ?? 'Back'"
          @click="groupId = null"
        >
          {{ group.label }}
        </TButton>
        <TButton
          v-for="item in shown"
          :key="item.id"
          mode="ghost"
          role="menuitem"
          :icon="item.icon"
          :variant="item.danger ? 'danger' : 'neutral'"
          :disabled="item.disabled"
          :aria-haspopup="item.children?.length ? 'menu' : undefined"
          @click="pick(item)"
        >
          <span class="t-action-bar__label">{{ item.label }}</span>
          <TIcon
            v-if="item.children?.length"
            class="t-action-bar__chevron"
            icon="ticon:chevron-right"
          />
        </TButton>
      </div>
    </TDropdown>
  </div>
</template>

<style scoped>
.t-action-bar {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}

.t-action-bar__menu {
  display: flex;
  flex-direction: column;
  padding: var(--t-space-1);
}

.t-action-bar__menu > .t-button {
  justify-content: flex-start;
}

.t-action-bar__label {
  flex: 1;
  text-align: start;
}

.t-action-bar__chevron {
  margin-inline-start: var(--t-space-3);
  opacity: 0.6;
}

.t-action-bar__back {
  font-weight: 600;
  border-bottom: 1px solid var(--t-color-border);
  border-radius: 0;
  margin-bottom: var(--t-space-1);
}
</style>
