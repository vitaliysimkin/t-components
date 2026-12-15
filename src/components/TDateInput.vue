<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PickerInput from './PickerInput.vue'
import TDatePicker from './TDatePicker.vue'
import { dayText, pad2, parseDay } from './date-utils'
import type { TDatePickerValue } from './TDatePicker.vue'

export interface TDateInputProps {
  modelValue: string | null
  editable?: boolean
  placeholder?: string
  /** How the date is shown; `DD.MM.YYYY` by default. Typing (`editable`) is always `DD.MM.YYYY`. */
  format?: (date: Date) => string
  /** Forwarded to TDatePicker: days for which this returns `true` are not selectable. */
  isDateDisabled?: (date: Date) => boolean
  /** Forwarded to TDatePicker, from Sunday. */
  weekdayNames?: string[]
  /** Forwarded to TDatePicker. */
  monthNames?: string[]
  /** Forwarded to TDatePicker. */
  prevLabel?: string
  /** Forwarded to TDatePicker. */
  nextLabel?: string
}

const props = withDefaults(defineProps<TDateInputProps>(), {
  editable: false,
  placeholder: 'DD.MM.YYYY',
})
const emit = defineEmits<{ (e: 'update:modelValue', v: string | null): void }>()

const pickerRef = ref<InstanceType<typeof PickerInput> | null>(null)
const isEditing = ref(false)
const localText = ref('')

const internalDate = computed<Date | null>(() => {
  if (!props.modelValue) return null
  const [y, m, d] = props.modelValue.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
})

function show(date: Date | null) {
  if (!date) localText.value = ''
  else localText.value = props.format && !isEditing.value ? props.format(date) : dayText(date)
}

watch(
  [internalDate, () => props.format],
  () => {
    if (!isEditing.value) show(internalDate.value)
  },
  { immediate: true },
)

// The shown format may not be typeable: typing starts from the mask.
function onOpening() {
  if (isEditing.value && props.format) show(internalDate.value)
}

function setDate(date: Date) {
  show(date)
  emit('update:modelValue', `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`)
}

function commitText() {
  if (!localText.value.trim()) {
    emit('update:modelValue', null)
    return
  }
  const parsed = parseDay(localText.value)
  if (parsed) setDate(parsed)
  else show(internalDate.value)
}

function onDateSelect(date: TDatePickerValue) {
  if (!(date instanceof Date)) return
  setDate(date)
  pickerRef.value?.close()
}
</script>

<template>
  <PickerInput
    ref="pickerRef"
    v-model:text="localText"
    v-model:editing="isEditing"
    icon="ticon:calendar"
    :editable="editable"
    :placeholder="placeholder"
    @opening="onOpening"
    @commit="commitText"
  >
    <div class="t-date-input__panel">
      <TDatePicker
        :model-value="internalDate"
        :is-date-disabled="isDateDisabled"
        :weekday-names="weekdayNames"
        :month-names="monthNames"
        :prev-label="prevLabel"
        :next-label="nextLabel"
        @update:model-value="onDateSelect"
      />
    </div>
  </PickerInput>
</template>

<style scoped>
.t-date-input__panel {
  padding: var(--t-space-2);
}
</style>
