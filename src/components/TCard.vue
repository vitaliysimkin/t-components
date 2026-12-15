<template>
  <div
    class="t-card"
    :class="[`t-card--${variant}`, `t-card--pad-${padding}`]"
  >
    <div
      v-if="hasHeader"
      class="t-card__header"
      :class="{ 't-card__header--row': hasRow }"
    >
      <slot name="header">
        <template v-if="hasRow">
          <div class="t-card__title">
            <slot name="title">
              {{ header }}
            </slot>
          </div>
          <div
            v-if="slots.actions"
            class="t-card__actions"
          >
            <slot name="actions" />
          </div>
        </template>
        <template v-else>
          {{ header }}
        </template>
      </slot>
    </div>
    <div class="t-card__body">
      <slot />
    </div>
    <div
      v-if="hasFooter"
      class="t-card__footer"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSlots, computed } from 'vue'

export interface TCardProps {
  header?: string
  /** `outline`: frame and fill; `island`: the sheet fill (glass on the glass sets) without a frame; `plain`: neither. */
  variant?: 'outline' | 'island' | 'plain'
  padding?: 'none' | 'small' | 'default'
}

const props = withDefaults(defineProps<TCardProps>(), {
  variant: 'outline',
  padding: 'default',
})

const slots = useSlots()

const hasRow = computed(() => !slots.header && !!(slots.title || slots.actions))
const hasHeader = computed(() => !!(props.header || slots.header || hasRow.value))
const hasFooter = computed(() => !!slots.footer)
</script>

<style scoped>
.t-card {
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-large);
  background: var(--t-color-surface);
  overflow: hidden;
}

.t-card__header {
  padding: var(--t-space-3) var(--t-space-4);
  border-bottom: 1px solid var(--t-color-border);
  font-size: var(--t-font-size-default);
  font-weight: var(--t-font-weight-semibold);
  color: var(--t-color-text);
  line-height: var(--t-line-height);
}

.t-card__body {
  padding: var(--t-space-4);
  color: var(--t-color-text);
  font-size: var(--t-font-size-default);
  line-height: var(--t-line-height);
}

.t-card__footer {
  padding: var(--t-space-3) var(--t-space-4);
  border-top: 1px solid var(--t-color-border);
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-small);
  line-height: var(--t-line-height);
}
.t-card__header--row {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
}

.t-card__title {
  flex: 1;
  min-width: 0;
}

.t-card__actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--t-space-2);
}

.t-card--pad-small > .t-card__header,
.t-card--pad-small > .t-card__footer {
  padding: var(--t-space-2);
}

.t-card--pad-small > .t-card__body {
  padding: var(--t-space-2);
}

.t-card--island,
.t-card--plain {
  border: 0;
  overflow: visible;
}

.t-card--plain {
  border-radius: 0;
  background: none;
}

.t-card--island {
  position: relative;
  background: var(--t-sheet-bg, var(--t-color-app-bg));
  -webkit-backdrop-filter: var(--t-panel-filter, var(--t-glass-filter));
  backdrop-filter: var(--t-panel-filter, var(--t-glass-filter));
  box-shadow: var(--t-island-shadow, none);
}

/* Without a frame there are no lines inside: the gap alone separates the header. */
.t-card:is(.t-card--island, .t-card--plain) > :is(.t-card__header, .t-card__footer) {
  border: 0;
}

.t-card--pad-default:is(.t-card--island, .t-card--plain) > * {
  padding: var(--t-space-3);
}

.t-card:is(.t-card--island, .t-card--plain) > .t-card__header {
  padding-bottom: 0;
}

.t-card:is(.t-card--island, .t-card--plain) > .t-card__header + .t-card__body {
  padding-top: var(--t-space-2);
}

.t-card--pad-small:is(.t-card--island, .t-card--plain) > .t-card__header + .t-card__body {
  padding-top: var(--t-space-1);
}

.t-card.t-card--plain > * {
  padding-inline: 0;
}

.t-card.t-card--pad-none > .t-card__body {
  padding: 0;
}
</style>
