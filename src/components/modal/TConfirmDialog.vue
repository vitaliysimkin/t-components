<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import TFormField from '../TFormField.vue'
import TInput from '../TInput.vue'
import DialogHeader from './DialogHeader.vue'
import TDialogBody from './TDialogBody.vue'
import { keepEnter } from './keepEnter'

export type DialogVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** The text to type before the main button works. */
export interface TConfirmRequireText {
  value: string
  /** Label of the field instead of `requireLabel` */
  label?: string
}

const props = withDefaults(
  defineProps<{
    title?: string
    message?: string
    /** What the action is about (a name, an id): shown after the message */
    subject?: string
    /** Small text under the message */
    details?: string
    /** The main button works only after this text is typed; the button is red */
    requireText?: TConfirmRequireText
    /** Label of the field of `requireText`; `{value}` is the text to type */
    requireLabel?: string
    /** Hint under the field of `requireText` */
    requireHint?: string
    confirmText?: string
    cancelText?: string
    variant?: DialogVariant
    /** The main button is red, without the icon of `variant="danger"` */
    danger?: boolean
    busy?: boolean
    /** Error text in a banner above the buttons */
    error?: string
    /** When true, the cancel button is hidden (alert mode) */
    alertMode?: boolean
    contentComponent?: Component | null
    componentProps?: Record<string, unknown>
    onConfirm?: () => void
    onCancel?: () => void
  }>(),
  {
    requireLabel: 'Type {value} to confirm',
    requireHint: 'This cannot be undone.',
    confirmText: 'OK',
    cancelText: 'Cancel',
    variant: 'neutral',
    alertMode: false,
    contentComponent: null,
    componentProps: () => ({}),
  }
)

defineSlots<{
  /** Content instead of the message */
  default?: () => unknown
  /** Left side of the row of buttons */
  start?: () => unknown
}>()

const typed = ref('')
const locked = computed(() => !!props.requireText && typed.value !== props.requireText.value)
const label = computed(() => {
  const [before, ...after] = props.requireLabel.split('{value}')
  return { before, after: after.join('{value}'), hasValue: after.length > 0 }
})
</script>

<template>
  <TDialogBody
    class="t-confirm-dialog"
    compact
    :submit-text="confirmText"
    :cancel-text="alertMode ? '' : cancelText"
    :danger="danger || variant === 'danger' || !!requireText"
    :busy="busy"
    :submit-disabled="locked"
    :error="error"
    @submit="props.onConfirm?.()"
    @cancel="props.onCancel?.()"
  >
    <DialogHeader
      :title="title"
      :variant="variant"
    />
    <slot>
      <div
        v-if="contentComponent"
        @keydown="keepEnter"
      >
        <component
          :is="contentComponent"
          v-bind="componentProps"
        />
      </div>
      <p
        v-else-if="message || subject"
        class="t-confirm-dialog-message"
      >
        {{ message }}<template v-if="subject">
          <template v-if="message">
            —
          </template><strong class="t-confirm-dialog-value">{{ subject }}</strong>
        </template>
      </p>
    </slot>
    <p
      v-if="details"
      class="t-confirm-dialog-details"
    >
      {{ details }}
    </p>
    <TFormField
      v-if="requireText"
      :label="requireText.label"
      :hint="requireHint"
    >
      <template
        v-if="!requireText.label"
        #label="{ for: id }"
      >
        <label
          class="t-confirm-dialog-label"
          :for="id"
        >{{ label.before }}<strong
          v-if="label.hasValue"
          class="t-confirm-dialog-value"
        >{{ requireText.value }}</strong>{{ label.after }}</label>
      </template>
      <template #default="{ id, ariaDescribedby }">
        <TInput
          :id="id"
          v-model="typed"
          class="t-confirm-dialog-value"
          autocomplete="off"
          spellcheck="false"
          :placeholder="requireText.value"
          :aria-describedby="ariaDescribedby"
        />
      </template>
    </TFormField>
    <template
      v-if="$slots.start"
      #start
    >
      <slot name="start" />
    </template>
  </TDialogBody>
</template>

<style scoped>
.t-confirm-dialog-message {
  margin: 0;
  font-size: var(--t-font-size-default);
  line-height: 1.5;
  color: var(--t-color-text-muted);
  overflow-wrap: anywhere;
}

.t-confirm-dialog-details {
  margin: 0;
  font-size: var(--t-font-size-small);
  color: var(--t-color-text-muted);
}

.t-confirm-dialog-label {
  font-size: var(--t-font-size-small);
  line-height: 1.2;
  color: var(--t-color-text);
}

.t-confirm-dialog-value {
  font-family: var(--t-font-mono);
}
</style>
