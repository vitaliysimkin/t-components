<script setup lang="ts">
/**
 * TScheduleSentence — a schedule read and edited as one sentence:
 * "On weekdays at 10:00 · Kyiv (Europe/Kyiv), UTC+02:00".
 *
 * Each editable part of the sentence is a token (a button); a token opens a small popover with the editor of that
 * part only. "+" at the end adds a part (another time, other days, start, end, skipped dates). v-model is a
 * TScheduleValue (or null = no schedule, with `optional`). The crons, the next runs and the plain text come from
 * the functions of schedule.ts / sentence.ts, so the component holds no schedule logic of its own.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type ComponentPublicInstance } from 'vue'
import TDropdown from './TDropdown.vue'
import TButton from './TButton.vue'
import TButtonGroup from './TButtonGroup.vue'
import TInput from './TInput.vue'
import TRadioGroup from './TRadioGroup.vue'
import TTimePicker from './TTimePicker.vue'
import TDatePicker from './TDatePicker.vue'
import TTag from './TTag.vue'
import TTooltip from './TTooltip.vue'
import TIcon from './TIcon.vue'
import { SCHEDULE_MESSAGES, ZONE_NAMES, type TScheduleLocale, type TScheduleMessages } from './schedule/messages'
import {
  ALL_DAYS,
  WEEKDAYS,
  WEEK_ORDER,
  browserTimeZone,
  browserTimeZones,
  cronsToRules,
  defaultValue,
  formatOffset,
  formatTime,
  isAllDay,
  isAllDays,
  isValidCron,
  isWeekdays,
  localParts,
  nextRuns as computeNextRuns,
  normalize,
  parseTime,
  ruleToCrons,
  sortDays,
  sortTimes,
  zoneOffset,
  type TScheduleMonthDay,
  type TScheduleRule,
  type TScheduleValue,
  type TWeekday,
} from './schedule/schedule'
import {
  describeSchedule,
  formatDay,
  sentenceSegments,
  zoneLabel,
  type TSchedulePart,
  type TScheduleSegment,
} from './schedule/sentence'

export interface TScheduleSentenceProps {
  /** The schedule; `null` = no schedule (only with `optional`). */
  modelValue: TScheduleValue | null
  /** Texts and grammar of the sentence. Default `en`. */
  locale?: TScheduleLocale
  /** Overrides of the texts of `locale`. */
  messages?: Partial<TScheduleMessages>
  /** Plain sentence, no tokens (for example a schedule from an external calendar). */
  readonly?: boolean
  disabled?: boolean
  /** `null` is allowed: "No schedule" with "Add schedule", and a remove button on a schedule. */
  optional?: boolean
  /** The zone of a new schedule. Default: the browser zone. */
  defaultTimeZone?: string
  /** The zones to offer (IANA ids). Default: every zone the browser knows. */
  timeZones?: string[]
  /** The city name of a zone in the current locale (the app's own translations); falls back to built-in names, then the id. */
  zoneName?: (id: string) => string | undefined
  /** The name of the external source of a read-only schedule, shown after the sentence. */
  source?: string
  /**
   * The next runs at the right edge, their tooltip lists the next 5: `text` = a muted hint with the next run
   * (`Next: Mon 8 Dec, 15:00`), `icon` = a plain icon, `auto` (default) = the text when the control is wide enough
   * (36rem, ResizeObserver), else the icon; `none` = hidden. Never shown while `disabled` or with no schedule.
   */
  nextRuns?: TScheduleNextRuns
  /** Error state; a string is also shown under the sentence. */
  error?: string | boolean
  /** `plain` (default): no frame, the sentence inline in text; `input`: framed like `TInput` (border, radius, height, focus ring). */
  variant?: TScheduleSentenceVariant
}

export type TScheduleSentenceVariant = 'input' | 'plain'
export type TScheduleNextRuns = 'auto' | 'text' | 'icon' | 'none'

const props = withDefaults(defineProps<TScheduleSentenceProps>(), {
  locale: 'en',
  readonly: false,
  disabled: false,
  optional: false,
  error: false,
  variant: 'plain',
  nextRuns: 'auto',
})

const emit = defineEmits<{ 'update:modelValue': [value: TScheduleValue | null] }>()

const uid = useId()
const msg = computed<TScheduleMessages>(() => ({ ...SCHEDULE_MESSAGES[props.locale], ...props.messages }))
const zoneNameOf = (id: string) => props.zoneName?.(id) ?? ZONE_NAMES[props.locale][id]
const editable = computed(() => !props.readonly)
const value = computed(() => props.modelValue)

const segments = computed<TScheduleSegment[]>(() =>
  sentenceSegments(value.value, msg.value, { zoneName: zoneNameOf, source: props.source, zone: 'short' }),
)
/**
 * The sentence as clauses of parts, split at the `break` spaces. A clause and a part are inline blocks: the sentence
 * wraps between clauses first, inside a clause only between its parts, and inside a part only when it alone is wider
 * than the line.
 */
const clauses = computed(() => {
  const out: TScheduleSegment[][][] = [[[]]]
  for (const seg of segments.value) {
    if (seg.kind === 'text' && seg.break === 'clause') out.push([[]])
    else if (seg.kind === 'text' && seg.break === 'part') out[out.length - 1]!.push([])
    else out[out.length - 1]![out[out.length - 1]!.length - 1]!.push(seg)
  }
  return out
})

/** The full sentence (the zone with its IANA id and offset) for screen readers. */
const summary = computed(() => describeSchedule(value.value, msg.value, { zoneName: zoneNameOf, source: props.source }))
const errorText = computed(() => (typeof props.error === 'string' ? props.error : ''))

/** The sentence read out (polite live region) after each change; empty at first, so nothing is read on mount. */
const announced = ref('')
watch(summary, (text) => {
  announced.value = text
})

// ---- emit helpers ----------------------------------------------------------------------------------------------------

/** The last schedule, given back by "Add schedule". */
let kept: TScheduleValue | null = props.modelValue
watch(
  () => props.modelValue,
  (v) => {
    if (v) kept = v
  },
)

function emitValue(next: TScheduleValue | null) {
  if (next) kept = next
  emit('update:modelValue', next)
}

function patch(p: Partial<TScheduleValue>) {
  if (!value.value) return
  const next: TScheduleValue = { ...value.value, ...p }
  for (const k of ['start', 'end', 'skip'] as const) if (next[k] === null || (k === 'skip' && !next.skip?.length)) delete next[k]
  emitValue(next)
}

function setRule(i: number, rule: TScheduleRule | TScheduleRule[]) {
  if (!value.value) return
  const rules = [...value.value.rules]
  rules.splice(i, 1, ...(Array.isArray(rule) ? rule : [rule]))
  patch({ rules })
}

function removeRule(i: number) {
  if (!value.value || value.value.rules.length < 2) return
  patch({ rules: value.value.rules.filter((_, j) => j !== i) })
  close()
}

