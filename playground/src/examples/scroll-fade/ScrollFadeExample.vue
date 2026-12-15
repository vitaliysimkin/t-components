<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useScrollFade, vScrollFade } from '@vitaliysimkin/t-components'

const list = useTemplateRef<HTMLElement>('list')
useScrollFade(list)
</script>

<template>
  <div class="demo">
    <div
      ref="list"
      class="list"
      tabindex="0"
    >
      <div
        v-for="i in 20"
        :key="i"
      >
        Line {{ i }}
      </div>
    </div>
    <div
      v-scroll-fade:x
      class="line"
      tabindex="0"
    >
      <span
        v-for="i in 20"
        :key="i"
      >Column {{ i }}</span>
    </div>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-4);
  width: 100%;
  max-width: 24rem;
}

.list {
  height: 10rem;
  overflow: auto;
}

.line {
  display: flex;
  gap: var(--t-space-4);
  overflow: auto;
  white-space: nowrap;
}
</style>
