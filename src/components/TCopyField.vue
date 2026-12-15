<script setup lang="ts">
import Input from './TInput.vue'
import CopyButton from './TCopyButton.vue'

export interface TCopyFieldProps {
  value: string
  copyLabel?: string
  copiedLabel?: string
}

withDefaults(defineProps<TCopyFieldProps>(), {
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
})

const emit = defineEmits<{
  'copy': [value: string]
  'copy-error': [value: string]
}>()
</script>

<template>
  <div class="t-copy-field">
    <Input
      class="t-copy-field__value"
      :model-value="value"
      :title="value"
      readonly
      size="small"
    />
    <CopyButton
      size="small"
      :value="value"
      :label="copyLabel"
      :copied-label="copiedLabel"
      @copy="emit('copy', $event)"
      @copy-error="emit('copy-error', $event)"
    />
  </div>
</template>

<style scoped>
.t-copy-field {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-2);
  width: 100%;
  min-width: 0;
}

.t-copy-field__value {
  flex: 1 1 auto;
  font-family: var(--t-font-mono);
}
</style>