const rule = (i: number | undefined) => (i === undefined ? undefined : value.value?.rules[i])

function todayIso(): string {
  const tz = value.value?.timeZone ?? browserTimeZone()
  const p = localParts(Date.now(), tz)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

const dateToIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const isoToDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}

// ---- popovers ----------------------------------------------------------------------------------------------------------

const open = ref<string | null>(null)
const dropdowns = new Map<string, { open: () => void; close: () => void }>()
const setDropdown = (key: string) => (el: Element | ComponentPublicInstance | null) => {
  if (el) dropdowns.set(key, el as unknown as { open: () => void; close: () => void })
  else dropdowns.delete(key)
}
const popId = (key: string) => `${uid}-pop-${key.replace(/:/g, '-')}`
const tokenEl = (key: string) => document.querySelector<HTMLElement>(`[data-sched="${uid}"] [data-key="${key}"]`)

const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

function onOpenChange(key: string, isOpen: boolean) {
  if (isOpen) {
    open.value = key
    startDraft(key)
    void nextTick(() =>
      requestAnimationFrame(() => {
        const pop = document.getElementById(popId(key))
        // TInput puts the attribute on its root too: focus the control inside it.
        const marked = pop?.querySelector<HTMLElement>('[data-autofocus]')
        const first = marked && !marked.matches(FOCUSABLE) ? marked.querySelector<HTMLElement>(FOCUSABLE) : marked
        ;(first ?? pop?.querySelector<HTMLElement>(FOCUSABLE))?.focus()
        repeatMoved.value = false
      }),
    )
    return
  }
  if (open.value !== key) return
  open.value = null
  finishDraft(key)
  void nextTick(() => {
    const active = document.activeElement
    if (active && active !== document.body && !active.closest('.t-sched__pop')) return
    ;(tokenEl(key) ?? tokenEl(key.replace(/^(\w+):(\d+).*$/, 'repeat:$2')) ?? root.value)?.focus()
  })
}

function close() {
  if (open.value) dropdowns.get(open.value)?.close()
}

/** Open a token's popover after the next render (a part that was just added). */
function openLater(key: string) {
  void nextTick(() => {
    dropdowns.get(key)?.open()
  })
}

