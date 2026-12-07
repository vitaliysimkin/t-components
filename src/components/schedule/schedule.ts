// The model of TScheduleSentence: a schedule as rules (each one clause of the sentence) in one time zone, with an
// optional start, end and skipped dates. toCrons() gives the 5-field crons (Cronos `CronFormat.Standard`, as the
// platform jobs backend parses them) and says what the crons cannot carry; fromCrons() reads crons back into rules
// (a cron with no sentence form stays a `cron` rule); nextRuns() computes the runs from the model itself.

/** 0 = Sunday … 6 = Saturday (cron numbering). */
export type TWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Day of the month: a date (29–31 skip the months without it), the last day, or the nth / last weekday. */
export type TScheduleMonthDay =
  | { date: number }
  | { date: 'last' }
  | { nth: 1 | 2 | 3 | 4 | -1; weekday: TWeekday }

export type TScheduleRule =
  /** Every `every` weeks on `days`, at each of `times` ('HH:mm'). Every day = all 7 days, weekdays = 1–5. */
  | { repeat: 'week'; every: number; days: TWeekday[]; times: string[] }
  | { repeat: 'month'; on: TScheduleMonthDay; times: string[] }
  /** Every `every` minutes / hours from `from` to `to` (inclusive, 'HH:mm'; 00:00–23:59 = all day) on `days`. */
  | { repeat: 'interval'; unit: 'minute' | 'hour'; every: number; from: string; to: string; days: TWeekday[] }
  /** A cron with no sentence form, kept as is. */
  | { repeat: 'cron'; cron: string }

export type TScheduleRepeat = TScheduleRule['repeat']

/** The last run: on a date ('YYYY-MM-DD', inclusive) or after `count` runs (skipped dates do not count). */
export type TScheduleEnd = { until: string } | { count: number }

export interface TScheduleValue {
  /** Clauses of the sentence, joined with "and"; at least one. */
  rules: TScheduleRule[]
  /** IANA id. */
  timeZone: string
  /** 'YYYY-MM-DD': no run before this date; also the anchor week of `every` > 1 weeks. */
  start?: string | null
  end?: TScheduleEnd | null
  /** 'YYYY-MM-DD' dates without a run (holidays). */
  skip?: string[]
}

/** What the crons alone cannot carry: the backend has to apply it next to the crons. */
export type TScheduleOutsideCron = 'everyNWeeks' | 'start' | 'end' | 'skip'

export interface TScheduleCrons {
  crons: string[]
  timeZone: string
  /** Empty: the crons are the whole schedule. */
  outside: TScheduleOutsideCron[]
  /** The crons use `L` or `#` (Cronos / Quartz), not POSIX cron. */
  extended: boolean
}

export const ALL_DAYS: TWeekday[] = [0, 1, 2, 3, 4, 5, 6]
export const WEEKDAYS: TWeekday[] = [1, 2, 3, 4, 5]
/** Monday first: the order of days in the sentence and the day chips. */
export const WEEK_ORDER: TWeekday[] = [1, 2, 3, 4, 5, 6, 0]

const pad = (n: number) => String(n).padStart(2, '0')

export function sortDays(days: readonly number[]): TWeekday[] {
  return [...new Set(days.map((d) => ((d % 7) + 7) % 7))].sort((a, b) => a - b) as TWeekday[]
}

export const isAllDays = (days: readonly number[]) => sortDays(days).length === 7
export const isWeekdays = (days: readonly number[]) => sortDays(days).join() === '1,2,3,4,5'

/** 'H:mm' / 'HH:mm' in 00:00–23:59 -> minutes of the day, else null. */
export function parseTime(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim())
  if (!m) return null
  const h = Number(m[1])
  const mi = Number(m[2])
  return h <= 23 && mi <= 59 ? h * 60 + mi : null
}

export const formatTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

export function sortTimes(times: readonly string[]): string[] {
  const mins = [...new Set(times.map(parseTime).filter((t): t is number => t !== null))].sort((a, b) => a - b)
  return mins.map(formatTime)
}

const timeMinutes = (times: readonly string[]) => times.map(parseTime).filter((t): t is number => t !== null)

export const isAllDay = (r: { from: string; to: string }) => r.from === '00:00' && r.to === '23:59'

