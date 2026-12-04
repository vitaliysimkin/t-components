<script setup lang="ts">
import { computed } from 'vue'
import TButton from './TButton.vue'
import TDropdown from './TDropdown.vue'

export interface TActionBarItem {
  id: string
  label: string
  icon?: string
  action(): void
  primary?: boolean
  disabled?: boolean
  danger?: boolean
}

const props = defineProps<{
  items: TActionBarItem[]
  compact?: boolean
}>()

const primary = computed(() => props.items.filter(i => i.primary))
const rest = computed(() => props.items.filter(i => !i.primary))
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
      @click="item.action()"
    />
    <TDropdown
      v-if="rest.length"
      placement="bottom-end"
      card
    >
      <template #trigger="{ triggerProps }">
        <TButton
          v-bind="triggerProps"
          mode="ghost"
          label="⋯"
          aria-label="More"
        />
      </template>
      <div class="t-action-bar__menu">
        <TButton
          v-for="item in rest"
          :key="item.id"
          mode="ghost"
          :icon="item.icon"
          :label="item.label"
          :variant="item.danger ? 'danger' : 'neutral'"
          :disabled="item.disabled"
          @click="item.action()"
        />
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
</style>
