// The sentence of a schedule as segments: plain words and tokens (the parts the user edits). TScheduleSentence draws
// the tokens as buttons; describeSchedule() joins the same segments into a plain string (screen readers, lists, emails).
import type { TScheduleMessages } from './messages'
import { cityOf, formatOffset, isAllDay, isAllDays, isWeekdays, sortTimes, zoneOffset, type TScheduleValue } from './schedule'

export type TSchedulePart =
  | 'repeat'
  | 'days'
  | 'monthDay'
  | 'time'
  | 'window'
  | 'cron'
  | 'start'
  | 'end'
  | 'skip'
  | 'timeZone'

export type TScheduleSegment =
  /**
   * `break`: a space where the line may wrap: between clauses (`clause`: a rule with its times, the start, the end,
   * the skipped dates, the zone) or between the parts of a clause (`part`: a token with its joining word, `at 15:00`).
   * Nothing else breaks, so the sentence wraps by whole blocks.
   */
  | { kind: 'text'; text: string; break?: 'clause' | 'part' }
  /** `title`: the full text of a shortened token (the zone with its IANA id), for the tooltip and the aria label. */
  | { kind: 'token'; part: TSchedulePart; text: string; key: string; rule?: number; index?: number; title?: string }

export interface SentenceOptions {
  /** The city name of a zone id in the current locale; undefined falls back to the id's last part. */
  zoneName?: (id: string) => string | undefined
  /** For the offset in the zone label and the year of dates; default now. */
  now?: Date
  /** The external source of a read-only schedule (`Google Calendar`). */
  source?: string
  /** The zone: `full` = `Kyiv (Europe/Kyiv), UTC+02:00` (default), `short` = `Kyiv, UTC+2` (the token title keeps the full one). */
  zone?: 'full' | 'short'
}

/** `Kyiv (Europe/Kyiv), UTC+02:00`; `UTC` for UTC. */
export function zoneLabel(id: string, zoneName?: (id: string) => string | undefined, at: Date = new Date()): string {
  if (id === 'UTC' || id === 'Etc/UTC') return 'UTC'
  let offset: string
  try {
    offset = formatOffset(zoneOffset(id, at.getTime()))
  } catch {
    return id
  }
  return `${zoneName?.(id) ?? cityOf(id)} (${id}), ${offset}`
}