// ---------------------------------------------------------------------------------------------------------------------
// toCrons

/**
 * A cron field of sorted unique numbers in [min, max]: `*`, `*\/s`, `a/s`, `a-b/s` (with `steps`), `a-b` or a list
 * with ranges.
 */
export function cronField(values: readonly number[], min: number, max: number, steps = max > 6): string {
  const v = [...new Set(values)].sort((a, b) => a - b)
  if (v.length === max - min + 1) return '*'
  if (v.length >= 2) {
    const step = v[1]! - v[0]!
    const arithmetic = v.every((x, i) => i === 0 || x - v[i - 1]! === step)
    if (steps && arithmetic && step > 1) {
      if (v[v.length - 1]! + step > max) return v[0] === min ? `*/${step}` : `${v[0]}/${step}`
      return `${v[0]}-${v[v.length - 1]}/${step}`
    }
    if (arithmetic && step === 1) return `${v[0]}-${v[v.length - 1]}`
  }
  const parts: string[] = []
  for (let i = 0; i < v.length; ) {
    let j = i
    while (j + 1 < v.length && v[j + 1] === v[j]! + 1) j++
    if (j - i >= 2) parts.push(`${v[i]}-${v[j]}`)
    else for (let k = i; k <= j; k++) parts.push(String(v[k]))
    i = j + 1
  }
  return parts.join(',')
}

/** Minutes of the day of an interval rule: from `from`, every step, up to `to` inclusive. */
export function intervalMinutes(r: Extract<TScheduleRule, { repeat: 'interval' }>): number[] {
  const from = parseTime(r.from) ?? 0
  const to = parseTime(r.to) ?? 1439
  const step = Math.max(1, Math.round(r.every)) * (r.unit === 'hour' ? 60 : 1)
  const out: number[] = []
  for (let t = from; t <= to; t += step) out.push(t)
  return out
}

/**
 * Crons of a set of minutes of the day: hours with the same minutes share one cron. Fixed times are plain lists
 * (`0 9,13`): a `*`, `/` or `-` in the minute or hour makes an interval cron, which reads back as an interval and which
 * Cronos runs in both passes of a repeated DST hour. An interval uses `*`, steps and ranges.
 */
function minutesToCrons(minutes: readonly number[], dom: string, dow: string, interval = false): string[] {
  const byHour = new Map<number, number[]>()
  for (const t of minutes) {
    const h = Math.floor(t / 60)
    byHour.set(h, [...(byHour.get(h) ?? []), t % 60])
  }
  const byMinutes = new Map<string, { mins: number[]; hours: number[] }>()
  for (const [h, mins] of byHour) {
    const key = mins.join(',')
    const g = byMinutes.get(key) ?? { mins, hours: [] }
    g.hours.push(h)
    byMinutes.set(key, g)
  }
  return [...byMinutes.values()].map(
    (g) =>
      interval
        ? `${cronField(g.mins, 0, 59)} ${cronField(g.hours, 0, 23)} ${dom} * ${dow}`
        : `${g.mins.join(',')} ${g.hours.join(',')} ${dom} * ${dow}`,
  )
}

/** The crons of one rule; none for an empty rule (no days or no times). */
export function ruleToCrons(rule: TScheduleRule): string[] {
  switch (rule.repeat) {
    case 'cron':
      return rule.cron.trim() ? [rule.cron.trim()] : []
    case 'week': {
      const days = sortDays(rule.days)
      const times = timeMinutes(sortTimes(rule.times))
      if (!days.length || !times.length) return []
      return minutesToCrons(times, '*', cronField(days, 0, 6))
    }
    case 'month': {
      const times = timeMinutes(sortTimes(rule.times))
      if (!times.length) return []
      const on = rule.on
      if ('nth' in on) return minutesToCrons(times, '*', on.nth === -1 ? `${on.weekday}L` : `${on.weekday}#${on.nth}`)
      return minutesToCrons(times, on.date === 'last' ? 'L' : String(on.date), '*')
    }
    case 'interval': {
      const days = sortDays(rule.days)
      if (!days.length) return []
      return minutesToCrons(intervalMinutes(rule), '*', cronField(days, 0, 6), true)
    }
  }
}

