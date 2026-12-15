<script setup lang="ts">
import { useTemplateRef } from 'vue'
import TButton from '../TButton.vue'

/** Width of the dialog: 460, 560 or 880px, never wider than the screen. */
export type TDialogBodySize = 'small' | 'medium' | 'large'

export interface TDialogBodyProps {
  size?: TDialogBodySize
  /** Text of the main button; without it there is no main button */
  submitText?: string
  /** Text of the cancel button; without it there is no cancel button */
  cancelText?: string
  /** The action is running: the main button is off, `submit` is not emitted */
  busy?: boolean
  /** The main button is off (the form is not filled in yet) */
  submitDisabled?: boolean
  /** Error text under the content, above the buttons */
  error?: string
  /** The main button is red (removal) */
  danger?: boolean
  /** Small dialog (confirm, prompt): no line above the buttons, quiet cancel button, the width comes from the window */
  compact?: boolean
}

const props = withDefaults(defineProps<TDialogBodyProps>(), { size: 'medium' })

const emit = defineEmits<{
  /** The main button or Enter in a field */
  submit: []
  cancel: []
}>()

defineSlots<{
  default?: () => unknown
  /** Replaces the row of buttons */
  footer?: () => unknown
  /** Extra buttons on the left of the row */
  start?: () => unknown
  /** Extra buttons between cancel and the main one */
  more?: () => unknown
}>()

const content = useTemplateRef<HTMLElement>('content')

const onSubmit = (e: Event) => {
  // A form inside the content handles its own submit.
  if (e.target !== e.currentTarget) return
  e.preventDefault()
  // A button of the content without `type` is not the main button.
  const by = (e as SubmitEvent).submitter
  if (by && content.value?.contains(by) && by.getAttribute('type') !== 'submit') return
  if (!props.busy && !props.submitDisabled) emit('submit')
}
</script>

<template>
  <form
    class="t-dialog-body"
    :class="[`t-dialog-body--${size}`, { 't-dialog-body--compact': compact }]"
    novalidate
    :aria-busy="busy || undefined"
    @submit="onSubmit"
  >
    <div
      ref="content"
      class="t-dialog-body__content"
    >
      <slot />
      <p
        v-if="error"
        class="t-dialog-body__error"
        role="alert"
      >
        {{ error }}
      </p>
    </div>
    <footer
      v-if="$slots.footer || $slots.start || $slots.more || submitText || cancelText"
      class="t-dialog-body__footer"
    >
      <slot name="footer">
        <div
          v-if="$slots.start"
          class="t-dialog-body__start"
        >
          <slot name="start" />
        </div>
        <TButton
          v-if="cancelText"
          type="button"
          :mode="compact ? 'plain' : 'filled'"
          @click="emit('cancel')"
        >
          {{ cancelText }}
        </TButton>
        <slot name="more" />
        <TButton
          v-if="submitText"
          type="submit"
          :variant="danger ? 'danger' : 'accent'"
          :class="{ 'is-loading': busy }"
          :disabled="busy || submitDisabled"
        >
          {{ submitText }}
        </TButton>
      </slot>
    </footer>
  </form>
</template>

<style scoped>
.t-dialog-body {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  margin: 0;
  /* The window fits its content (90vw at most, with its border), so the least width sets the width. */
  min-width: min(var(--t-dialog-width), calc(90vw - 2px));
}

.t-dialog-body--small { --t-dialog-width: 460px; }
.t-dialog-body--medium { --t-dialog-width: 560px; }
.t-dialog-body--large { --t-dialog-width: 880px; }
.t-dialog-body--compact { --t-dialog-width: 280px; }

.t-dialog-body__content {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-3);
  min-width: 0;
  padding: var(--t-space-1) var(--t-space-4) var(--t-space-4);
}

.t-dialog-body__error {
  margin: 0;
  padding: var(--t-space-2) var(--t-space-3);
  border-radius: var(--t-radius-default);
  background: var(--t-color-danger-plain-bg);
  color: var(--t-color-danger);
  font-size: var(--t-font-size-default);
  overflow-wrap: anywhere;
}

.t-dialog-body__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--t-space-2);
  padding: var(--t-space-3) var(--t-space-4);
  border-top: 1px solid var(--t-color-border);
}

.t-dialog-body__start {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  margin-right: auto;
}

.t-dialog-body--compact .t-dialog-body__content {
  padding: var(--t-space-4);
}

.t-dialog-body--compact .t-dialog-body__footer {
  padding: 0 var(--t-space-4) var(--t-space-4);
  border-top: 0;
}
</style>
