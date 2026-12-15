<script setup lang="ts">
import { computed, ref } from 'vue'
import TButton from './TButton.vue'
import TDatePicker, { type TDatePickerRangeValue, type TDatePickerValue } from './TDatePicker.vue'
import TFilterPill from './TFilterPill.vue'
import TInput from './TInput.vue'
import TMenu from './TMenu.vue'
import { dayText, pad2, parseTime, timeText } from './date-utils'

/** A ready period, or the own one: days `YYYY-MM-DD`, both included; with `time` local minutes `YYYY-MM-DDTHH:mm`, both included. */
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
  /** With `time` the date carries the time. */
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
  /** The own period has a time: two fields and a button under the calendar. */
  time?: boolean
  fromLabel?: string
  toLabel?: string
  applyLabel?: string
}

const props = withDefaults(defineProps<TPeriodPillProps>(), {
  label: 'Period',
  customLabel: 'Custom period',
  fromLabel: 'From',
  toLabel: 'To',
  applyLabel: 'Apply',
})

const emit = defineEmits<{ 'update:modelValue': [value: TPeriodValue] }>()

const iso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
const clock = (d: Date) => timeText(d.getHours(), d.getMinutes())
const DAY = ['00:00', '23:59'] as const
/** The day with the time; without `time` only the day. */
const at = (day: Date, text: string, end: 0 | 1) => {
  const t = props.time ? parseTime(text) ?? parseTime(DAY[end])! : { hour: 0, minute: 0 }
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), t.hour, t.minute)
}
const date = (text: string, end: 0 | 1) => {
  const [y, m, d] = text.slice(0, 10).split('-').map(Number)
  return at(new Date(y!, m! - 1, d), text.slice(11, 16), end)
}
const format = (d: Date) => props.formatDate?.(d) ?? (props.time ? `${dayText(d)} ${clock(d)}` : dayText(d))

const preset = computed(() => {
  const v = props.modelValue
  return 'preset' in v ? v.preset : null
})
// The range while it is being picked: the filter changes only when both days are there.
const draft = ref<TDatePickerRangeValue | null>(null)
const range = computed<TDatePickerRangeValue>(() => {
  if (draft.value) return draft.value
  const v = props.modelValue
  if ('from' in v) return { start: date(v.from, 0), end: date(v.to, 1) }
  const days = props.presets.find(x => x.value === v.preset)?.days
  if (!days) return { start: null, end: null }
  const now = new Date()
  return {
    start: new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1),
    end: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
  }
})

// ---- the time of the own period
const times = ref<string[]>([...DAY])
function reset() {
  draft.value = null
  const { start, end } = range.value
  times.value = preset.value === null ? [clock(start!), clock(end!)] : [...DAY]
}
const timed = computed(() => {
  const { start, end } = range.value
  return { start: start && at(start, times.value[0]!, 0), end: end && at(end, times.value[1]!, 1) }
})
const ready = computed(() => {
  const { start, end } = timed.value
  return !!start && !!end && start <= end && times.value.every(parseTime)
})
function tidy(i: number) {
  const t = parseTime(times.value[i]!)
  if (t) times.value[i] = timeText(t.hour, t.minute)
}
function apply(close: () => void) {
  if (!ready.value) return
  const [from, to] = [timed.value.start!, timed.value.end!].map(d => `${iso(d)}T${clock(d)}`)
  emit('update:modelValue', { from: from!, to: to! })
  close()
}

const text = computed(() => {
  if (preset.value !== null && !draft.value?.start) {
    return props.presets.find(x => x.value === preset.value)?.label ?? preset.value
  }
  const { start, end } = draft.value ? timed.value : range.value
  return `${start ? format(start) : '…'} – ${end ? format(end) : '…'}`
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
  if (!r.start || !r.end || props.time) {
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
    @update:open="reset"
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
        <div class="t-period-pill__own">
          <TDatePicker
            :model-value="range"
            mode="range"
            :weekday-names="weekdayNames"
            :month-names="monthNames"
            :prev-label="prevLabel"
            :next-label="nextLabel"
            @update:model-value="pick($event, close)"
          />
          <form
            v-if="time"
            class="t-period-pill__time"
            @submit.prevent="apply(close)"
          >
            <label
              v-for="(name, i) in [fromLabel, toLabel]"
              :key="i"
              @focusout="tidy(i)"
            >
              {{ name }}
              <TInput
                v-model="times[i]"
                size="small"
                placeholder="HH:mm"
                :error="!parseTime(times[i]!)"
              />
            </label>
            <TButton
              type="submit"
              size="small"
              variant="accent"
              :disabled="!ready"
            >
              {{ applyLabel }}
            </TButton>
          </form>
        </div>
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

.t-period-pill__own {
  display: flex;
  flex-direction: column;
}

.t-period-pill__time {
  /* As wide as the calendar. */
  width: 0;
  min-width: 100%;
  display: flex;
  align-items: flex-end;
  gap: var(--t-space-2);
  margin-top: var(--t-space-3);
}

.t-period-pill__time label {
  flex: 1 1 0;
  min-width: 0;
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-mini);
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