export function toCrons(value: TScheduleValue): TScheduleCrons {
  const crons = [...new Set(value.rules.flatMap(ruleToCrons))]
  const outside: TScheduleOutsideCron[] = []
  if (value.rules.some((r) => r.repeat === 'week' && r.every > 1)) outside.push('everyNWeeks')
  if (value.start) outside.push('start')
  if (value.end) outside.push('end')
  if (value.skip?.length) outside.push('skip')
  const extended = crons.some((c) => {
    const [, , dom = '', , dow = ''] = c.split(/\s+/)
    return /[LW#]/.test(dom) || /[L#]/.test(dow)
  })
  return { crons, timeZone: value.timeZone, outside, extended }
}

// ---------------------------------------------------------------------------------------------------------------------
// cron parsing

/** The numbers of a cron field (`*`, `*\/s`, `a/s`, `a-b`, `a-b/s`, lists), or null when it is not valid. */
export function expandField(field: string, min: number, max: number): number[] | null {
  const out = new Set<number>()
  for (const part of field.split(',')) {
    const m = /^(\*|\d{1,2}(?:-\d{1,2})?)(?:\/(\d{1,2}))?$/.exec(part)
    if (!m) return null
    const step = m[2] ? Number(m[2]) : 1
    if (step < 1) return null
    let a = min
    let b = max
    if (m[1] !== '*') {
      const [x, y] = m[1]!.split('-').map(Number)
      a = x!
      b = y ?? (m[2] ? max : x!)
    }
    if (a < min || b > max || a > b) return null
    for (let n = a; n <= b; n += step) out.add(n)
  }
  return [...out].sort((x, y) => x - y)
}

type ParsedCron = {
  minutes: number[]
  hours: number[]
  dom: '*' | 'L' | number[]
  /** Months 1–12; `*` = every month. */
  months: '*' | number[]
  dow: '*' | number[] | { weekday: TWeekday; nth: 1 | 2 | 3 | 4 | 5 | -1 }
  /** Minute or hour uses a step or a range: read as an interval. */
  stepped: boolean
}

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const names = (field: string, list: string[], base: number) =>
  field.toUpperCase().replace(/[A-Z]{3}/g, (n) => {
    const i = list.indexOf(n)
    return i < 0 ? n : String(i + base)
  })

/**
 * A 5-field cron (Cronos `CronFormat.Standard`): numbers, names (`MON`, `JAN`), `*`, `?`, lists, ranges, steps,
 * `L` in the day of the month and `<weekday>#<n>` / `<weekday>L` in the day of the week. Null when it is not one.
 * (`W`, `LW` and `L-n` are valid for Cronos but not read here: such a cron counts as not valid.)
 */
export function parseCron(cron: string): ParsedCron | null {
  const f = cron.trim().split(/\s+/)
  if (f.length !== 5) return null
  const [mi, ho, dom, mon, rawDow] = f as [string, string, string, string, string]
  const dow = names(rawDow, DAY_NAMES, 0)
  const minutes = expandField(mi, 0, 59)
  const hours = expandField(ho, 0, 23)
  if (!minutes || !hours) return null
  let months: ParsedCron['months'] = '*'
  if (mon !== '*') {
    const list = expandField(names(mon, MONTH_NAMES, 1), 1, 12)
    if (!list) return null
    months = list.length === 12 ? '*' : list
  }
  let d: ParsedCron['dom'] = '*'
  if (dom === 'L') d = 'L'
  else if (dom !== '*' && dom !== '?') {
    const list = expandField(dom, 1, 31)
    if (!list) return null
    d = list
  }
  let w: ParsedCron['dow'] = '*'
  const nth = /^([0-7])(?:#([1-5])|(L))$/.exec(dow)
  if (nth) w = { weekday: (Number(nth[1]) % 7) as TWeekday, nth: nth[3] ? -1 : (Number(nth[2]) as 1 | 2 | 3 | 4 | 5) }
  else if (dow !== '*' && dow !== '?') {
    const list = expandField(dow, 0, 7)
    if (!list) return null
    const days = sortDays(list)
    w = days.length === 7 ? '*' : days
  }
  return {
    minutes,
    hours,
    dom: d,
    months,
    dow: w,
    stepped: /[/-]/.test(mi) || /[/-]/.test(ho) || mi === '*' || ho === '*',
  }
}

/** The rule of one cron, or a `cron` rule when it has no sentence form. */
export function cronToRule(cron: string): TScheduleRule {
  const raw: TScheduleRule = { repeat: 'cron', cron: cron.trim() }
  const p = parseCron(cron)
  // Only some months: no sentence form.
  if (!p || p.months !== '*') return raw
  const minutes = p.hours.flatMap((h) => p.minutes.map((m) => h * 60 + m)).sort((a, b) => a - b)
  const times = minutes.map(formatTime)

  if (p.dom === '*' && (p.dow === '*' || Array.isArray(p.dow))) {
    const days = p.dow === '*' ? [...ALL_DAYS] : sortDays(p.dow)
    const interval = p.stepped ? asInterval(minutes, days) : null
    if (interval) return interval
    if (minutes.length > 12) return raw
    return { repeat: 'week', every: 1, days, times }
  }
  if (minutes.length > 12) return raw
  if (p.dow === '*' && p.dom === 'L') return { repeat: 'month', on: { date: 'last' }, times }
  if (p.dow === '*' && Array.isArray(p.dom) && p.dom.length === 1) return { repeat: 'month', on: { date: p.dom[0]! }, times }
  if (p.dom === '*' && typeof p.dow === 'object' && !Array.isArray(p.dow) && p.dow.nth !== 5)
    return { repeat: 'month', on: { nth: p.dow.nth, weekday: p.dow.weekday }, times }
  return raw
}

const sameDays = (a: readonly number[], b: readonly number[]) => sortDays(a).join() === sortDays(b).join()

/** An interval rule of evenly spaced minutes (at least two), else null. */
function asInterval(minutes: readonly number[], days: TWeekday[]): TScheduleRule | null {
  if (minutes.length < 2) return null
  const step = minutes[1]! - minutes[0]!
  if (!minutes.every((t, i) => i === 0 || t - minutes[i - 1]! === step)) return null
  const hour = step % 60 === 0
  return {
    repeat: 'interval',
    unit: hour ? 'hour' : 'minute',
    every: hour ? step / 60 : step,
    from: formatTime(minutes[0]!),
    to: minutes[minutes.length - 1]! + step > 1439 ? '23:59' : formatTime(minutes[minutes.length - 1]!),
    days,
  }
}

/**
 * Rules of crons. Crons that run on every day of the month (and every month) are grouped by their weekdays: all the
 * minutes of a group make one rule, an interval when a cron of the group steps (`*`, `/`, `-` in minute or hour) and the
 * minutes are evenly spaced (an interval split over several crons), else times (several times a day, at most 12).
 * Otherwise one rule per cron, month rules of the same day merged; a cron with no sentence form stays a `cron` rule.
 */
export function cronsToRules(crons: readonly string[]): TScheduleRule[] {
  const slots: (TScheduleRule | { days: TWeekday[]; crons: string[]; minutes: Set<number>; stepped: boolean })[] = []
  const groups = new Map<string, { days: TWeekday[]; crons: string[]; minutes: Set<number>; stepped: boolean }>()
  for (const cron of crons.map((c) => c.trim()).filter(Boolean)) {
    const p = parseCron(cron)
    if (p && p.months === '*' && p.dom === '*' && (p.dow === '*' || Array.isArray(p.dow))) {
      const days = p.dow === '*' ? [...ALL_DAYS] : sortDays(p.dow)
      let g = groups.get(days.join())
      if (!g) {
        g = { days, crons: [], minutes: new Set(), stepped: false }
        groups.set(days.join(), g)
        slots.push(g)
      }
      g.crons.push(cron)
      g.stepped ||= p.stepped
      for (const h of p.hours) for (const m of p.minutes) g.minutes.add(h * 60 + m)
      continue
    }
    const r = cronToRule(cron)
    if (r.repeat === 'month') {
      const i = slots.findIndex((o) => 'repeat' in o && o.repeat === 'month' && JSON.stringify(o.on) === JSON.stringify(r.on))
      if (i >= 0) {
        const o = slots[i] as Extract<TScheduleRule, { repeat: 'month' }>
        slots[i] = { ...o, times: sortTimes([...o.times, ...r.times]) }
        continue
      }
    }
    slots.push(r)
  }
  return slots.flatMap((s): TScheduleRule[] => {
    if ('repeat' in s) return [s]
    const minutes = [...s.minutes].sort((a, b) => a - b)
    const interval = s.stepped ? asInterval(minutes, s.days) : null
    if (interval) return [interval]
    if (minutes.length <= 12) return [{ repeat: 'week', every: 1, days: s.days, times: minutes.map(formatTime) }]
    return mergePerCron(s.crons)
  })
}

/** The fallback of a group: a rule per cron, rules of the same days merged when they still make one rule. */
function mergePerCron(crons: readonly string[]): TScheduleRule[] {
  const out: TScheduleRule[] = []
  for (const r of crons.map(cronToRule)) {
    if (r.repeat === 'week' || r.repeat === 'interval') {
      const i = out.findIndex(
        (o) => ((o.repeat === 'week' && o.every === 1) || o.repeat === 'interval') && sameDays(o.days, r.days),
      )
      if (i >= 0) {
        const merged = mergeDayRules(out[i]!, r)
        if (merged) {
          out[i] = merged
          continue
        }
      }
    }
    out.push(r)
  }
  return out
}

type DayRule = Extract<TScheduleRule, { repeat: 'week' | 'interval' }>

function mergeDayRules(a: TScheduleRule, b: DayRule): DayRule | null {
  const minutesOf = (r: TScheduleRule) =>
    r.repeat === 'interval' ? intervalMinutes(r) : r.repeat === 'week' ? timeMinutes(r.times) : []
  const all = [...new Set([...minutesOf(a), ...minutesOf(b)])].sort((x, y) => x - y)
  const days = (b as { days: TWeekday[] }).days
  if (a.repeat === 'interval' || b.repeat === 'interval') return asInterval(all, days) as DayRule | null
  if (all.length > 12) return null
  return { repeat: 'week', every: 1, days, times: all.map(formatTime) }
}

export function fromCrons(crons: readonly string[], timeZone: string): TScheduleValue {
  return { rules: cronsToRules(crons), timeZone }
}

/** A valid 5-field cron this module can evaluate (for the raw cron input). */
export const isValidCron = (cron: string) => parseCron(cron) !== null

// ---------------------------------------------------------------------------------------------------------------------
// time zones

const offsetFormatters = new Map<string, Intl.DateTimeFormat>()

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = offsetFormatters.get(timeZone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
    })
    offsetFormatters.set(timeZone, f)
  }
  return f
}