/** Tab stays inside the popover (it is a dialog). */
function onPopKeydown(e: KeyboardEvent) {
  if (e.key !== 'Tab') return
  const pop = e.currentTarget as HTMLElement
  const items = [...pop.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
  if (!items.length) return
  const first = items[0]!
  const last = items[items.length - 1]!
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

// ---- drafts (text inputs commit on Enter / blur / close) ---------------------------------------------------------------

const timeDraft = ref('')
const timeError = ref('')
const fromDraft = ref('')
const toDraft = ref('')
const cronDraft = ref('')
const cronError = ref('')
const zoneQuery = ref('')
const zoneActive = ref(0)

function startDraft(key: string) {
  const [part, i, j] = key.split(':')
  const r = rule(i === undefined ? undefined : Number(i))
  timeError.value = ''
  cronError.value = ''
  if (part === 'time' && r && 'times' in r) timeDraft.value = r.times[Number(j)] ?? ''
  if (part === 'window' && r?.repeat === 'interval') {
    fromDraft.value = r.from
    toDraft.value = r.to
  }
  if (part === 'cron' && r?.repeat === 'cron') cronDraft.value = r.cron
  if (part === 'timeZone') {
    zoneQuery.value = ''
    zoneActive.value = Math.max(0, zoneOptions.value.findIndex((o) => o.value === value.value?.timeZone))
  }
}

function finishDraft(key: string) {
  const [part, i] = key.split(':')
  const r = rule(i === undefined ? undefined : Number(i))
  if (part === 'time' && r && 'times' in r) {
    commitTimeText()
    // Sort and dedupe only when the popover closes, so the open token keeps its place while it is edited.
    const sorted = sortTimes(r.times)
    const cur = rule(Number(i))
    if (cur && 'times' in cur && sorted.join() !== cur.times.join()) setRule(Number(i), { ...cur, times: sorted })
  }
  if (part === 'window') commitWindow()
  if (part === 'cron') commitCron()
}

const calendarTexts = computed(() => ({
  weekdayNames: msg.value.dayShort,
  monthNames: msg.value.monthNames,
  prevLabel: msg.value.previous,
  nextLabel: msg.value.next,
}))

// ---- repeat -----------------------------------------------------------------------------------------------------------

type RepeatOption = keyof TScheduleMessages['repeatOption']
const REPEAT_OPTIONS: RepeatOption[] = ['daily', 'weekdays', 'weekly', 'everyNWeeks', 'monthly', 'everyNHours', 'everyNMinutes', 'cron']
const repeatOptions = computed(() => REPEAT_OPTIONS.map((value) => ({ value, label: msg.value.repeatOption[value] })))

function repeatOf(r: TScheduleRule): RepeatOption {
  switch (r.repeat) {
    case 'week':
      if (r.every > 1) return 'everyNWeeks'
      return isAllDays(r.days) ? 'daily' : isWeekdays(r.days) ? 'weekdays' : 'weekly'
    case 'month':
      return 'monthly'
    case 'interval':
      return r.unit === 'hour' ? 'everyNHours' : 'everyNMinutes'
    case 'cron':
      return 'cron'
  }
}

/** The options are in the popover of the days for a weekly rule, else of the repeat: follow them with the focus. */
const repeatMoved = ref(false)
function chooseRepeat(i: number, opt: RepeatOption) {
  const place = () => (rule(i) && repeatOf(rule(i)!) === 'weekly' ? `days:${i}` : `repeat:${i}`)
  const before = place()
  setRepeat(i, opt)
  void nextTick(() => {
    if (place() === before) return
    close()
    repeatMoved.value = true
    openLater(place())
  })
}

function setRepeat(i: number, opt: RepeatOption) {
  const r = rule(i)
  if (!r || repeatOf(r) === opt) return
  const times = 'times' in r && r.times.length ? r.times : r.repeat === 'interval' && r.from !== '00:00' ? [r.from] : ['10:00']
  const days: TWeekday[] = 'days' in r && !isAllDays(r.days) && !isWeekdays(r.days) ? r.days : [1]
  const ruleDays: TWeekday[] = 'days' in r ? r.days : [...ALL_DAYS]
  switch (opt) {
    case 'daily':
      return setRule(i, { repeat: 'week', every: 1, days: [...ALL_DAYS], times })
    case 'weekdays':
      return setRule(i, { repeat: 'week', every: 1, days: [...WEEKDAYS], times })
    case 'weekly':
      return setRule(i, { repeat: 'week', every: 1, days, times })
    case 'everyNWeeks':
      // Every N weeks counts weeks from the start date, so a schedule gets one.
      if (!value.value?.start) patch({ start: todayIso(), rules: replaced(i, { repeat: 'week', every: 2, days, times }) })
      else setRule(i, { repeat: 'week', every: 2, days, times })
      return
    case 'monthly':
      return setRule(i, { repeat: 'month', on: { date: 1 }, times })
    case 'everyNHours':
      return setRule(i, { repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: ruleDays })
    case 'everyNMinutes':
      return setRule(i, { repeat: 'interval', unit: 'minute', every: 30, from: '00:00', to: '23:59', days: ruleDays })
    case 'cron': {
      const crons = ruleToCrons(r)
      return setRule(i, crons.length ? crons.map((cron) => ({ repeat: 'cron', cron })) : { repeat: 'cron', cron: '0 10 * * *' })
    }
  }
}

function replaced(i: number, r: TScheduleRule): TScheduleRule[] {
  const rules = [...(value.value?.rules ?? [])]
  rules[i] = r
  return rules
}

function setEvery(i: number, raw: string | number) {
  const r = rule(i)
  const n = Math.round(Number(raw))
  if (!r || !Number.isFinite(n) || raw === '') return
  if (r.repeat === 'week') setRule(i, { ...r, every: Math.min(52, Math.max(2, n)) })
  if (r.repeat === 'interval') setRule(i, { ...r, every: Math.min(r.unit === 'hour' ? 23 : 59, Math.max(1, n)) })
}

// ---- days / month day -------------------------------------------------------------------------------------------------

const dayOptions = computed(() => WEEK_ORDER.map((d) => ({ value: d, label: msg.value.dayShort[d]! })))
const dayLongOptions = computed(() => WEEK_ORDER.map((d) => ({ value: d, label: msg.value.dayShort[d]!, title: msg.value.dayLong[d] })))

/** A weekly rule: every week on some days at its own times (one clause of "On Mondays at 15:00 and Wed–Fri at 11:00"). */
const isWeekly = (r: TScheduleRule | undefined): r is Extract<TScheduleRule, { repeat: 'week' }> =>
  r?.repeat === 'week' && r.every <= 1

function setDays(i: number, days: unknown) {
  const r = rule(i)
  if (!r || !('days' in r) || !Array.isArray(days) || !days.length || !value.value) return
  const next = sortDays(days as number[])
  if (!isWeekly(r)) return setRule(i, { ...r, days: next } as TScheduleRule)
  // A day picked here moves out of the other weekly clauses (a day has one set of times); a clause left with no day
  // goes away. The popover of this clause stays open: its key moves with it.
  const added = next.filter((d) => !r.days.includes(d))
  let at = i
  const rules: TScheduleRule[] = []
  value.value.rules.forEach((o, k) => {
    if (k === i) return rules.push({ ...r, days: next })
    if (!added.length || !isWeekly(o)) return rules.push(o)
    const left = o.days.filter((d) => !added.includes(d))
    if (left.length) rules.push(left.length === o.days.length ? o : { ...o, days: left })
    else if (k < i) at--
  })
  patch({ rules })
  if (at !== i) {
    // The clause moved up: reopen its popover under the new key.
    close()
    openLater(`days:${at}`)
  }
}

type MonthMode = 'date' | 'last' | 'nth'
const monthMode = (on: TScheduleMonthDay): MonthMode => ('nth' in on ? 'nth' : on.date === 'last' ? 'last' : 'date')
const monthModeOptions = computed(() => [
  { value: 'date', label: msg.value.monthOnDate },
  { value: 'last', label: msg.value.monthLastDay },
  { value: 'nth', label: msg.value.monthOnWeekday },
])
const nthOptions = computed(() =>
  ([1, 2, 3, 4, -1] as const).map((n) => ({ value: n, label: msg.value.nth[n] })),
)

function setMonth(i: number, on: TScheduleMonthDay) {
  const r = rule(i)
  if (r?.repeat === 'month') setRule(i, { ...r, on })
}
function setMonthMode(i: number, m: unknown) {
  const r = rule(i)
  if (r?.repeat !== 'month' || m === monthMode(r.on)) return
  if (m === 'date') setMonth(i, { date: 1 })
  if (m === 'last') setMonth(i, { date: 'last' })
  if (m === 'nth') setMonth(i, { nth: 1, weekday: 1 })
}
function setMonthDate(i: number, raw: string | number) {
  const n = Math.round(Number(raw))
  if (raw !== '' && Number.isFinite(n)) setMonth(i, { date: Math.min(31, Math.max(1, n)) })
}

// ---- times ------------------------------------------------------------------------------------------------------------

function setTime(i: number, j: number, t: string) {
  const r = rule(i)
  if (!r || !('times' in r)) return
  const times = [...r.times]
  times[j] = t
  setRule(i, { ...r, times })
}

function commitTimeText() {
  const key = open.value ?? ''
  const [part, i, j] = key.split(':')
  if (part !== 'time') return
  const m = parseTime(timeDraft.value)
  if (m === null) {
    timeError.value = msg.value.timeInvalid
    return
  }
  timeError.value = ''
  timeDraft.value = formatTime(m)
  setTime(Number(i), Number(j), formatTime(m))
}

function pickTime(i: number, j: number, h: number | null, m: number | null) {
  const r = rule(i)
  if (!r || !('times' in r)) return
  const cur = parseTime(r.times[j] ?? '') ?? 600
  const t = formatTime((h ?? Math.floor(cur / 60)) * 60 + (m ?? cur % 60))
  timeDraft.value = t
  timeError.value = ''
  setTime(i, j, t)
}

function removeTime(i: number, j: number) {
  const r = rule(i)
  if (!r || !('times' in r) || r.times.length < 2) return
  close()
  setRule(i, { ...r, times: r.times.filter((_, k) => k !== j) })
}

// ---- window -----------------------------------------------------------------------------------------------------------

function commitWindow() {
  const [part, i] = (open.value ?? '').split(':')
  if (part !== 'window') return
  const r = rule(Number(i))
  if (r?.repeat !== 'interval') return
  const from = parseTime(fromDraft.value)
  const to = parseTime(toDraft.value)
  if (from === null || to === null || to < from) {
    timeError.value = msg.value.timeInvalid
    return
  }
  timeError.value = ''
  setRule(Number(i), { ...r, from: formatTime(from), to: formatTime(to) })
}

function setAllDay(i: number) {
  const r = rule(i)
  if (r?.repeat !== 'interval') return
  close()
  setRule(i, { ...r, from: '00:00', to: '23:59' })
}

// ---- cron -------------------------------------------------------------------------------------------------------------

function commitCron() {
  const [part, i] = (open.value ?? '').split(':')
  if (part !== 'cron') return
  const cron = cronDraft.value.trim().replace(/\s+/g, ' ')
  if (!isValidCron(cron)) {
    cronError.value = msg.value.cronInvalid
    return
  }
  cronError.value = ''
  const r = rule(Number(i))
  if (r?.repeat === 'cron' && r.cron === cron) return
  // A cron that has a sentence form becomes that sentence.
  setRule(Number(i), cronsToRules([cron]))
}

// ---- dates ------------------------------------------------------------------------------------------------------------

function setStart(d: unknown) {
  if (d instanceof Date) patch({ start: dateToIso(d) })
}

const endModeOptions = computed(() => [
  { value: 'until', label: msg.value.endOnDate },
  { value: 'count', label: msg.value.endAfter },
])
function setEndMode(m: unknown) {
  const end = value.value?.end
  if (!end || m === ('until' in end ? 'until' : 'count')) return
  if (m === 'until') patch({ end: { until: addDays(todayIso(), 30) } })
  // A count is counted from the start date, so a schedule gets one.
  if (m === 'count') patch({ end: { count: 10 }, start: value.value?.start ?? todayIso() })
}
function setEndDate(d: unknown) {
  if (d instanceof Date) patch({ end: { until: dateToIso(d) } })
}
function setEndCount(raw: string | number) {
  const n = Math.round(Number(raw))
  if (raw !== '' && Number.isFinite(n)) patch({ end: { count: Math.min(9999, Math.max(1, n)) } })
}

function addDays(iso: string, n: number): string {
  const d = isoToDate(iso)
  d.setDate(d.getDate() + n)
  return dateToIso(d)
}

function toggleSkip(d: unknown) {
  if (!(d instanceof Date) || !value.value) return
  const iso = dateToIso(d)
  const skip = new Set(value.value.skip ?? [])
  if (skip.has(iso)) skip.delete(iso)
  else skip.add(iso)
  patch({ skip: [...skip].sort() })
  if (!skip.size) close()
}

const skipDates = computed(() => (value.value?.skip ?? []).map((iso) => ({ iso, label: formatDay(iso, msg.value.intl) })))

// ---- time zone --------------------------------------------------------------------------------------------------------

const zoneOptions = computed(() => {
  const ids = props.timeZones?.length ? props.timeZones : browserTimeZones()
  const now = Date.now()
  const list = ids.map((id) => {
    let offset = 0
    try {
      offset = zoneOffset(id, now)
    } catch {
      offset = 0
    }
    return { value: id, label: zoneLabel(id, zoneNameOf), offset }
  })
  const current = value.value?.timeZone
  if (current && !ids.includes(current)) list.unshift({ value: current, label: zoneLabel(current, zoneNameOf), offset: 0 })
  return list.sort((a, b) => (a.value === 'UTC' ? -1 : b.value === 'UTC' ? 1 : a.offset - b.offset || a.label.localeCompare(b.label)))
})
const zoneFiltered = computed(() => {
  const q = zoneQuery.value.trim().toLocaleLowerCase()
  const list = q
    ? zoneOptions.value.filter(
        (o) => o.label.toLocaleLowerCase().includes(q) || o.value.toLocaleLowerCase().includes(q) || formatOffset(o.offset).toLowerCase().includes(q),
      )
    : zoneOptions.value
  return list.slice(0, 200)
})
const zoneOptionId = (n: number) => `${uid}-zone-${n}`

function onZoneQuery(q: string | number) {
  zoneQuery.value = String(q)
  zoneActive.value = 0
}

function onZoneKeydown(e: KeyboardEvent) {
  const n = zoneFiltered.value.length
  if (!n) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    zoneActive.value = (zoneActive.value + (e.key === 'ArrowDown' ? 1 : n - 1)) % n
    void nextTick(() => document.getElementById(zoneOptionId(zoneActive.value))?.scrollIntoView({ block: 'nearest' }))
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const o = zoneFiltered.value[zoneActive.value]
    if (o) setZone(o.value)
  }
}

function setZone(id: string) {
  patch({ timeZone: id })
  close()
}

// ---- add menu ---------------------------------------------------------------------------------------------------------

type AddItem = 'time' | 'rule' | 'window' | 'days' | 'start' | 'end' | 'skip'

const addItems = computed<{ id: AddItem; label: string }[]>(() => {
  const v = value.value
  if (!v) return []
  const m = msg.value
  const items: { id: AddItem; label: string }[] = []
  const lastTimed = [...v.rules].reverse().find((r) => 'times' in r)
  if (lastTimed) items.push({ id: 'time', label: m.addTime })
  items.push({ id: 'rule', label: m.addRule })
  if (v.rules.some((r) => r.repeat === 'interval' && isAllDay(r))) items.push({ id: 'window', label: m.addWindow })
  if (v.rules.some((r) => r.repeat === 'interval' && isAllDays(r.days))) items.push({ id: 'days', label: m.addDays })
  if (!v.start) items.push({ id: 'start', label: m.addStart })
  if (!v.end) items.push({ id: 'end', label: m.addEnd })
  if (!v.skip?.length) items.push({ id: 'skip', label: m.addSkip })
  return items
})

function add(item: AddItem) {
  const v = value.value
  if (!v) return
  close()
  const rules = v.rules
  switch (item) {
    case 'time': {
      const i = rules.map((r) => 'times' in r).lastIndexOf(true)
      const r = rules[i] as Extract<TScheduleRule, { times: string[] }>
      const last = parseTime(r.times[r.times.length - 1] ?? '') ?? 540
      let t = (last + 60) % 1440
      while (r.times.includes(formatTime(t))) t = (t + 60) % 1440
      setRule(i, { ...r, times: [...r.times, formatTime(t)] })
      return openLater(`time:${i}:${r.times.length}`)
    }
    case 'rule': {
      const used = new Set(rules.flatMap((r) => ('days' in r ? r.days : [])))
      const free = WEEK_ORDER.find((d) => !used.has(d)) ?? 5
      patch({ rules: [...rules, { repeat: 'week', every: 1, days: [free], times: ['15:00'] }] })
      return openLater(`days:${rules.length}`)
    }
    case 'window': {
      const i = rules.findIndex((r) => r.repeat === 'interval' && isAllDay(r))
      setRule(i, { ...(rules[i] as Extract<TScheduleRule, { repeat: 'interval' }>), from: '09:00', to: '18:00' })
      return openLater(`window:${i}`)
    }
    case 'days': {
      const i = rules.findIndex((r) => r.repeat === 'interval' && isAllDays(r.days))
      setRule(i, { ...(rules[i] as Extract<TScheduleRule, { repeat: 'interval' }>), days: [...WEEKDAYS] })
      return openLater(`days:${i}`)
    }
    case 'start':
      patch({ start: todayIso() })
      return openLater('start')
    case 'end':
      patch({ end: { until: addDays(todayIso(), 90) } })
      return openLater('end')
    case 'skip': {
      // Start with the next run's date: "skip the next one" is the usual case.
      const next = computeNextRuns(v, 1)[0]
      const p = next ? localParts(next.getTime(), v.timeZone) : null
      const iso = p ? `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}` : todayIso()
      patch({ skip: [iso] })
      return openLater('skip')
    }
  }
}

// ---- optional ---------------------------------------------------------------------------------------------------------

const root = ref<HTMLElement | null>(null)

// nextRuns="auto": the text when the control is at least 36rem wide, else the icon. Measured with a ResizeObserver
// (a CSS container would make the control's own width 0 in shrink-to-fit parents); set before the first paint and
// changed only by a resize, so hover and edits never switch it.
const WIDE_REM = 36
const wide = ref(false)
let resizeObserver: ResizeObserver | null = null
function measure() {
  const el = root.value
  if (!el) return
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  wide.value = el.getBoundingClientRect().width >= WIDE_REM * rem
}
onMounted(() => {
  measure()
  if (typeof ResizeObserver === 'undefined' || !root.value) return
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
const nextShown = computed(() => (props.nextRuns === 'auto' ? (wide.value ? 'text' : 'icon') : props.nextRuns))

function addSchedule() {
  emitValue(kept ? normalize(kept) : defaultValue(props.defaultTimeZone ?? browserTimeZone()))
  void nextTick(() => root.value?.querySelector<HTMLElement>('.t-sched__token')?.focus())
}

function removeSchedule() {
  close()
  emit('update:modelValue', null)
  void nextTick(() => root.value?.querySelector<HTMLElement>('.t-sched__add-schedule')?.focus())
}

// ---- next runs -------------------------------------------------------------------------------------------------------

const NEXT_RUNS = 5
/** The next runs (start, end, skipped dates, every N weeks and DST included), as short dates in the schedule's zone:
 * `Mon 8 Dec, 15:00`. */
const runs = computed(() => {
  const v = value.value
  if (!v || props.nextRuns === 'none' || props.disabled) return []
  let format: Intl.DateTimeFormat
  try {
    format = new Intl.DateTimeFormat(msg.value.intl, {
      timeZone: v.timeZone,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    // `Mon, 8 Dec, 15:00` -> `Mon 8 Dec, 15:00`
    const f = format
    format = { format: (d: Date) => f.format(d).replace(/^([^\d\s,]+),\s/, '$1 ') } as Intl.DateTimeFormat
  } catch {
    return []
  }
  return computeNextRuns(v, NEXT_RUNS).map((d) => ({ iso: d.toISOString(), label: format.format(d) }))
})

const tokenLabel = (seg: Extract<TScheduleSegment, { kind: 'token' }>) =>
  `${msg.value.part[seg.part as TSchedulePart]}: ${seg.title ?? seg.text}`
</script>

<template>
  <div
    ref="root"
    class="t-sched"
    :class="[
      `t-sched--${variant}`,
      {
        'is-readonly': readonly,
        'is-disabled': disabled,
        'is-error': error !== false && error !== '',
        'is-active': open !== null,
      },
    ]"
    role="group"
    :aria-label="msg.label"
    :aria-describedby="runs.length ? `${uid}-summary ${uid}-next` : `${uid}-summary`"
    :aria-disabled="disabled || undefined"
    :data-sched="uid"
    tabindex="-1"
  >
    <span
      :id="`${uid}-summary`"
      class="t-sched__sr"
    >{{ summary }}</span>
    <span
      class="t-sched__sr"
      role="status"
      aria-live="polite"
    >{{ announced }}</span>
    <span
      v-if="runs.length"
      :id="`${uid}-next`"
      class="t-sched__sr"
    >{{ msg.nextRuns }}: {{ runs.map((r) => r.label).join('; ') }}</span>
    <div class="t-sched__field">
      <div class="t-sched__sentence">
        <template
          v-for="(clause, c) in clauses"
          :key="`c${c}`"
        >
          <template v-if="c > 0">
            {{ ' ' }}
          </template>
          <span class="t-sched__clause">
            <template
              v-for="(part, pi) in clause"
              :key="`p${pi}`"
            >
              <template v-if="pi > 0">{{ ' ' }}</template>
              <span class="t-sched__part">
                <template
                  v-for="(seg, n) in part"
                  :key="seg.kind === 'token' ? seg.key : `t${n}`"
                >
                  <span
                    v-if="seg.kind === 'text'"
                    class="t-sched__text"
                  >{{ seg.text }}</span>
                  <span
                    v-else-if="!editable"
                    class="t-sched__value"
                    :data-part="seg.part"
                    :title="seg.title"
                  >{{ seg.text }}</span>
                  <TDropdown
                    v-else
                    :ref="setDropdown(seg.key)"
                    class="t-sched__dd"
                    :close-on-panel-click="false"
                    :disabled="disabled"
                    card
                    @update:is-open="onOpenChange(seg.key, $event)"
                  >
                    <template #trigger="{ triggerProps }">
                      <button
                        type="button"
                        class="t-sched__token"
                        :data-part="seg.part"
                        :data-key="seg.key"
                        :disabled="disabled"
                        :aria-label="tokenLabel(seg)"
                        :title="seg.title"
                        aria-haspopup="dialog"
                        :aria-expanded="open === seg.key"
                        :aria-controls="open === seg.key ? popId(seg.key) : undefined"
                        v-bind="triggerProps"
                      >
                        {{ seg.text }}
                      </button>
                    </template>

                    <div
                      :id="popId(seg.key)"
                      class="t-sched__pop"
                      role="dialog"
                      :aria-label="msg.part[seg.part]"
                      @keydown="onPopKeydown"
                    >
                      <!-- repeat -->
                      <template v-if="seg.part === 'repeat' && rule(seg.rule)">
                        <TRadioGroup
                          class="t-sched__repeat"
                          data-autofocus
                          :aria-label="msg.part.repeat"
                          :options="repeatOptions"
                          :model-value="repeatOf(rule(seg.rule)!)"
                          @update:model-value="chooseRepeat(seg.rule!, $event)"
                        />
                        <label
                          v-if="['everyNWeeks', 'everyNHours', 'everyNMinutes'].includes(repeatOf(rule(seg.rule)!))"
                          class="t-sched__row"
                        >
                          <span>{{ msg.every }}</span>
                          <TInput
                            class="t-sched__num"
                            type="number"
                            size="small"
                            :min="rule(seg.rule)!.repeat === 'week' ? 2 : 1"
                            :max="rule(seg.rule)!.repeat === 'week' ? 52 : (rule(seg.rule) as { unit?: string }).unit === 'hour' ? 23 : 59"
                            :model-value="(rule(seg.rule) as { every: number }).every"
                            @update:model-value="setEvery(seg.rule!, $event)"
                          />
                          <span>{{
                            rule(seg.rule)!.repeat === 'week'
                              ? msg.weeksUnit
                              : (rule(seg.rule) as { unit?: string }).unit === 'hour'
                                ? msg.hoursUnit
                                : msg.minutesUnit
                          }}</span>
                        </label>
                        <TButton
                          v-if="(value?.rules.length ?? 0) > 1"
                          type="button"
                          size="small"
                          mode="text"
                          variant="danger"
                          :label="msg.removeRule"
                          @click="removeRule(seg.rule!)"
                        />
                      </template>

                      <!-- days -->
                      <template v-else-if="seg.part === 'days' && rule(seg.rule)">
                        <TButtonGroup
                          mode="plain"
                          size="small"
                          :aria-label="msg.part.days"
                          :options="dayOptions"
                          :model-value="(rule(seg.rule) as { days: TWeekday[] }).days"
                          @update:model-value="setDays(seg.rule!, $event)"
                        />
                        <div
                          v-if="isWeekly(rule(seg.rule)) && (value?.rules.filter(isWeekly).length ?? 0) > 1"
                          class="t-sched__hint"
                        >
                          {{ msg.moveDayHint }}
                        </div>
                        <!-- A weekly clause has no repeat token: its repeat options are here. -->
                        <TRadioGroup
                          v-if="isWeekly(rule(seg.rule))"
                          class="t-sched__repeat"
                          :data-autofocus="repeatMoved ? '' : undefined"
                          :aria-label="msg.part.repeat"
                          :options="repeatOptions"
                          :model-value="repeatOf(rule(seg.rule)!)"
                          @update:model-value="chooseRepeat(seg.rule!, $event)"
                        />
                        <TButton
                          v-if="(value?.rules.length ?? 0) > 1 && rule(seg.rule)!.repeat === 'week'"
                          type="button"
                          size="small"
                          mode="text"
                          variant="danger"
                          :label="msg.removeRule"
                          @click="removeRule(seg.rule!)"
                        />
                      </template>

                      <!-- month day -->
                      <template v-else-if="seg.part === 'monthDay' && rule(seg.rule)?.repeat === 'month'">
                        <TButtonGroup
                          size="small"
                          mandatory
                          :options="monthModeOptions"
                          :model-value="monthMode((rule(seg.rule) as { on: TScheduleMonthDay }).on)"
                          @update:model-value="setMonthMode(seg.rule!, $event)"
                        />
                        <label
                          v-if="monthMode((rule(seg.rule) as { on: TScheduleMonthDay }).on) === 'date'"
                          class="t-sched__row"
                        >
                          <span>{{ msg.dayOfMonth }}</span>
                          <TInput
                            class="t-sched__num"
                            type="number"
                            size="small"
                            min="1"
                            max="31"
                            data-autofocus
                            :model-value="((rule(seg.rule) as { on: { date: number } }).on).date"
                            @update:model-value="setMonthDate(seg.rule!, $event)"
                          />
                        </label>
                        <template v-if="monthMode((rule(seg.rule) as { on: TScheduleMonthDay }).on) === 'nth'">
                          <TButtonGroup
                            mode="plain"
                            size="small"
                            mandatory
                            :options="nthOptions"
                            :model-value="((rule(seg.rule) as { on: { nth: 1 } }).on).nth"
                            @update:model-value="setMonth(seg.rule!, { nth: $event as 1, weekday: ((rule(seg.rule) as { on: { weekday: TWeekday } }).on).weekday })"
                          />
                          <TButtonGroup
                            mode="plain"
                            size="small"
                            mandatory
                            :options="dayLongOptions"
                            :model-value="((rule(seg.rule) as { on: { weekday: TWeekday } }).on).weekday"
                            @update:model-value="setMonth(seg.rule!, { nth: ((rule(seg.rule) as { on: { nth: 1 } }).on).nth, weekday: $event as TWeekday })"
                          />
                        </template>
                      </template>

                      <!-- time -->
                      <template v-else-if="seg.part === 'time'">
                        <TInput
                          size="small"
                          class="t-sched__time-input"
                          inputmode="numeric"
                          placeholder="HH:mm"
                          data-autofocus
                          :aria-label="msg.part.time"
                          :error="timeError || false"
                          :model-value="timeDraft"
                          @update:model-value="timeDraft = String($event)"
                          @keydown.enter.prevent="commitTimeText"
                          @blur="commitTimeText"
                        />
                        <TTimePicker
                          :hour="Math.floor((parseTime(timeDraft) ?? 600) / 60)"
                          :minute="(parseTime(timeDraft) ?? 600) % 60"
                          :step="5"
                          aria-hidden="true"
                          @update:hour="pickTime(seg.rule!, seg.index!, $event, null)"
                          @update:minute="pickTime(seg.rule!, seg.index!, null, $event)"
                        />
                        <TButton
                          v-if="((rule(seg.rule) as { times?: string[] })?.times?.length ?? 0) > 1"
                          type="button"
                          size="small"
                          mode="text"
                          variant="danger"
                          :label="msg.remove"
                          @click="removeTime(seg.rule!, seg.index!)"
                        />
                      </template>

                      <!-- window -->
                      <template v-else-if="seg.part === 'window'">
                        <div class="t-sched__row">
                          <label class="t-sched__row">
                            <span>{{ msg.from }}</span>
                            <TInput
                              v-model="fromDraft"
                              class="t-sched__time-input"
                              size="small"
                              placeholder="HH:mm"
                              data-autofocus
                              @keydown.enter.prevent="commitWindow"
                              @blur="commitWindow"
                            />
                          </label>
                          <label class="t-sched__row">
                            <span>{{ msg.to }}</span>
                            <TInput
                              v-model="toDraft"
                              class="t-sched__time-input"
                              size="small"
                              placeholder="HH:mm"
                              @keydown.enter.prevent="commitWindow"
                              @blur="commitWindow"
                            />
                          </label>
                        </div>
                        <div
                          v-if="timeError"
                          class="t-sched__hint is-error"
                          role="alert"
                        >
                          {{ timeError }}
                        </div>
                        <TButton
                          type="button"
                          size="small"
                          mode="text"
                          :label="msg.allDay"
                          @click="setAllDay(seg.rule!)"
                        />
                      </template>

                      <!-- cron -->
                      <template v-else-if="seg.part === 'cron'">
                        <TInput
                          v-model="cronDraft"
                          class="t-sched__cron-input"
                          size="small"
                          spellcheck="false"
                          data-autofocus
                          :aria-label="msg.part.cron"
                          :aria-describedby="`${uid}-cron-hint`"
                          :error="cronError || false"
                          @keydown.enter.prevent="commitCron"
                          @blur="commitCron"
                        />
                        <div
                          :id="`${uid}-cron-hint`"
                          class="t-sched__hint"
                        >
                          {{ msg.cronHint }}
                        </div>
                      </template>

                      <!-- start -->
                      <template v-else-if="seg.part === 'start' && value?.start">
                        <TDatePicker
                          v-bind="calendarTexts"
                          :model-value="isoToDate(value.start)"
                          @update:model-value="setStart"
                        />
                        <TButton
                          type="button"
                          size="small"
                          mode="text"
                          variant="danger"
                          :label="msg.remove"
                          data-autofocus
                          @click="close(); patch({ start: null })"
                        />
                      </template>

                      <!-- end -->
                      <template v-else-if="seg.part === 'end' && value?.end">
                        <TButtonGroup
                          size="small"
                          mandatory
                          :options="endModeOptions"
                          :model-value="'until' in value.end ? 'until' : 'count'"
                          @update:model-value="setEndMode"
                        />
                        <TDatePicker
                          v-if="'until' in value.end"
                          v-bind="calendarTexts"
                          :model-value="isoToDate(value.end.until)"
                          @update:model-value="setEndDate"
                        />
                        <label
                          v-else
                          class="t-sched__row"
                        >
                          <TInput
                            class="t-sched__num"
                            type="number"
                            size="small"
                            min="1"
                            data-autofocus
                            :model-value="value.end.count"
                            @update:model-value="setEndCount"
                          />
                          <span>{{ msg.timesUnit }}</span>
                        </label>
                        <TButton
                          type="button"
                          size="small"
                          mode="text"
                          variant="danger"
                          :label="msg.remove"
                          @click="close(); patch({ end: null })"
                        />
                      </template>

                      <!-- skip -->
                      <template v-else-if="seg.part === 'skip'">
                        <div class="t-sched__tags">
                          <TTag
                            v-for="d in skipDates"
                            :key="d.iso"
                            size="small"
                            removable
                            :label="d.label"
                            @remove="toggleSkip(isoToDate(d.iso))"
                          />
                        </div>
                        <TDatePicker
                          v-bind="calendarTexts"
                          :model-value="null"
                          @update:model-value="toggleSkip"
                        />
                        <div class="t-sched__hint">
                          {{ msg.skipHint }}
                        </div>
                      </template>

                      <!-- time zone -->
                      <template v-else-if="seg.part === 'timeZone'">
                        <TInput
                          size="small"
                          role="combobox"
                          aria-autocomplete="list"
                          aria-expanded="true"
                          data-autofocus
                          :aria-label="msg.searchZone"
                          :placeholder="msg.searchZone"
                          :aria-controls="`${uid}-zones`"
                          :aria-activedescendant="zoneFiltered.length ? zoneOptionId(zoneActive) : undefined"
                          :model-value="zoneQuery"
                          @update:model-value="onZoneQuery"
                          @keydown="onZoneKeydown"
                        />
                        <ul
                          :id="`${uid}-zones`"
                          class="t-sched__zones"
                          role="listbox"
                          :aria-label="msg.part.timeZone"
                        >
                          <li
                            v-for="(o, k) in zoneFiltered"
                            :id="zoneOptionId(k)"
                            :key="o.value"
                            role="option"
                            class="t-sched__zone"
                            :class="{ 'is-active': k === zoneActive }"
                            :aria-selected="o.value === value?.timeZone"
                            @mousedown.prevent
                            @click="setZone(o.value)"
                          >
                            {{ o.label }}
                          </li>
                          <li
                            v-if="!zoneFiltered.length"
                            class="t-sched__hint"
                          >
                            {{ msg.noMatch }}
                          </li>
                        </ul>
                      </template>
                    </div>
                  </TDropdown>
                </template>
              </span>
            </template>
          </span>
        </template>

        <!-- add a part -->
        <TDropdown
          v-if="editable && value && addItems.length"
          :ref="setDropdown('add')"
          class="t-sched__dd"
          :close-on-panel-click="false"
          :disabled="disabled"
          card
          @update:is-open="onOpenChange('add', $event)"
        >
          <template #trigger="{ triggerProps }">
            <button
              type="button"
              class="t-sched__add"
              data-key="add"
              :disabled="disabled"
              :aria-label="msg.add"
              :title="msg.add"
              aria-haspopup="dialog"
              :aria-expanded="open === 'add'"
              v-bind="triggerProps"
            >
              +
            </button>
          </template>
          <div
            :id="popId('add')"
            class="t-sched__pop"
            role="dialog"
            :aria-label="msg.add"
            @keydown="onPopKeydown"
          >
            <div class="t-sched__options">
              <button
                v-for="item in addItems"
                :key="item.id"
                type="button"
                class="t-sched__option"
                :data-add="item.id"
                @click="add(item.id)"
              >
                {{ item.label }}
              </button>
            </div>
          </div>
        </TDropdown>

        <!-- optional -->
        <button
          v-if="optional && editable && !value"
          type="button"
          class="t-sched__add-schedule"
          :disabled="disabled"
          @click="addSchedule"
        >
          {{ msg.addSchedule }}
        </button>
        <TButton
          v-if="optional && editable && value"
          type="button"
          class="t-sched__remove"
          size="mini"
          mode="ghost"
          icon="ticon:close"
          :disabled="disabled"
          :aria-label="msg.removeSchedule"
          :title="msg.removeSchedule"
          @click="removeSchedule"
        />
      </div>
      <!-- next runs: a muted hint or a plain icon at the right edge (not a control); its tooltip lists them; screen
           readers get them through aria-describedby -->
      <span
        v-if="runs.length"
        class="t-sched__next"
        :class="[`t-sched__next--${nextRuns}`, `is-${nextShown}`]"
      >
        <TTooltip placement="bottom">
          <span
            class="t-sched__next-text"
            aria-hidden="true"
          >{{ msg.nextRun(runs[0]!.label) }}</span>
          <TIcon
            icon="ticon:calendar-clock"
            class="t-sched__next-icon"
            aria-hidden="true"
          />
          <template #tooltip>
            <div class="t-sched__next-title">
              {{ msg.nextRuns }}
            </div>
            <ol class="t-sched__run-list">
              <li
                v-for="r in runs"
                :key="r.iso"
              >
                <time :datetime="r.iso">{{ r.label }}</time>
              </li>
            </ol>
          </template>
        </TTooltip>
      </span>
    </div>
    <div
      v-if="errorText"
      class="t-sched__error"
    >
      {{ errorText }}
    </div>
  </div>
</template>

<style scoped>
.t-sched {
  --t-sched-token-bg-hover: var(--t-color-hover);
  --t-sched-token-bg-open: var(--t-color-accent-plain-bg);
  --t-sched-line: var(--t-color-border-strong);

  position: relative;
  display: block;
  min-width: 0;
  color: var(--t-color-text);
  font-size: var(--t-font-size-default);
}
.t-sched:focus {
  outline: none;
}
.t-sched.is-disabled {
  opacity: 0.5;
}

/* variant="input": the sentence in the frame of TInput (size default): border, radius, height, padding, focus ring,
   error. The error text stays under the frame, as in TInput. */
.t-sched--input .t-sched__field {
  position: relative;
  box-sizing: border-box;
  min-height: var(--t-control-h-default);
  padding: var(--t-space-1) var(--t-space-3);
  background: var(--t-color-surface);
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-default);
  transition: border-color var(--t-duration) var(--t-ease);
}
/* The focus ring is a pseudo-element without animation, as in TInput. */
.t-sched--input .t-sched__field::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  box-shadow: 0 0 0 3px var(--t-color-focus-ring);
  opacity: 0;
  pointer-events: none;
}
.t-sched--input .t-sched__field:focus-within,
.t-sched--input.is-active .t-sched__field {
  border-color: var(--t-color-accent);
}
.t-sched--input .t-sched__field:focus-within::after,
.t-sched--input.is-active .t-sched__field::after {
  opacity: 1;
}
.t-sched--input.is-error .t-sched__field {
  border-color: var(--t-color-danger);
}
.t-sched--input.is-error .t-sched__field::after {
  box-shadow: 0 0 0 3px var(--t-color-danger-plain-bg);
}

/* variant="plain": no frame, the sentence sits in the text. */

/* The sentence and, at the right edge, the next-runs icon. The sentence wraps in its own box; the icon keeps its
   place on the first line's right edge and never pushes the text. */
.t-sched__field {
  display: flex;
  align-items: flex-start;
  gap: var(--t-space-2);
}
.t-sched__sentence {
  flex: 1 1 auto;
  min-width: 0;
}
.t-sched__next {
  flex: none;
  display: inline-flex;
  margin-left: auto;
  /* centred on the first line of the sentence */
  height: 1.75em;
  align-items: center;
  color: var(--t-color-text-muted);
}
.t-sched__next-icon {
  font-size: 1.1em;
  /* The box is centred on the line box; text sits lower in it (its visual middle is ~0.36em above the baseline), so
     the icon is moved down to the middle of the letters. */
  transform: translateY(0.18em);
}
.t-sched__next-text {
  font-size: var(--t-font-size-small);
  white-space: nowrap;
}
.t-sched__next :deep(.t-tooltip) {
  display: inline-flex;
  align-items: center;
}
.t-sched__next.is-text .t-sched__next-icon,
.t-sched__next.is-icon .t-sched__next-text {
  display: none;
}
.t-sched__next-title {
  margin-bottom: var(--t-space-1);
  font-weight: 600;
}

.t-sched__sentence {
  margin: 0;
  line-height: 1.75;
  overflow-wrap: break-word;
}

.t-sched__dd {
  display: inline;
}
/* Wrap by whole blocks: see `clauses`. */
.t-sched__clause,
.t-sched__part {
  display: inline-block;
  max-width: 100%;
}
.t-sched__dd :deep(.t-dropdown) {
  display: inline;
}

.t-sched__token {
  display: inline;
  text-align: inherit;
  margin: 0;
  padding: 1px var(--t-space-1);
  font: inherit;
  font-weight: 500;
  color: inherit;
  background: transparent;
  border: none;
  border-radius: var(--t-radius-small);
  text-decoration: underline dashed var(--t-sched-line);
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  cursor: pointer;
  transition: background-color var(--t-duration) var(--t-ease), color var(--t-duration) var(--t-ease);
}
.t-sched__token:hover {
  background: var(--t-sched-token-bg-hover);
}
.t-sched__token[aria-expanded='true'] {
  background: var(--t-sched-token-bg-open);
  color: color-mix(in srgb, var(--t-color-accent) 78%, var(--t-color-text));
  text-decoration-color: transparent;
}
.t-sched__token:focus-visible,
.t-sched__add:focus-visible,
.t-sched__add-schedule:focus-visible {
  outline: 2px solid var(--t-color-accent);
  outline-offset: 1px;
}
.t-sched__token:disabled {
  cursor: default;
  background: transparent;
}
.t-sched__token[data-part='cron'] {
  font-family: var(--t-font-mono);
  font-size: 0.93em;
}
.t-sched__value {
  font-weight: 500;
}
.t-sched__value[data-part='cron'] {
  font-family: var(--t-font-mono);
}

.t-sched__run-list {
  margin: 0;
  padding: 0 0 0 var(--t-space-4);
  font-variant-numeric: tabular-nums;
}

.t-sched__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5em;
  height: 1.5em;
  margin-left: var(--t-space-1);
  padding: 0;
  font: inherit;
  line-height: 1;
  color: var(--t-color-text-muted);
  background: transparent;
  border: 1px dashed var(--t-sched-line);
  border-radius: 50%;
  vertical-align: middle;
  cursor: pointer;
  transition: background-color var(--t-duration) var(--t-ease), color var(--t-duration) var(--t-ease);
}
.t-sched__add:hover,
.t-sched__add[aria-expanded='true'] {
  color: var(--t-color-accent);
  background: var(--t-color-accent-plain-bg);
}

.t-sched__add-schedule {
  margin-left: var(--t-space-2);
  padding: 0;
  font: inherit;
  font-weight: 500;
  color: var(--t-color-accent);
  background: none;
  border: none;
  border-radius: var(--t-radius-small);
  cursor: pointer;
}
.t-sched__add-schedule:hover {
  text-decoration: underline;
}
.t-sched__remove {
  margin-left: var(--t-space-1);
  vertical-align: middle;
}

.t-sched__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.t-sched__error {
  margin-top: var(--t-space-1);
  color: var(--t-color-danger);
  font-size: var(--t-font-size-small);
}

/* ---- popover (teleported: scoped classes still apply) ---- */
.t-sched__pop {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--t-space-2);
  min-width: 220px;
  max-width: min(360px, calc(100vw - 16px));
  padding: var(--t-space-3);
  color: var(--t-color-text);
  font-size: var(--t-font-size-default);
}
.t-sched__repeat {
  align-self: stretch;
}
.t-sched__options {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  gap: 2px;
}
.t-sched__option {
  padding: var(--t-space-1) var(--t-space-2);
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: none;
  border-radius: var(--t-radius-default);
  cursor: pointer;
  transition: background-color var(--t-duration) var(--t-ease);
}
.t-sched__option:hover {
  background: var(--t-color-hover);
}
.t-sched__option:focus-visible {
  outline: 2px solid var(--t-color-accent);
  outline-offset: -2px;
}
.t-sched__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-2);
}
.t-sched__num {
  width: 5.5em;
}
.t-sched__time-input {
  width: 6.5em;
}
.t-sched__cron-input {
  align-self: stretch;
  min-width: 16em;
}
.t-sched__cron-input :deep(input) {
  font-family: var(--t-font-mono);
}
.t-sched__hint {
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-small);
}
.t-sched__hint.is-error {
  color: var(--t-color-danger);
}
.t-sched__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--t-space-1);
}
.t-sched__zones {
  align-self: stretch;
  max-height: 260px;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}
.t-sched__zone {
  padding: var(--t-space-1) var(--t-space-2);
  border-radius: var(--t-radius-default);
  cursor: pointer;
}
.t-sched__zone:hover {
  background: var(--t-color-hover);
}
.t-sched__zone.is-active {
  background: var(--t-color-hover);
  box-shadow: inset 0 0 0 1px var(--t-color-border-strong);
}
.t-sched__zone[aria-selected='true'] {
  background: var(--t-color-accent-plain-bg);
  font-weight: 600;
}
</style>
