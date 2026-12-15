<script setup lang="ts">
import { computed } from 'vue'
import Icon from './TIcon.vue'
import TButton from './TButton.vue'
import type { TStatusTone } from './types'

export interface TEmptyProps {
  title?: string
  description?: string
  /** Without it the icon follows `tone`. */
  icon?: string
  /** Colour of the icon; `danger` is a failure and is announced at once. */
  tone?: TStatusTone
  /** Shows the retry button. */
  retry?: boolean
  retryLabel?: string
  /** One line of text; the icon only with `icon` or `tone`. */
  inline?: boolean
  /** Small icon and paddings, for a block inside a page. */
  compact?: boolean
}

const props = withDefaults(defineProps<TEmptyProps>(), {
  retryLabel: 'Retry',
})

defineEmits<{ retry: [] }>()

const TONE_ICON: Record<TStatusTone, string> = {
  info: 'ticon:info',
  success: 'ticon:check-circle',
  warning: 'ticon:warning',
  danger: 'ticon:error',
}

const iconName = computed(() => props.icon ?? (props.tone ? TONE_ICON[props.tone] : 'ticon:inbox'))
</script>

<template>
  <div
    class="t-empty"
    :class="[tone && `t-empty--${tone}`, { 't-empty--inline': inline, 't-empty--compact': compact }]"
    :role="tone === 'danger' ? 'alert' : undefined"
  >
    <div
      v-if="!inline || icon || tone || $slots.icon"
      class="t-empty__icon"
    >
      <slot name="icon">
        <Icon
          :icon="iconName"
          class="t-empty__icon-svg"
        />
      </slot>
    </div>
    <strong
      v-if="title"
      class="t-empty__title"
    >{{ title }}</strong>
    <p
      v-if="description"
      class="t-empty__description"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.default || retry"
      class="t-empty__content"
    >
      <slot />
      <TButton
        v-if="retry"
        type="button"
        class="t-empty__retry"
        :size="inline || compact ? 'small' : 'default'"
        :label="retryLabel"
        @click="$emit('retry')"
      />
    </div>
  </div>
</template>

<style scoped>
.t-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--t-space-3);
  padding: var(--t-space-7) var(--t-space-4);
  text-align: center;
}

.t-empty__icon,
.t-empty__title,
.t-empty__description {
  /* Cascade: icon first, then the text; shift is 0 at reduced, duration is 0 at off. */
  animation: t-empty-rise var(--t-duration-slow) var(--t-ease) both;
}

.t-empty__title,
.t-empty__description {
  animation-delay: calc(var(--t-duration-slow) * 0.4);
}

@keyframes t-empty-rise {
  from {
    opacity: 0;
    transform: translateY(calc(16px * var(--t-motion-move)));
  }
}

.t-empty__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--t-color-text-muted);
}

.t-empty__icon-svg {
  font-size: 3rem;
}

.t-empty__title {
  font-size: var(--t-font-size-default);
  font-weight: var(--t-font-weight-semibold);
  color: var(--t-color-text);
  line-height: var(--t-line-height);
}

.t-empty__description {
  margin: 0;
  font-size: var(--t-font-size-default);
  color: var(--t-color-text-muted);
  line-height: var(--t-line-height);
}

.t-empty__title + .t-empty__description {
  margin-top: calc(-1 * var(--t-space-2));
  font-size: var(--t-font-size-small);
}

.t-empty__content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--t-space-2);
}

.t-empty--info .t-empty__icon { color: var(--t-color-tag-blue); }
.t-empty--success .t-empty__icon { color: var(--t-color-success); }
.t-empty--warning .t-empty__icon { color: var(--t-color-warning); }
.t-empty--danger .t-empty__icon { color: var(--t-color-danger); }

.t-empty--compact {
  gap: var(--t-space-1);
  padding: var(--t-space-1) 0;
}

.t-empty--compact .t-empty__icon-svg {
  font-size: 1.5rem;
}

.t-empty--inline {
  flex-direction: row;
  justify-content: flex-start;
  gap: var(--t-space-2);
  padding: 0;
  text-align: start;
}

.t-empty--inline :is(.t-empty__icon, .t-empty__content) {
  flex: none;
}

.t-empty--inline .t-empty__icon-svg {
  font-size: 1rem;
}

.t-empty:is(.t-empty--compact, .t-empty--inline) :is(.t-empty__title, .t-empty__description) {
  margin-top: 0;
  font-size: var(--t-font-size-small);
}
</style>