export interface LocalParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  weekday: TWeekday
}

const WD: Record<string, TWeekday> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** Wall-clock parts of an instant in a zone. */
export function localParts(ms: number, timeZone: string): LocalParts {
  const p: Record<string, string> = {}
  for (const x of partsFormatter(timeZone).formatToParts(new Date(ms))) p[x.type] = x.value
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour) % 24,
    minute: Number(p.minute),
    weekday: WD[p.weekday!] ?? 0,
  }
}

/** Minutes east of UTC of a zone at an instant. */
export function zoneOffset(timeZone: string, ms: number = Date.now()): number {
  const l = localParts(ms, timeZone)
  const asUtc = Date.UTC(l.year, l.month - 1, l.day, l.hour, l.minute)
  return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000)
}

/** `UTC`, `UTC+02:00`, `UTC-03:30`. */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return 'UTC'
  const a = Math.abs(minutes)
  return `UTC${minutes < 0 ? '-' : '+'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`
}

/**
 * The instants of a wall-clock time in a zone, as Cronos runs it: a time in a DST gap runs once at the end of the gap;
 * a time that happens twice (the clock goes back) runs at the first one, or at both with `interval` (a cron with `*`,
 * `/` or `-` in the minute or hour).
 */
export function wallToInstants(
  year: number,
  month: number,
  day: number,
  minutes: number,
  timeZone: string,
  interval = false,
): number[] {
  const wall = Date.UTC(year, month - 1, day, 0, minutes)
  const before = zoneOffset(timeZone, wall - 86400000)
  const after = zoneOffset(timeZone, wall + 86400000)
  const candidates = [...new Set([before, after])]
    .map((o) => wall - o * 60000)
    .filter((u) => wall - zoneOffset(timeZone, u) * 60000 === u)
    .sort((a, b) => a - b)
  if (candidates.length) return interval ? candidates : [candidates[0]!]
  // In the gap: the transition is between the two readings; find its minute.
  let lo = wall - before * 60000
  let hi = wall - after * 60000
  if (lo > hi) [lo, hi] = [hi, lo]
  const o0 = zoneOffset(timeZone, lo)
  while (hi - lo > 60000) {
    const mid = Math.floor((lo + hi) / 120000) * 60000
    if (zoneOffset(timeZone, mid) === o0) lo = mid
    else hi = mid
  }
  return [hi]
}

