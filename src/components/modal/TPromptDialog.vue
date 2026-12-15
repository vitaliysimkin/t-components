<script setup lang="ts">
import { ref, useId, type Component } from 'vue'
import TInput from '../TInput.vue'
import DialogHeader from './DialogHeader.vue'
import TDialogBody from './TDialogBody.vue'
import { keepEnter } from './keepEnter'
import type { DialogVariant } from './TConfirmDialog.vue'

const props = withDefaults(
  defineProps<{
    title?: string
    message?: string
    confirmText?: string
    cancelText?: string
    variant?: DialogVariant
    inputValue?: string
    placeholder?: string
    inputLabel?: string
    contentComponent?: Component | null
    componentProps?: Record<string, unknown>
    onConfirm?: (value: string) => void
    onCancel?: () => void
  }>(),
  {
    confirmText: 'OK',
    cancelText: 'Cancel',
    variant: 'neutral',
    inputValue: '',
    contentComponent: null,
    componentProps: () => ({}),
  }
)

const inputId = useId()
const inputModel = ref(props.inputValue ?? '')
</script>

<template>
  <TDialogBody
    class="t-prompt-dialog"
    compact
    :submit-text="confirmText"
    :cancel-text="cancelText"
    :danger="variant === 'danger'"
    @submit="props.onConfirm?.(inputModel)"
    @cancel="props.onCancel?.()"
  >
    <DialogHeader
      :title="title"
      :variant="variant"
    />
    <p
      v-if="message"
      class="t-prompt-dialog-message"
    >
      {{ message }}
    </p>
    <div class="t-prompt-dialog-input-wrap">
      <label
        v-if="inputLabel"
        class="t-prompt-dialog-label"
        :for="contentComponent ? undefined : inputId"
      >{{ inputLabel }}</label>
      <div
        v-if="contentComponent"
        @keydown="keepEnter"
      >
        <component
          :is="contentComponent"
          v-bind="componentProps"
        />
      </div>
      <TInput
        v-else
        :id="inputId"
        v-model="inputModel"
        :placeholder="placeholder"
      />
    </div>
  </TDialogBody>
</template>

<style scoped>
.t-prompt-dialog-message {
  margin: 0;
  font-size: var(--t-font-size-default);
  line-height: 1.5;
  color: var(--t-color-text-muted);
}

.t-prompt-dialog-input-wrap {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
}

.t-prompt-dialog-label {
  font-size: var(--t-font-size-default);
  font-weight: 500;
  color: var(--t-color-text);
}
</style>
