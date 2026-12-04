<template>
  <span
    class="t-avatar"
    :class="`t-avatar--${size}`"
    :role="alt ? 'img' : undefined"
    :aria-label="alt || undefined"
    :aria-hidden="alt ? undefined : 'true'"
  >
    <img
      v-if="src && !failed"
      :src="src"
      alt=""
      @error="failed = true"
    >
    <template v-else>{{ initials }}</template>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface TAvatarProps {
  src?: string
  name?: string
  size?: 'small' | 'default' | 'large'
  alt?: string
}

const props = withDefaults(defineProps<TAvatarProps>(), {
  size: 'default',
})

// A failed image shows the initials; a new src tries again.
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })

const initials = computed(() => {
  const parts = (props.name ?? '').split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const s =
    parts.length >= 2
      ? [...parts[0]!][0]! + [...parts[1]!][0]!
      : [...(parts[0] ?? '?')].slice(0, 2).join('')
  return s.toUpperCase()
})
</script>

<style scoped>
.t-avatar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--t-avatar-size);
  height: var(--t-avatar-size);
  border-radius: 50%;
  overflow: hidden;
  background: var(--t-color-accent-plain-bg);
  color: var(--t-color-accent);
  font-size: calc(var(--t-avatar-size) * 0.4);
  font-weight: var(--t-font-weight-semibold);
  line-height: 1;
}

.t-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.t-avatar--small { --t-avatar-size: var(--t-control-h-mini); }
.t-avatar--default { --t-avatar-size: var(--t-control-h-small); }
.t-avatar--large { --t-avatar-size: var(--t-control-h-large); }
</style>