/** The instant of a wall-clock time in a zone: in a DST gap the end of the gap, a repeated time the first one. */
export const zonedToUtc = (year: number, month: number, day: number, minutes: number, timeZone: string): number =>
  wallToInstants(year, month, day, minutes, timeZone)[0]!

/** The IANA zones the browser knows, UTC first. */
export function browserTimeZones(): string[] {
  try {
    const list = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? []
    return ['UTC', ...list.filter((z) => z !== 'UTC')]
  } catch {
    return ['UTC']
  }
}

export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** `America/Los_Angeles` -> `Los Angeles`. */
export const cityOf = (id: string) => (id.split('/').pop() ?? id).replace(/_/g, ' ')

// ---------------------------------------------------------------------------------------------------------------------
// runs

const dayNumber = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / 86400000)
const isoDate = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10)
const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return dayNumber(y!, m!, d!)
}

/** Minutes of the day a cron rule runs on a date (Cronos: a restricted day of the month and weekday must both match). */
function cronMinutes(p: ParsedCron, m: number, d: number, wd: TWeekday, last: number): number[] {
  if (p.months !== '*' && !p.months.includes(m)) return []
  const domOk = p.dom === '*' ? null : p.dom === 'L' ? d === last : p.dom.includes(d)
  let dowOk: boolean | null = null
  if (p.dow !== '*') {
    if (Array.isArray(p.dow)) dowOk = p.dow.includes(wd)
    else dowOk = p.dow.weekday === wd && (p.dow.nth === -1 ? d + 7 > last : Math.ceil(d / 7) === p.dow.nth)
  }
  if (domOk === false || dowOk === false) return []
  return p.hours.flatMap((h) => p.minutes.map((mi) => h * 60 + mi))
}

