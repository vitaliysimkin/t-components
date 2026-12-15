<script setup lang="ts">
import { computed } from 'vue'

export interface TSectionTitleProps {
  /** `block`: a section; `part`: a part of it; `label`: a small muted title of a group. */
  level?: 'block' | 'part' | 'label'
  /** Tag of the title; by level h2, h3, div. */
  tag?: string
}

const props = withDefaults(defineProps<TSectionTitleProps>(), {
  level: 'block',
})

const titleTag = computed(() => props.tag ?? { block: 'h2', part: 'h3', label: 'div' }[props.level])
</script>

<template>
  <div
    class="t-section-title"
    :class="`t-section-title--${level}`"
  >
    <component
      :is="titleTag"
      class="t-section-title__text"
    >
      <slot />
    </component>
    <div
      v-if="$slots.actions"
      class="t-section-title__actions"
    >
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.t-section-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-2);
}

.t-section-title__text {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: var(--t-font-size-h2);
  font-weight: var(--t-font-weight-semibold);
  line-height: var(--t-line-height-tight);
}

.t-section-title--part .t-section-title__text { font-size: var(--t-font-size-h3); }

.t-section-title--label .t-section-title__text {
  font-size: var(--t-font-size-mini);
  color: var(--t-color-text-muted);
}

.t-section-title__actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--t-space-2);
}
</style>