/** `Kyiv, UTC+2`, `Kolkata, UTC+5:30`; `UTC` for UTC. */
export function zoneShortLabel(id: string, zoneName?: (id: string) => string | undefined, at: Date = new Date()): string {
  if (id === 'UTC' || id === 'Etc/UTC') return 'UTC'
  let minutes: number
  try {
    minutes = zoneOffset(id, at.getTime())
  } catch {
    return id
  }
  const a = Math.abs(minutes)
  const offset = minutes === 0 ? 'UTC' : `UTC${minutes < 0 ? '-' : '+'}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, '0')}` : ''}`
  return `${zoneName?.(id) ?? cityOf(id)}, ${offset}`
}

/** `8 Dec`, `1 Mar 2027` (the year only when it is not the current one). */
export function formatDay(iso: string, intl: string, now: Date = new Date()): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return new Intl.DateTimeFormat(intl, {
    day: 'numeric',
    month: 'short',
    year: y === now.getFullYear() ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

const cap = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1)

export function sentenceSegments(
  value: TScheduleValue | null,
  msg: TScheduleMessages,
  opts: SentenceOptions = {},
): TScheduleSegment[] {
  if (!value) return [{ kind: 'text', text: msg.noSchedule }]
  const now = opts.now ?? new Date()
  const out: TScheduleSegment[] = []
  const text = (t: string) => out.push({ kind: 'text', text: t })
  const brk = (level: 'clause' | 'part') => out.push({ kind: 'text', text: ' ', break: level })
  const token = (part: TSchedulePart, t: string, key: string, rule?: number, index?: number) =>
    out.push({ kind: 'token', part, text: t, key, rule, index })
  /** `, ` / ` and ` / ` · ` between clauses: punctuation stays with the clause before, a word goes with the next. */
  const separator = (sep: string) => {
    const lead = /^\s*([,;])/.exec(sep)?.[1]
    if (lead) text(lead)
    brk('clause')
    const word = sep.replace(/^\s*[,;]?\s*/, '').replace(/\s+$/, '')
    if (word) text(`${word} `)
  }

  value.rules.forEach((r, i) => {
    if (i > 0) separator(msg.ruleSeparator)
    const times = () => {
      const list = 'times' in r ? sortTimes(r.times) : []
      if (!list.length) return
      brk('part')
      text(`${msg.atTime?.(list[0]!) ?? msg.at} `)
      list.forEach((t, j) => {
        if (j > 0 && j === list.length - 1) {
          brk('part')
          text(`${msg.and} `)
        } else if (j > 0) {
          text(',')
          brk('part')
        }
        token('time', t, `time:${i}:${j}`, i, j)
      })
    }
    switch (r.repeat) {
      case 'week':
        if (r.every <= 1 && isAllDays(r.days)) token('repeat', msg.everyDay, `repeat:${i}`, i)
        else if (r.every <= 1 && isWeekdays(r.days)) token('repeat', msg.onWeekdays, `repeat:${i}`, i)
        // Every week on some days: the days alone ("On Monday at 15:00 and Wed–Fri at 11:00"); their popover also
        // has the repeat options.
        else if (r.every <= 1) token('days', msg.weekly(r.days, i === 0), `days:${i}`, i)
        else {
          token('repeat', msg.everyNWeeks(r.every), `repeat:${i}`, i)
          brk('part')
          token('days', msg.onDays(r.days), `days:${i}`, i)
        }
        times()
        break
      case 'month':
        token('repeat', msg.everyMonth, `repeat:${i}`, i)
        brk('part')
        token('monthDay', msg.monthDay(r.on), `monthDay:${i}`, i)
        times()
        break
      case 'interval':
        token('repeat', r.unit === 'hour' ? msg.everyNHours(r.every) : msg.everyNMinutes(r.every), `repeat:${i}`, i)
        if (!isAllDay(r)) {
          brk('part')
          token('window', msg.window(r.from, r.to), `window:${i}`, i)
        }
        if (!isAllDays(r.days)) {
          brk('part')
          token('days', msg.onDays(r.days), `days:${i}`, i)
        }
        break
      case 'cron':
        token('repeat', msg.byCron, `repeat:${i}`, i)
        brk('part')
        token('cron', r.cron, `cron:${i}`, i)
        break
    }
  })
  if (value.start) {
    separator(', ')
    token('start', msg.startOn(formatDay(value.start, msg.intl, now)), 'start')
  }
  if (value.end) {
    separator(', ')
    token('end', 'until' in value.end ? msg.until(formatDay(value.end.until, msg.intl, now)) : msg.times(value.end.count), 'end')
  }
  if (value.skip?.length) {
    separator(', ')
    token('skip', msg.except(value.skip.map((d) => formatDay(d, msg.intl, now))), 'skip')
  }
  brk('clause')
  text('· ')
  const full = zoneLabel(value.timeZone, opts.zoneName, now)
  if (opts.zone === 'short') {
    const short = zoneShortLabel(value.timeZone, opts.zoneName, now)
    out.push({ kind: 'token', part: 'timeZone', text: short, key: 'timeZone', title: short === full ? undefined : full })
  } else token('timeZone', full, 'timeZone')
  if (opts.source) {
    brk('clause')
    text(`· ${msg.source(opts.source)}`)
  }

  const first = out.find((s) => s.kind === 'token')
  if (first) first.text = cap(first.text)
  return out
}

/** The sentence as plain text. */
export function describeSchedule(value: TScheduleValue | null, msg: TScheduleMessages, opts: SentenceOptions = {}): string {
  return sentenceSegments(value, msg, opts)
    .map((s) => s.text)
    .join('')
}
