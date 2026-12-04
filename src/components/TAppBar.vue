<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// undefined (not Vue's boolean false) when absent: then the measured width decides.
const props = withDefaults(defineProps<{
  compact?: boolean
}>(), { compact: undefined })

const root = ref<HTMLElement>()
const narrow = ref(false)
let observer: ResizeObserver | undefined

onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !root.value) return
  observer = new ResizeObserver(([entry]) => {
    if (entry) narrow.value = entry.contentRect.width <= 720
  })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())

const isCompact = computed(() => props.compact ?? narrow.value)
</script>

<template>
  <div
    ref="root"
    class="t-app-bar"
    :class="{ 't-app-bar--compact': isCompact }"
  >
    <div
      v-if="$slots.start"
      class="t-app-bar__start"
    >
      <slot name="start" />
    </div>
    <div class="t-app-bar__main">
      <slot />
    </div>
    <div
      v-if="$slots.end"
      class="t-app-bar__end"
    >
      <slot name="end" />
    </div>
  </div>
</template>

<style scoped>
.t-app-bar {
  display: flex;
  align-items: center;
  gap: var(--t-space-3);
  box-sizing: border-box;
  height: var(--t-shell-header-height);
  padding-inline: var(--t-space-4);
  border-bottom: 1px solid var(--t-color-shell-line);
  white-space: nowrap;
}

.t-app-bar__start,
.t-app-bar__end {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  flex: none;
}

.t-app-bar__main {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
</style>
