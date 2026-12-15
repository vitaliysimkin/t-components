<script setup lang="ts">
import { ref } from 'vue'
import { TNavList, type TNavItem } from '@vitaliysimkin/t-components'

const section = ref('security')
const sections: TNavItem[] = [
  { id: 'look', label: 'Interface', icon: 'system-uicons:settings' },
  { id: 'security', label: 'Security', icon: 'system-uicons:lock' },
  { id: 'telegram', label: 'Telegram', icon: 'system-uicons:paper-plane', group: 'ext' },
  { id: 'models', label: 'Models', icon: 'system-uicons:cube', group: 'ext', disabled: true },
]
const file = ref('api')
const files: TNavItem[] = [
  { id: 'api', label: 'api', extra: '12 MB', group: 'Today' },
  { id: 'jobs', label: 'jobs · a very long name of a file that does not fit', extra: '9 MB', group: 'Today' },
  { id: 'old', label: 'api', extra: '7 MB', group: 'Yesterday' },
]
</script>

<template>
  <div class="demo">
    <TNavList
      :items="sections"
      :groups="[{ id: 'ext', label: 'Extensions' }]"
      :active="section"
      aria-label="Settings"
      @select="section = $event.id"
    />
    <TNavList
      :items="files"
      :active="file"
      aria-label="Files"
      @select="file = $event.id"
    />
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 280px));
  gap: var(--t-space-6);
  width: 100%;
}
</style>
