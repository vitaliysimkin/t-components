<script setup lang="ts">
import { TBreadcrumbs } from '@vitaliysimkin/t-components'

const items = [
  { title: 'Home', to: '#' },
  { title: 'Projects', to: '#' },
  { title: 'A very long project name that ellipsizes first', to: '#' },
  { title: 'Settings' },
]
</script>

<template>
  <div class="examples">
    <TBreadcrumbs
      :items="items"
      label="Breadcrumbs"
    />
    <div style="width: 320px; resize: horizontal; overflow: hidden;">
      <TBreadcrumbs
        :items="items"
        label="Breadcrumbs"
      />
    </div>
  </div>
</template>

<style scoped>
.examples {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}
</style>
