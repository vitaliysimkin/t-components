<script setup lang="ts">
// Internal: the title of TConfirmDialog and TPromptDialog with the icon of its variant.
import Icon from '../TIcon.vue'
import type { DialogVariant } from './TConfirmDialog.vue'

defineProps<{ title?: string; variant: DialogVariant }>()

const ICONS: Record<DialogVariant, string> = {
  neutral: '',
  info: 'ticon:info',
  success: 'ticon:check-circle',
  warning: 'ticon:warning',
  danger: 'ticon:error',
}
</script>

<template>
  <div
    v-if="ICONS[variant] || title"
    class="t-dialog-header"
  >
    <Icon
      v-if="ICONS[variant]"
      :icon="ICONS[variant]"
      class="t-dialog-header__icon"
      :style="{ color: `var(--t-color-${variant})` }"
    />
    <span
      v-if="title"
      class="t-dialog-header__title"
    >{{ title }}</span>
  </div>
</template>

<style scoped>
.t-dialog-header {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}

.t-dialog-header__icon {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
}

.t-dialog-header__title {
  font-size: var(--t-font-size-default);
  font-weight: 600;
  color: var(--t-color-text);
}
</style>
