<script setup lang="ts">
import { computed } from 'vue'

export interface THighlightProps {
  text: string
  /** What to mark, in any case; a string is one phrase, an array is several */
  words: string | string[]
}

const props = defineProps<THighlightProps>()

// Odd parts are the marked ones: split keeps what the group matched.
const parts = computed(() => {
  const words = [props.words].flat().filter((w) => w.trim()).sort((a, b) => b.length - a.length)
  if (!words.length) return [props.text]
  return props.text.split(new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'giu'))
})
</script>

<template>
  <span class="t-highlight"><template
    v-for="(part, i) in parts"
    :key="i"
  ><mark v-if="i % 2">{{ part }}</mark><template v-else>{{ part }}</template></template></span>
</template>

<style scoped>
.t-highlight > mark {
  border-radius: var(--t-radius-mini);
  background: color-mix(in srgb, var(--t-color-warning) 32%, transparent);
  color: inherit;
}
</style>
