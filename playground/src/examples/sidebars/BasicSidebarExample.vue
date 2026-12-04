<script setup lang="ts">
import { computed, ref } from 'vue'
import { TSidebar, TTabs } from '@vitaliysimkin/t-components'
import type { TTabItem } from '@vitaliysimkin/t-components'

const collapsed = ref(true)
const control = ref<string | number>('handle')
const collapseControl = computed(() => control.value as 'handle' | 'footer' | 'none')
const controls: TTabItem[] = [
  { value: 'handle', label: 'handle' },
  { value: 'footer', label: 'footer' },
  { value: 'none', label: 'none' }
]

const menuItems = [
  { route: '/demo/dashboard', title: 'Dashboard', icon: 'material-symbols-light:space-dashboard-outline' },
  { route: '/demo/prompts', title: 'Prompts', icon: 'material-symbols-light:integration-instructions-outline' },
  { route: '/demo/settings', title: 'Settings', icon: 'material-symbols-light:settings-outline' }
]
</script>

<template>
  <TTabs
    v-model="control"
    :tabs="controls"
    variant="segmented"
    class="control"
  /> <!-- collapseControl -->
  <!-- swallow demo nav -->
  <div
    class="frame"
    @click.capture.prevent
  >
    <TSidebar
      v-model:collapsed="collapsed"
      :menu-items="menuItems"
      header-icon="system-uicons:document-stack"
      header-label="Demo App"
      expand-mode="handle"
      :collapse-control="collapseControl"
      nested
    /> <!-- handle (default): hover the sidebar, the round handle on its edge toggles it; nested: only for embedded sidebars -->
  </div>
</template>

<style scoped>
.frame {
  display: flex;
  height: 420px;
  width: 100%;
}
.frame :deep(.t-sidebar) { height: 100%; }
.control { margin-bottom: var(--t-space-3); }
</style>
