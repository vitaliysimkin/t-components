<script setup lang="ts">
import { computed, ref } from 'vue'
import TDatePicker, { type TDatePickerRangeValue, type TDatePickerValue } from './TDatePicker.vue'
import TFilterPill from './TFilterPill.vue'
import TMenu from './TMenu.vue'
import { dayText, pad2 } from './date-utils'

/** A ready period, or the own one: days `YYYY-MM-DD`, both included. */
export type TPeriodValue = { preset: string } | { from: string; to: string }

export interface TPeriodPreset {
  value: string
  label: string
  /** How many days back, today included: the calendar shows the preset. */
  days?: number
}

export interface TPeriodPillProps {
  modelValue: TPeriodValue
  presets: TPeriodPreset[]
  /** The usual preset: with it the pill is not highlighted. */
  default: string
  formatDate?: (date: Date) => string
  label?: string
  icon?: string
  customLabel?: string
  /** Short names from Sunday; English by default. */
  weekdayNames?: string[]
  /** Short names from January; English by default. */
  monthNames?: string[]
  prevLabel?: string
  nextLabel?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<TPeriodPillProps>(), {
  formatDate: dayText,
  label: 'Period',
  customLabel: 'Custom period',
})

const emit = defineEmits<{ 'update:modelValue': [value: TPeriodValue] }>()

const iso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
const date = (text: string) => {
  const [y, m, d] = text.split('-').map(Number)
  return new Date(y!, m! - 1, d)
}

const preset = computed(() => {
  const v = props.modelValue
  return 'preset' in v ? v.preset : null
})
// The range while it is being picked: the filter changes only when both days are there.
const draft = ref<TDatePickerRangeValue | null>(null)
const range = computed<TDatePickerRangeValue>(() => {
  if (draft.value) return draft.value
  const v = props.modelValue
  if ('from' in v) return { start: date(v.from), end: date(v.to) }
  const days = props.presets.find(x => x.value === v.preset)?.days
  if (!days) return { start: null, end: null }
  const now = new Date()
  return {
    start: new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1),
    end: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
  }
})

const text = computed(() => {
  if (preset.value !== null && !draft.value?.start) {
    return props.presets.find(x => x.value === preset.value)?.label ?? preset.value
  }
  const { start, end } = range.value
  return `${start ? props.formatDate(start) : '…'} – ${end ? props.formatDate(end) : '…'}`
})

const own = computed(() => !!draft.value || preset.value === null)
// The row of the own period has an empty id.
const items = computed(() => [
  ...props.presets.map(x => ({ id: x.value, label: x.label, selected: !own.value && x.value === preset.value })),
  { id: '', label: props.customLabel, selected: own.value },
])

function choose(id: string, close: () => void) {
  if (!id) {
    if (!own.value) draft.value = { start: null, end: null }
    return
  }
  emit('update:modelValue', { preset: id })
  close()
}
function pick(value: TDatePickerValue, close: () => void) {
  const r = value as TDatePickerRangeValue
  if (!r.start || !r.end) {
    draft.value = r
    return
  }
  emit('update:modelValue', { from: iso(r.start), to: iso(r.end) })
  close()
}
</script>

<template>
  <TFilterPill
    :label="label"
    :icon="icon"
    :value="text"
    :active="preset !== props.default"
    :disabled="disabled"
    @update:open="draft = null"
  >
    <template #default="{ close }">
      <div class="t-period-pill">
        <TMenu
          class="t-period-pill__presets"
          :items="items"
          selectable
          :aria-label="label"
          @select="choose($event.id, close)"
        />
        <TDatePicker
          :model-value="range"
          mode="range"
          :weekday-names="weekdayNames"
          :month-names="monthNames"
          :prev-label="prevLabel"
          :next-label="nextLabel"
          @update:model-value="pick($event, close)"
        />
      </div>
    </template>
  </TFilterPill>
</template>

<style scoped>
.t-period-pill {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-3);
  padding: var(--t-space-3);
}

.t-period-pill__presets {
  min-width: 120px;
  padding: 0 var(--t-space-2) 0 0;
  border-right: 1px solid var(--t-color-border);
  white-space: nowrap;
}

/* A phone: the presets in rows above the calendar. */
@media (max-width: 600px) {
  .t-period-pill {
    flex-direction: column;
    align-items: center;
  }

  .t-period-pill__presets {
    flex-flow: row wrap;
    align-self: stretch;
    /* As wide as the calendar, the rows wrap inside. */
    width: 0;
    min-width: 100%;
    box-sizing: border-box;
    padding: 0 0 var(--t-space-2);
    border-right: 0;
    border-bottom: 1px solid var(--t-color-border);
  }
}
</style>
