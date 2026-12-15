<script setup lang="ts">
import { ref, watch } from 'vue'
import PickerInput from './PickerInput.vue'
import TButton from './TButton.vue'
import TTimePicker from './TTimePicker.vue'
import TDatePicker from './TDatePicker.vue'
import { dayText, parseDay, parseTime, snapMinute, timeText } from './date-utils'
import type { TDatePickerValue } from './TDatePicker.vue'

export interface TDateTimeInputProps {
  modelValue: string | null
  step?: number
  editable?: boolean
  placeholder?: string
  doneLabel?: string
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

const props = withDefaults(defineProps<TDateTimeInputProps>(), {
  step: 15,
  editable: false,
  placeholder: 'DD.MM.YYYY HH:mm',
  doneLabel: 'Done',
})
const emit = defineEmits<{ (e: 'update:modelValue', v: string | null): void }>()

const pickerRef = ref<InstanceType<typeof PickerInput> | null>(null)
const isEditing = ref(false)
const localText = ref('')
const pickedDate = ref<Date | null>(null)
const pickedHour = ref(0)
const pickedMinute = ref(0)

watch(
  () => props.modelValue,
  (iso) => {
    if (iso) {
      const d = new Date(iso)
      pickedDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate())
      pickedHour.value = d.getHours()
      pickedMinute.value = snapMinute(d.getMinutes(), props.step)
    } else {
      pickedDate.value = null
      pickedHour.value = 9
      pickedMinute.value = 0
    }
    if (!isEditing.value) localText.value = buildDisplay()
  },
  { immediate: true },
)

function buildDisplay(): string {
  if (!pickedDate.value) return ''
  return `${dayText(pickedDate.value)} ${timeText(pickedHour.value, pickedMinute.value)}`
}

function emitCurrent() {
  if (!pickedDate.value) return
  const d = pickedDate.value
  emit(
    'update:modelValue',
    new Date(d.getFullYear(), d.getMonth(), d.getDate(), pickedHour.value, pickedMinute.value).toISOString(),
  )
}

function onDateSelect(date: TDatePickerValue) {
  if (!(date instanceof Date)) return
  pickedDate.value = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  localText.value = buildDisplay()
  emitCurrent()
}

function onHour(h: number) {
  pickedHour.value = h
  localText.value = buildDisplay()
  emitCurrent()
}

function onMinute(m: number) {
  pickedMinute.value = m
  localText.value = buildDisplay()
  emitCurrent()
}

function confirm() {
  emitCurrent()
  pickerRef.value?.close()
}

function initDate() {
  if (!pickedDate.value) {
    const now = new Date()
    pickedDate.value = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    localText.value = buildDisplay()
  }
}

function commitText() {
  const trimmed = localText.value.trim()
  if (!trimmed) {
    pickedDate.value = null
    emit('update:modelValue', null)
    return
  }
  const [dayPart, timePart = '0:00', ...rest] = trimmed.split(/\s+/)
  const day = parseDay(dayPart!)
  const time = parseTime(timePart)
  if (day && time && !rest.length) {
    pickedDate.value = day
    pickedHour.value = time.hour
    pickedMinute.value = snapMinute(time.minute, props.step)
    emitCurrent()
  }
  localText.value = buildDisplay()
}
</script>

<template>
  <PickerInput
    ref="pickerRef"
    v-model:text="localText"
    v-model:editing="isEditing"
    icon="ticon:calendar-clock"
    :editable="editable"
    :placeholder="placeholder"
    commit-on-close
    @opening="initDate"
    @commit="commitText"
  >
    <div class="t-datetime-panel">
      <div class="t-datetime-panel__body">
        <TDatePicker
          :model-value="pickedDate"
          :is-date-disabled="isDateDisabled"
          :weekday-names="weekdayNames"
          :month-names="monthNames"
          :prev-label="prevLabel"
          :next-label="nextLabel"
          @update:model-value="onDateSelect"
        />
        <TTimePicker
          :hour="pickedHour"
          :minute="pickedMinute"
          :step="step"
          @update:hour="onHour"
          @update:minute="onMinute"
        />
      </div>
      <div class="t-datetime-panel__footer">
        <TButton
          size="small"
          @click="confirm"
        >
          {{ doneLabel }}
        </TButton>
      </div>
    </div>
  </PickerInput>
</template>

<style scoped>
.t-datetime-panel {
  padding: var(--t-space-2);
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
  max-width: calc(100vw - 16px);
}

.t-datetime-panel__body {
  display: flex;
  gap: var(--t-space-2);
  align-items: flex-start;
}

.t-datetime-panel__footer {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid var(--t-color-border);
  padding-top: var(--t-space-2);
}

/* Compact date picker cells */
.t-datetime-panel__body :deep(.t-date-picker) {
  --t-date-picker-cell-size: 28px;
  --t-date-picker-cell-gap: 1px;
}

/* Compact time columns */
.t-datetime-panel__body :deep(.t-time-col) {
  width: 2rem;
}

.t-datetime-panel__body :deep(.t-time-item) {
  height: 28px;
}
</style>
