<script setup lang="ts">
import { ref, watch } from 'vue'
import PickerInput from './PickerInput.vue'
import TTimePicker from './TTimePicker.vue'
import { parseTime, snapMinute, timeText } from './date-utils'

export interface TTimeInputProps {
  modelValue: string | null
  step?: number
  editable?: boolean
  placeholder?: string
}

const props = withDefaults(defineProps<TTimeInputProps>(), {
  step: 15,
  editable: false,
  placeholder: 'HH:mm',
})
const emit = defineEmits<{ (e: 'update:modelValue', v: string | null): void }>()

const isEditing = ref(false)
const localText = ref('')
const selectedHour = ref(9)
const selectedMinute = ref(0)

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      const [h, m] = val.split(':').map(Number)
      selectedHour.value = h ?? 9
      selectedMinute.value = snapMinute(m ?? 0, props.step)
    } else {
      selectedHour.value = 9
      selectedMinute.value = 0
    }
    if (!isEditing.value) localText.value = val ?? ''
  },
  { immediate: true },
)

function setTime(h: number, m: number) {
  selectedHour.value = h
  selectedMinute.value = m
  const val = timeText(h, m)
  localText.value = val
  emit('update:modelValue', val)
}

function commitText() {
  if (!localText.value.trim()) {
    emit('update:modelValue', null)
    return
  }
  const time = parseTime(localText.value)
  if (time) setTime(time.hour, snapMinute(time.minute, props.step))
  else localText.value = props.modelValue ?? ''
}
</script>

<template>
  <PickerInput
    v-model:text="localText"
    v-model:editing="isEditing"
    icon="ticon:clock"
    :editable="editable"
    :placeholder="placeholder"
    @commit="commitText"
  >
    <div class="t-time-input__panel">
      <TTimePicker
        :hour="selectedHour"
        :minute="selectedMinute"
        :step="step"
        @update:hour="setTime($event, selectedMinute)"
        @update:minute="setTime(selectedHour, $event)"
      />
    </div>
  </PickerInput>
</template>

<style scoped>
.t-time-input__panel {
  padding: var(--t-space-1) var(--t-space-2);
}
</style>
