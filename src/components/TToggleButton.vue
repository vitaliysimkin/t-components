<script setup lang="ts">
import { computed } from 'vue'
import TButton from './TButton.vue'
import type { TElementSize } from './types'

/** One of the two states: what is shown while it lasts; `hint` says what the click does. */
export interface TToggleButtonState {
  icon?: string
  label: string
  hint?: string
}

export interface TToggleButtonProps {
  modelValue?: boolean
  /** Shown while the value is true */
  on: TToggleButtonState
  /** Shown while the value is false */
  off: TToggleButtonState
  /** The word becomes the accessible name */
  iconOnly?: boolean
  size?: TElementSize
  look?: 'quiet' | 'surface'
  /** Accent colour while on */
  accent?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<TToggleButtonProps>(), {
  size: 'default',
  look: 'quiet',
})

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const state = computed(() => (props.modelValue ? props.on : props.off))
// The same word in both states does not tell them apart, so aria-pressed does; a changing word says it itself.
const same = computed(() => props.on.label === props.off.label)
</script>

<template>
  <TButton
    type="button"
    class="t-toggle-button"
    :class="{ 'is-on': modelValue }"
    :mode="look === 'quiet' ? 'ghost' : 'plain'"
    :variant="modelValue && accent ? 'accent' : 'neutral'"
    :size="size"
    :icon="state.icon"
    :disabled="disabled"
    :title="state.hint ?? (iconOnly ? state.label : undefined)"
    :aria-label="iconOnly ? state.label : undefined"
    :aria-pressed="same ? modelValue : undefined"
    @click="emit('update:modelValue', !modelValue)"
  >
    <template
      v-if="!iconOnly || $slots.default"
      #default
    >
      <span
        v-if="!iconOnly"
        class="t-toggle-button__words"
      >
        <!-- Both words keep the width, so the neighbours do not move on a click. -->
        <span
          v-for="s in same ? [state] : [on, off]"
          :key="s.label"
          :class="{ 'is-hidden': s !== state }"
          :aria-hidden="s !== state || undefined"
        >{{ s.label }}</span>
      </span>
      <slot />
    </template>
  </TButton>
</template>

<style scoped>
.t-toggle-button {
  white-space: nowrap;
}

.t-toggle-button__words {
  display: inline-grid;
  text-align: start;
}

.t-toggle-button__words > span {
  grid-area: 1 / 1;
}

.t-toggle-button__words > .is-hidden {
  visibility: hidden;
}
</style>
