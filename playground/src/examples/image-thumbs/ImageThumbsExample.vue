<script setup lang="ts">
import { ref } from 'vue'
import { TImageThumbs } from '@vitaliysimkin/t-components'

const picture = (hue: number) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="hsl(${hue} 35% 65%)"/><path d="M0 200 90 90l60 60 60-80 110 130z" fill="hsl(${hue} 30% 30%)"/></svg>`)
const images = ref([200, 120, 30].map((hue, i) => ({ src: picture(hue), alt: `Image ${i + 1}`, href: '#' })))
</script>

<template>
  <div class="demo">
    <TImageThumbs :images="images" />
    <TImageThumbs
      :images="images"
      size="small"
      removable
      @remove="(_, i) => images.splice(i, 1)"
    />
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-4);
}
</style>