/** A cron Cronos treats as an interval: `*`, `/` or `-` in the minute or hour. */
const isIntervalCron = (cron: string) => {
  const [mi = '', ho = ''] = cron.trim().split(/\s+/)
  return /[*/-]/.test(mi + ho)
}

const ruleFlags = new WeakMap<TScheduleRule, Map<number, boolean>>()

/** Minute of the day -> interval flag of the crons of a rule (see `wallToInstants`). */
function flagsOf(rule: TScheduleRule): Map<number, boolean> {
  let flags = ruleFlags.get(rule)
  if (!flags) {
    flags = new Map()
    for (const cron of ruleToCrons(rule)) {
      const p = parseCron(cron)
      const interval = isIntervalCron(cron)
      if (p) for (const h of p.hours) for (const mi of p.minutes) flags.set(h * 60 + mi, flags.get(h * 60 + mi) || interval)
    }
    ruleFlags.set(rule, flags)
  }
  return flags
}

/** Minutes of the day of a date, over all rules. */
export function minutesOn(value: TScheduleValue, y: number, m: number, d: number): number[] {
  return [...runsOn(value, y, m, d).keys()].sort((a, b) => a - b)
}

/** Minutes of the day of a date, over all rules, each with its interval flag (see `wallToInstants`). */
function runsOn(value: TScheduleValue, y: number, m: number, d: number): Map<number, boolean> {
  const n = dayNumber(y, m, d)
  const wd = ((n + 4) % 7) as TWeekday // 1970-01-01 was a Thursday
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const anchor = value.start ? fromIso(value.start) : dayNumber(1970, 1, 5) // a Monday
  const anchorMonday = anchor - ((((anchor + 4) % 7) + 6) % 7)
  const out = new Map<number, boolean>()
  for (const r of value.rules) {
    let mins: number[] = []
    const flags = r.repeat === 'cron' ? null : flagsOf(r)
    const cronInterval = r.repeat === 'cron' && isIntervalCron(r.cron)
    if (r.repeat === 'week') {
      const week = Math.floor((n - anchorMonday) / 7)
      const every = Math.max(1, Math.round(r.every))
      if (r.days.includes(wd) && ((week % every) + every) % every === 0) mins = timeMinutes(r.times)
    } else if (r.repeat === 'month') {
      const on = r.on
      const hit =
        'nth' in on
          ? on.weekday === wd && (on.nth === -1 ? d + 7 > last : Math.ceil(d / 7) === on.nth)
          : on.date === 'last'
            ? d === last
            : d === on.date
      if (hit) mins = timeMinutes(r.times)
    } else if (r.repeat === 'interval') {
      if (r.days.includes(wd)) mins = intervalMinutes(r)
    } else {
      const p = parseCron(r.cron)
      if (p) mins = cronMinutes(p, m, d, wd, last)
    }
    for (const t of mins) out.set(t, out.get(t) || (flags ? (flags.get(t) ?? false) : cronInterval))
  }
  return out
}

