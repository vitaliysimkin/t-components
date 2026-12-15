<template>
  <span
    class="t-avatar"
    :class="[
      typeof size === 'string' && `t-avatar--${size}`,
      { 't-avatar--unknown': unknown, 't-avatar--icon': showIcon, 't-avatar--color': color && !unknown },
    ]"
    :style="{
      '--t-avatar-size': typeof size === 'number' ? `${size}px` : undefined,
      '--t-avatar-color': color,
    }"
    :role="alt ? 'img' : undefined"
    :aria-label="alt || undefined"
    :aria-hidden="alt ? undefined : 'true'"
  >
    <img
      v-if="showImage"
      :src="src"
      alt=""
      :loading="lazy ? 'lazy' : undefined"
      :decoding="lazy ? 'async' : undefined"
      @error="failed = true"
    >
    <Icon
      v-else-if="showIcon"
      :icon="icon!"
    />
    <slot v-else>{{ unknown ? '?' : initials }}</slot>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from './TIcon.vue'

export interface TAvatarProps {
  src?: string
  name?: string
  /** A number is the size in px. */
  size?: number | 'mini' | 'small' | 'default' | 'large' | 'xlarge'
  alt?: string
  /** Any CSS colour: the colour of the initials, with a soft background of the same colour. */
  color?: string
  /** `unknown`: "?" in a ring, for a person who is not known. */
  tone?: 'unknown'
  /** Icon instead of the initials (a team, a company). */
  icon?: string
  /** The image loads when it comes near the screen. */
  lazy?: boolean
}

const props = withDefaults(defineProps<TAvatarProps>(), {
  size: 'default',
})

// A failed image shows the initials; a new src tries again.
const failed = ref(false)
watch(() => props.src, () => { failed.value = false })

const unknown = computed(() => props.tone === 'unknown')
const showImage = computed(() => !!props.src && !failed.value && !unknown.value)
const showIcon = computed(() => !!props.icon && !showImage.value && !unknown.value)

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
  font-size: max(8px, calc(var(--t-avatar-size) * 0.4));
  font-weight: var(--t-font-weight-semibold);
  line-height: 1;
}

.t-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.t-avatar--icon,
.t-avatar--unknown {
  background: var(--t-color-surface-2);
  color: var(--t-color-text-muted);
}

.t-avatar--icon {
  font-size: calc(var(--t-avatar-size) * 0.6);
}

.t-avatar--unknown {
  color: var(--t-color-warning);
  outline: 2px solid var(--t-color-warning);
  outline-offset: -2px;
}

.t-avatar--color {
  color: var(--t-avatar-color);
  background: color-mix(in srgb, var(--t-avatar-color) 18%, var(--t-color-bg));
}

.t-avatar--mini { --t-avatar-size: 1.125rem; }
.t-avatar--small { --t-avatar-size: var(--t-control-h-mini); }
.t-avatar--default { --t-avatar-size: var(--t-control-h-small); }
.t-avatar--large { --t-avatar-size: var(--t-control-h-large); }
.t-avatar--xlarge { --t-avatar-size: var(--t-space-8); }
</style>
