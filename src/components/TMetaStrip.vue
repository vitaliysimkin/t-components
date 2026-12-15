<script setup lang="ts">
import TTag, { type TTagProps } from './TTag.vue'

export type TMetaStripItem =
  | { kind: 'tag'; label: string; tone?: TTagProps['variant'] }
  | { kind: 'text'; label: string }
  | { kind: 'mono'; label: string }
  | { kind: 'link'; label: string; to: string }
  | { kind: 'time'; value: string }

export interface TMetaStripProps {
  items: TMetaStripItem[]
  /** Text of a `time` item. */
  formatTime?: (value: string) => string
}

withDefaults(defineProps<TMetaStripProps>(), {
  formatTime: (value: string) => new Date(value).toLocaleString(),
})
</script>

<template>
  <div class="t-meta-strip">
    <template
      v-for="(item, i) in items"
      :key="i"
    >
      <span
        v-if="i"
        class="t-meta-strip__sep"
        aria-hidden="true"
      >·</span>
      <TTag
        v-if="item.kind === 'tag'"
        :label="item.label"
        :variant="item.tone"
        size="small"
      />
      <code v-else-if="item.kind === 'mono'">{{ item.label }}</code>
      <RouterLink
        v-else-if="item.kind === 'link'"
        :to="item.to"
        class="t-meta-strip__link"
      >
        {{ item.label }}
      </RouterLink>
      <time
        v-else-if="item.kind === 'time'"
        :datetime="item.value"
      >{{ formatTime(item.value) }}</time>
      <span v-else>{{ item.label }}</span>
    </template>
  </div>
</template>

<style scoped>
.t-meta-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-1) var(--t-space-2);
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
}

.t-meta-strip__link {
  color: var(--t-color-accent);
}
</style>
