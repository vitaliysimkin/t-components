<script setup lang="ts">
import TButton from './TButton.vue'
import TDot from './TDot.vue'
import type { TStatusTone } from './types'

export interface TBannerProps {
  tone?: TStatusTone
  /** Shows the close button. */
  dismissible?: boolean
  /** `aria-label` of the close button. */
  dismissLabel?: string
}

withDefaults(defineProps<TBannerProps>(), {
  tone: 'info',
  dismissLabel: 'Dismiss',
})

defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div
    class="t-banner"
    :class="`t-banner--${tone}`"
    :role="tone === 'danger' ? 'alert' : 'status'"
  >
    <TDot
      class="t-banner__dot"
      :tone="tone"
    />
    <div class="t-banner__body">
      <slot />
    </div>
    <div
      v-if="$slots.action || dismissible"
      class="t-banner__action"
    >
      <slot name="action" />
      <TButton
        v-if="dismissible"
        type="button"
        icon="ticon:close"
        mode="ghost"
        size="small"
        :aria-label="dismissLabel"
        @click="$emit('dismiss')"
      />
    </div>
  </div>
</template>

<style scoped>
.t-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-medium);
  background: var(--t-color-surface);
  font-size: var(--t-font-size-small);
}

.t-banner__dot {
  margin-top: 6px;
}

.t-banner__body {
  flex: 1 1 auto;
  min-width: 0;
}

.t-banner__action {
  display: flex;
  flex: none;
  align-self: center;
  gap: var(--t-space-2);
}

.t-banner--success {
  background: var(--t-color-success-plain-bg);
  border-color: color-mix(in srgb, var(--t-color-success) 35%, var(--t-color-border));
}

.t-banner--warning {
  background: var(--t-color-warning-plain-bg);
  border-color: color-mix(in srgb, var(--t-color-warning) 35%, var(--t-color-border));
}

.t-banner--danger {
  background: var(--t-color-danger-plain-bg);
  border-color: color-mix(in srgb, var(--t-color-danger) 35%, var(--t-color-border));
}
</style>
