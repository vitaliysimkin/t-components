<script setup lang="ts">
import { computed } from 'vue'
import TButton from './TButton.vue'
import TDot from './TDot.vue'

export interface TSaveBarProps {
  dirty?: boolean
  busy?: boolean
  /** Only Save is off (a field has an error). */
  saveDisabled?: boolean
  /** Shown instead of the state text. */
  error?: string
  /** Number of changes in the default text. */
  count?: number
  saveLabel?: string
  discardLabel?: string
  /** Own state text instead of the default one. */
  statusText?: string
}

const props = withDefaults(defineProps<TSaveBarProps>(), {
  saveLabel: 'Save',
  discardLabel: 'Discard',
})

defineEmits<{ save: [], discard: [] }>()

const text = computed(() => {
  if (props.error) return props.error
  if (props.statusText !== undefined) return props.statusText
  if (!props.dirty) return 'All changes saved'
  return props.count === undefined ? 'Unsaved changes' : `Unsaved changes: ${props.count}`
})
</script>

<template>
  <div class="t-save-bar">
    <span
      class="t-save-bar__text"
      :class="{ 't-save-bar__text--dirty': dirty, 't-save-bar__text--error': error }"
      role="status"
    >
      <TDot
        v-if="dirty || error"
        :tone="error ? 'danger' : 'warning'"
      />
      {{ text }}
    </span>
    <div class="t-save-bar__actions">
      <TButton
        type="button"
        size="small"
        :label="discardLabel"
        :disabled="!dirty || busy"
        @click="$emit('discard')"
      />
      <TButton
        type="button"
        size="small"
        variant="accent"
        :label="saveLabel"
        :disabled="!dirty || busy || saveDisabled"
        @click="$emit('save')"
      />
    </div>
  </div>
</template>

<style scoped>
.t-save-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-2);
  padding-top: var(--t-space-2);
  border-top: 1px solid var(--t-color-border);
}

.t-save-bar__text {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--t-space-2);
  min-width: 0;
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
}

.t-save-bar__text--dirty { color: var(--t-color-text); }
.t-save-bar__text--error { color: var(--t-color-danger); }

.t-save-bar__actions {
  display: flex;
  gap: var(--t-space-2);
  margin-left: auto;
}
</style>