/**
 * The next `count` runs at or after `from`, as instants. Honors start, end (a date or a count of runs from the start;
 * skipped dates do not count), skipped dates, every N weeks and DST. Looks at most `horizonDays` days ahead.
 */
export function nextRuns(
  value: TScheduleValue | null,
  count = 5,
  from: Date = new Date(),
  horizonDays = 3 * 366,
): Date[] {
  if (!value || !value.rules.length) return []
  const tz = value.timeZone
  const fromMs = from.getTime()
  const now = localParts(fromMs, tz)
  const today = dayNumber(now.year, now.month, now.day)
  const start = value.start ? fromIso(value.start) : null
  const until = value.end && 'until' in value.end ? fromIso(value.end.until) : null
  const limit = value.end && 'count' in value.end ? Math.max(0, value.end.count) : null
  const skip = new Set(value.skip ?? [])
  // With a count the runs are counted from the start, so the walk starts there.
  let day = limit !== null && start !== null ? start : Math.max(today, start ?? -Infinity)
  const lastDay = today + horizonDays
  const out: Date[] = []
  let seen = 0
  for (; day <= lastDay; day++) {
    if (until !== null && day > until) break
    const iso = isoDate(day)
    if (skip.has(iso)) continue
    const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
    const instants = new Set<number>()
    for (const [t, interval] of runsOn(value, y, m, d)) for (const ms of wallToInstants(y, m, d, t, tz, interval)) instants.add(ms)
    for (const ms of [...instants].sort((a, b) => a - b)) {
      if (limit !== null) {
        if (seen >= limit) return out
        seen++
      }
      if (ms >= fromMs) {
        out.push(new Date(ms))
        if (out.length >= count) return out
      }
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------------
// defaults

export function defaultValue(timeZone: string = browserTimeZone()): TScheduleValue {
  return { rules: [{ repeat: 'week', every: 1, days: [...WEEKDAYS], times: ['10:00'] }], timeZone }
}

/** A deep copy with sorted days / times; drops empty optional fields. */
export function normalize(value: TScheduleValue): TScheduleValue {
  const rules = value.rules.map((r): TScheduleRule => {
    switch (r.repeat) {
      case 'week':
        return { repeat: 'week', every: Math.max(1, Math.round(r.every)), days: sortDays(r.days), times: sortTimes(r.times) }
      case 'month':
        return { repeat: 'month', on: { ...r.on } as TScheduleMonthDay, times: sortTimes(r.times) }
      case 'interval':
        return { ...r, every: Math.max(1, Math.round(r.every)), days: sortDays(r.days) }
      case 'cron':
        return { repeat: 'cron', cron: r.cron.trim() }
    }
  })
  const out: TScheduleValue = { rules, timeZone: value.timeZone }
  if (value.start) out.start = value.start
  if (value.end) out.end = { ...value.end } as TScheduleEnd
  if (value.skip?.length) out.skip = [...new Set(value.skip)].sort()
  return out
}
