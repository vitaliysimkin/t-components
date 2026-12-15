<script setup lang="ts">
import Button from './TButton.vue'
import type { TElementSize } from './types'
import { useCopied } from './useCopied'

export interface TCopyButtonProps {
  value?: string
  /** The text is made on the click; a promise works too */
  getValue?: () => string | Promise<string>
  /** A word beside the icon; without it icon only */
  label?: string
  /** Accessible name and tooltip of the icon-only button */
  copyLabel?: string
  copiedLabel?: string
  size?: TElementSize
  disabled?: boolean
}

withDefaults(defineProps<TCopyButtonProps>(), {
  value: '',
  getValue: undefined,
  label: undefined,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  size: 'default',
})

const emit = defineEmits<{
  'copy': [value: string]
  'copy-error': [value: string]
}>()

const { copied, copy } = useCopied(emit)
</script>

<template>
  <Button
    type="button"
    class="t-copy-button"
    :mode="label ? 'filled' : 'ghost'"
    :size="size"
    :variant="copied ? 'success' : 'neutral'"
    :icon="copied ? 'ticon:check' : 'ticon:copy'"
    :label="label && (copied ? copiedLabel : label)"
    :disabled="disabled"
    :title="label ? undefined : copied ? copiedLabel : copyLabel"
    :aria-label="label ? undefined : copyLabel"
    @click="copy($event, getValue ?? (() => value), copiedLabel)"
  />
</template>

<style scoped>
.t-copy-button {
  white-space: nowrap;
}
</style>
