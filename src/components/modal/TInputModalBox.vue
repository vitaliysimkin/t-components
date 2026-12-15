<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ModalInputConfig } from './types'
import TInput from '../TInput.vue'
import TTextarea from '../TTextarea.vue'
import TSwitch from '../TSwitch.vue'
import TFormField from '../TFormField.vue'
import TCodeEditor from '../TCodeEditor.vue'
import TDialogBody from './TDialogBody.vue'
import { keepEnter } from './keepEnter'

const props = withDefaults(
  defineProps<{
    inputs: Array<ModalInputConfig> | ModalInputConfig
    onSubmit?: (values: Record<string, unknown>) => void
    onCancel?: () => void
    submitLabel?: string
    cancelLabel?: string
  }>(),
  {
    submitLabel: 'Submit',
    cancelLabel: 'Cancel',
  },
)

const inputsArray = computed(() =>
  Array.isArray(props.inputs) ? props.inputs : [props.inputs]
)

const isSwitch = (input: ModalInputConfig) => input.type === 'switch' || input.type === 'swtich'

const values = ref<Record<string, unknown>>({})

// Initialize values
inputsArray.value.forEach(input => {
  values.value[input.code] = input.defaultValue ?? ''
})

const handleSubmit = () => {
  props.onSubmit?.(values.value)
}

const handleCancel = () => {
  props.onCancel?.()
}

const getTextValue = (code: string): string => {
  const value = values.value[code]
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

const getInputValue = (code: string): string | number | undefined => {
  const value = values.value[code]
  return typeof value === 'string' || typeof value === 'number' ? value : undefined
}

const setTextValue = (code: string, value: string | number) => {
  values.value[code] = value
}

const getBooleanValue = (code: string): boolean => values.value[code] === true

const setBooleanValue = (code: string, value: boolean) => {
  values.value[code] = value
}
</script>

<template>
  <TDialogBody
    class="t-input-modal"
    compact
    :submit-text="submitLabel"
    :cancel-text="cancelLabel"
    @submit="handleSubmit"
    @cancel="handleCancel"
  >
    <TFormField
      v-for="input in inputsArray"
      :key="input.code"
      v-slot="{ id }"
      :label="isSwitch(input) ? undefined : input.label"
      @keydown="keepEnter"
    >
      <TTextarea
        v-if="input.type === 'textarea'"
        :id="id"
        :model-value="getTextValue(input.code)"
        :placeholder="input.placeholder"
        v-bind="input.attrs"
        @update:model-value="setTextValue(input.code, $event)"
      />
      <TSwitch
        v-else-if="isSwitch(input)"
        :id="id"
        :model-value="getBooleanValue(input.code)"
        :label="input.label"
        v-bind="input.attrs"
        @update:model-value="setBooleanValue(input.code, $event)"
      />
      <TCodeEditor
        v-else-if="input.type === 'code'"
        :model-value="getTextValue(input.code)"
        v-bind="input.attrs"
        @update:model-value="setTextValue(input.code, $event)"
      />
      <TInput
        v-else
        :id="id"
        :model-value="getInputValue(input.code)"
        :type="input.type"
        :placeholder="input.placeholder"
        v-bind="input.attrs"
        @update:model-value="setTextValue(input.code, $event)"
      />
    </TFormField>
  </TDialogBody>
</template>
