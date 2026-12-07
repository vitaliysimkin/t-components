import { describe, it, expect } from 'vitest'
import {
  cronField,
  fromCrons,
  isValidCron,
  nextRuns,
  normalize,
  toCrons,
  zonedToUtc,
  type TScheduleRule,
  type TScheduleValue,
} from '../components/schedule/schedule'
import { describeSchedule, sentenceSegments } from '../components/schedule/sentence'
import { messagesEn, messagesUk } from '../components/schedule/messages'

// Expected crons and runs were checked against Cronos 0.13 (CronFormat.Standard), the parser of the jobs backend.

const KYIV = 'Europe/Kyiv'
const ALL = [0, 1, 2, 3, 4, 5, 6] as const
const WD = [1, 2, 3, 4, 5] as const
const v = (rules: TScheduleRule[], extra: Partial<TScheduleValue> = {}): TScheduleValue => ({
  rules,
  timeZone: KYIV,
  ...extra,
})
const week = (days: readonly number[], times: string[], every = 1): TScheduleRule =>
  ({ repeat: 'week', every, days: [...days], times }) as TScheduleRule
const NOW = new Date('2026-12-07T08:00:00Z') // Monday, 10:00 in Kyiv
const iso = (d: Date[]) => d.map((x) => x.toISOString())
const runs = (value: TScheduleValue, n: number, from: Date | string = NOW) =>
  iso(nextRuns(value, n, typeof from === 'string' ? new Date(from) : from))

/** Every case of the sentence: its rules and the crons they map to (both ways). */
const CASES: { name: string; rules: TScheduleRule[]; crons: string[] }[] = [
  { name: 'every day', rules: [week(ALL, ['09:00'])], crons: ['0 9 * * *'] },
  { name: 'weekdays', rules: [week(WD, ['10:00'])], crons: ['0 10 * * 1-5'] },
  { name: 'selected days', rules: [week([1, 3, 5], ['09:00'])], crons: ['0 9 * * 1,3,5'] },
  { name: 'selected days with a range', rules: [week([1, 2, 3, 5], ['10:00'])], crons: ['0 10 * * 1-3,5'] },
  { name: 'weekends', rules: [week([0, 6], ['11:00'])], crons: ['0 11 * * 0,6'] },
  { name: 'every week on a day', rules: [week([2], ['08:15'])], crons: ['15 8 * * 2'] },
  { name: 'monthly on a date', rules: [{ repeat: 'month', on: { date: 15 }, times: ['10:00'] }], crons: ['0 10 15 * *'] },
  {
    name: 'monthly on a date, two times',
    rules: [{ repeat: 'month', on: { date: 1 }, times: ['09:00', '13:00'] }],
    crons: ['0 9,13 1 * *'],
  },
  { name: 'monthly on the last day', rules: [{ repeat: 'month', on: { date: 'last' }, times: ['10:00'] }], crons: ['0 10 L * *'] },
  {
    name: 'first Monday of the month',
    rules: [{ repeat: 'month', on: { nth: 1, weekday: 1 }, times: ['10:00'] }],
    crons: ['0 10 * * 1#1'],
  },
  {
    name: 'third Friday of the month',
    rules: [{ repeat: 'month', on: { nth: 3, weekday: 5 }, times: ['10:00'] }],
    crons: ['0 10 * * 5#3'],
  },
  {
    name: 'last Monday of the month',
    rules: [{ repeat: 'month', on: { nth: -1, weekday: 1 }, times: ['10:00'] }],
    crons: ['0 10 * * 1L'],
  },
  {
    name: 'several times a day',
    rules: [week([1, 3, 5], ['09:00', '13:00', '17:30'])],
    crons: ['0 9,13 * * 1,3,5', '30 17 * * 1,3,5'],
  },
  {
    name: 'several times a day, every day',
    rules: [week(ALL, ['00:00', '06:30', '12:00', '23:59'])],
    crons: ['0 0,12 * * *', '30 6 * * *', '59 23 * * *'],
  },
  {
    name: 'different times on different days',
    rules: [week([1, 3], ['10:00']), week([5], ['15:00'])],
    crons: ['0 10 * * 1,3', '0 15 * * 5'],
  },
  {
    name: 'every 2 hours',
    rules: [{ repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: [...ALL] }],
    crons: ['0 */2 * * *'],
  },
  {
    name: 'every 3 hours at :05',
    rules: [{ repeat: 'interval', unit: 'hour', every: 3, from: '00:05', to: '23:59', days: [...ALL] }],
    crons: ['5 */3 * * *'],
  },
  {
    name: 'every hour at :15',
    rules: [{ repeat: 'interval', unit: 'hour', every: 1, from: '00:15', to: '23:59', days: [...ALL] }],
    crons: ['15 * * * *'],
  },
  {
    name: 'every 15 minutes',
    rules: [{ repeat: 'interval', unit: 'minute', every: 15, from: '00:00', to: '23:59', days: [...ALL] }],
    crons: ['*/15 * * * *'],
  },
  {
    name: 'every minute',
    rules: [{ repeat: 'interval', unit: 'minute', every: 1, from: '00:00', to: '23:59', days: [...ALL] }],
    crons: ['* * * * *'],
  },
  {
    name: 'every 30 minutes from :15',
    rules: [{ repeat: 'interval', unit: 'minute', every: 30, from: '00:15', to: '23:59', days: [...ALL] }],
    crons: ['15/30 * * * *'],
  },
  {
    name: 'every 30 minutes 9:00–18:00 on weekdays',
    rules: [{ repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [...WD] }],
    crons: ['*/30 9-17 * * 1-5', '0 18 * * 1-5'],
  },
]

/** A 5-field cron in the syntax of Cronos CronFormat.Standard (numbers, *, ranges, steps, lists; L in dom; dL / d#n in dow). */
const CRONOS_STANDARD =
  /^(\*|\d+(-\d+)?)(\/\d+)?(,\d+(-\d+)?(\/\d+)?)* (\*|\d+(-\d+)?)(\/\d+)?(,\d+(-\d+)?(\/\d+)?)* (\*|L|\d+(-\d+)?(,\d+(-\d+)?)*) \* (\*|[0-7](#[1-5]|L)|[0-7](-[0-7])?(,[0-7](-[0-7])?)*)$/

describe('cronField', () => {
  it('compresses lists into *, steps, ranges and lists', () => {
    expect(cronField([0, 1, 2, 3, 4, 5, 6], 0, 6)).toBe('*')
    expect(cronField([1, 2, 3, 4, 5], 0, 6)).toBe('1-5')
    expect(cronField([0, 30], 0, 59)).toBe('*/30')
    expect(cronField([15, 45], 0, 59)).toBe('15/30')
    expect(cronField([1, 3, 5], 0, 6)).toBe('1,3,5')
    expect(cronField([1, 2, 3, 5], 0, 6)).toBe('1-3,5')
  })
})

describe('toCrons / fromCrons', () => {
  it.each(CASES)('$name: rules -> crons', ({ rules, crons }) => {
    const r = toCrons(v(rules))
    expect(r.crons).toEqual(crons)
    expect(r.timeZone).toBe(KYIV)
    expect(r.outside).toEqual([])
  })

  it.each(CASES)('$name: crons -> rules (round trip)', ({ rules, crons }) => {
    const back = fromCrons(crons, KYIV)
    expect(back).toEqual(v(rules))
    expect(toCrons(back).crons).toEqual(crons)
  })

  it.each(CASES)('$name: crons are valid Cronos Standard crons', ({ crons }) => {
    for (const c of crons) {
      expect(c, c).toMatch(CRONOS_STANDARD)
      expect(isValidCron(c), c).toBe(true)
    }
  })

  it('marks L and # crons as extended', () => {
    const extended = (r: TScheduleRule) => toCrons(v([r])).extended
    expect(extended({ repeat: 'month', on: { date: 'last' }, times: ['10:00'] })).toBe(true)
    expect(extended({ repeat: 'month', on: { nth: 1, weekday: 1 }, times: ['10:00'] })).toBe(true)
    expect(extended({ repeat: 'month', on: { nth: -1, weekday: 1 }, times: ['10:00'] })).toBe(true)
    expect(extended({ repeat: 'month', on: { date: 15 }, times: ['10:00'] })).toBe(false)
    expect(extended(week(WD, ['10:00']))).toBe(false)
  })

  it('says what the crons cannot carry: every N weeks, start, end, skip', () => {
    const r = toCrons(v([week([1], ['10:00'], 2)], { start: '2026-12-07', end: { count: 10 }, skip: ['2026-12-28'] }))
    expect(r.crons).toEqual(['0 10 * * 1'])
    expect(r.outside).toEqual(['everyNWeeks', 'start', 'end', 'skip'])
    expect(toCrons(v([week(ALL, ['10:00'])], { end: { until: '2027-01-01' } })).outside).toEqual(['end'])
    // The crons alone read back as every week.
    expect(fromCrons(r.crons, KYIV).rules).toEqual([week([1], ['10:00'])])
  })

  it('an empty rule gives no crons; duplicate crons are emitted once', () => {
    expect(toCrons(v([week([], ['10:00'])])).crons).toEqual([])
    expect(toCrons(v([week(WD, [])])).crons).toEqual([])
    expect(toCrons(v([week(WD, ['10:00']), week(WD, ['10:00'])])).crons).toEqual(['0 10 * * 1-5'])
  })

  it('reads the platform simple forms', () => {
    expect(fromCrons(['0 9 * * 1-5'], KYIV).rules).toEqual([week(WD, ['09:00'])])
    expect(fromCrons(['30 8 * * 2,4'], KYIV).rules).toEqual([week([2, 4], ['08:30'])])
    expect(fromCrons(['0 9 * * 7'], KYIV).rules).toEqual([week([0], ['09:00'])])
    expect(fromCrons(['0 */4 * * *'], KYIV).rules).toEqual([
      { repeat: 'interval', unit: 'hour', every: 4, from: '00:00', to: '23:59', days: [...ALL] },
    ])
  })

  it('keeps a cron with no sentence form as a cron rule (raw cron fallback)', () => {
    for (const c of ['0 9 1-7 * 1', '0 9 * 1 *', '0 9 1,15 * *', '0 9 * * 1#5', '0 0-23/1 1 * *']) {
      expect(fromCrons([c], KYIV).rules, c).toEqual([{ repeat: 'cron', cron: c }])
      expect(toCrons(fromCrons([c], KYIV)).crons).toEqual([c])
    }
    // A cron rule next to sentence rules.
    expect(fromCrons(['0 10 * * 1-5', '0 9 * 1 *'], KYIV).rules).toEqual([
      week(WD, ['10:00']),
      { repeat: 'cron', cron: '0 9 * 1 *' },
    ])
  })

  it('rejects what is not a 5-field cron', () => {
    for (const c of ['', 'not a cron', '0 9 * *', '0 9 * * * *', '60 9 * * *', '0 24 * * *', '0 9 32 * *', '0 9 * * 8'])
      expect(isValidCron(c), c).toBe(false)
  })

  // Fixed: evenly spaced times are emitted as plain lists, not as `a/s` hours.
  it('round trip of several evenly spaced times a day', () => {
    const rule = week(WD, ['06:00', '12:00', '18:00'])
    expect(fromCrons(toCrons(v([rule])).crons, KYIV).rules).toEqual([rule])
  })

  // Fixed: every N minutes with N not dividing 60 and a window every N hours read back as one interval
  // (the window ends at its last run: 09:00–17:00 every 2 hours = 09:00–18:00).
  it.each([
    { repeat: 'interval', unit: 'minute', every: 7, from: '00:00', to: '23:59', days: [...ALL] },
    { repeat: 'interval', unit: 'minute', every: 45, from: '00:00', to: '23:59', days: [...ALL] },
    { repeat: 'interval', unit: 'hour', every: 2, from: '09:00', to: '17:00', days: [...WD] },
  ] as TScheduleRule[])('round trip of $every $unit from $from to $to', (rule) => {
    expect(fromCrons(toCrons(v([rule])).crons, KYIV).rules).toEqual([rule])
  })
})

describe('zonedToUtc (DST)', () => {
  it('maps a normal time, a gap and an overlap', () => {
    expect(new Date(zonedToUtc(2026, 12, 7, 600, KYIV)).toISOString()).toBe('2026-12-07T08:00:00.000Z')
    // 2027-03-28 03:00 -> 04:00 in Kyiv: 03:30 does not exist, it runs at the end of the gap (04:00 = 01:00Z).
    expect(new Date(zonedToUtc(2027, 3, 28, 210, KYIV)).toISOString()).toBe('2027-03-28T01:00:00.000Z')
    // 2026-10-25 04:00 -> 03:00: 03:30 happens twice, the first one counts (+03:00).
    expect(new Date(zonedToUtc(2026, 10, 25, 210, KYIV)).toISOString()).toBe('2026-10-25T00:30:00.000Z')
  })
})

describe('nextRuns', () => {
  it('weekdays at 10:00 from Monday 10:00 includes now', () => {
    expect(runs(v([week(WD, ['10:00'])]), 5)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2026-12-08T08:00:00.000Z',
      '2026-12-09T08:00:00.000Z',
      '2026-12-10T08:00:00.000Z',
      '2026-12-11T08:00:00.000Z',
    ])
  })

  it('several times on selected days', () => {
    expect(runs(v([week([1, 3, 5], ['09:00', '13:00', '17:30'])]), 5)).toEqual([
      '2026-12-07T11:00:00.000Z',
      '2026-12-07T15:30:00.000Z',
      '2026-12-09T07:00:00.000Z',
      '2026-12-09T11:00:00.000Z',
      '2026-12-09T15:30:00.000Z',
    ])
  })

  it('different times on different days', () => {
    expect(runs(v([week([1, 3], ['10:00']), week([5], ['15:00'])]), 4)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2026-12-09T08:00:00.000Z',
      '2026-12-11T13:00:00.000Z',
      '2026-12-14T08:00:00.000Z',
    ])
  })

  it('every 2 weeks follows the start week', () => {
    expect(runs(v([week([1], ['10:00'], 2)], { start: '2026-12-14' }), 3)).toEqual([
      '2026-12-14T08:00:00.000Z',
      '2026-12-28T08:00:00.000Z',
      '2027-01-11T08:00:00.000Z',
    ])
    // A start in the past anchors the week too: 2026-11-30 -> 7 Dec is an odd week.
    expect(runs(v([week([1], ['10:00'], 2)], { start: '2026-11-30' }), 2)).toEqual([
      '2026-12-14T08:00:00.000Z',
      '2026-12-28T08:00:00.000Z',
    ])
  })

  it('monthly on the 31st skips the months without it; the last day does not', () => {
    expect(runs(v([{ repeat: 'month', on: { date: 31 }, times: ['10:00'] }]), 4)).toEqual([
      '2026-12-31T08:00:00.000Z',
      '2027-01-31T08:00:00.000Z',
      '2027-03-31T07:00:00.000Z',
      '2027-05-31T07:00:00.000Z',
    ])
    expect(runs(v([{ repeat: 'month', on: { date: 'last' }, times: ['10:00'] }]), 3)).toEqual([
      '2026-12-31T08:00:00.000Z',
      '2027-01-31T08:00:00.000Z',
      '2027-02-28T08:00:00.000Z',
    ])
  })

  it('the first, the third and the last weekday of the month', () => {
    expect(runs(v([{ repeat: 'month', on: { nth: 1, weekday: 1 }, times: ['10:00'] }]), 2)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2027-01-04T08:00:00.000Z',
    ])
    expect(runs(v([{ repeat: 'month', on: { nth: 3, weekday: 5 }, times: ['10:00'] }]), 3)).toEqual([
      '2026-12-18T08:00:00.000Z',
      '2027-01-15T08:00:00.000Z',
      '2027-02-19T08:00:00.000Z',
    ])
    expect(runs(v([{ repeat: 'month', on: { nth: -1, weekday: 1 }, times: ['10:00'] }]), 2)).toEqual([
      '2026-12-28T08:00:00.000Z',
      '2027-01-25T08:00:00.000Z',
    ])
  })

  it('every hour at :15 and a time window', () => {
    const hourly = { repeat: 'interval', unit: 'hour', every: 1, from: '00:15', to: '23:59', days: [...ALL] } as const
    expect(runs(v([hourly]), 3, '2026-12-07T08:01:00Z')).toEqual([
      '2026-12-07T08:15:00.000Z',
      '2026-12-07T09:15:00.000Z',
      '2026-12-07T10:15:00.000Z',
    ])
    const window = { repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [...WD] } as const
    expect(runs(v([window]), 6, '2026-12-07T15:00:00Z')).toEqual([
      '2026-12-07T15:00:00.000Z',
      '2026-12-07T15:30:00.000Z',
      '2026-12-07T16:00:00.000Z',
      '2026-12-08T07:00:00.000Z',
      '2026-12-08T07:30:00.000Z',
      '2026-12-08T08:00:00.000Z',
    ])
  })

  it('start date, end date, skipped dates', () => {
    const daily = v([week(ALL, ['10:00'])])
    expect(runs({ ...daily, start: '2026-12-10' }, 2)).toEqual(['2026-12-10T08:00:00.000Z', '2026-12-11T08:00:00.000Z'])
    expect(runs({ ...daily, skip: ['2026-12-08'], end: { until: '2026-12-10' } }, 5)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2026-12-09T08:00:00.000Z',
      '2026-12-10T08:00:00.000Z',
    ])
    expect(runs({ ...daily, end: { until: '2026-12-06' } }, 5)).toEqual([])
  })

  it('a count of runs is counted from the start; skipped dates do not count', () => {
    const daily = v([week(ALL, ['10:00'])])
    // 1–8 Dec: 8 runs, 7 Dec 10:00 and 8 Dec are still ahead.
    expect(runs({ ...daily, start: '2026-12-01', end: { count: 8 } }, 5)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2026-12-08T08:00:00.000Z',
    ])
    expect(runs({ ...daily, start: '2026-12-07', end: { count: 3 }, skip: ['2026-12-08'] }, 5)).toEqual([
      '2026-12-07T08:00:00.000Z',
      '2026-12-09T08:00:00.000Z',
      '2026-12-10T08:00:00.000Z',
    ])
    expect(runs({ ...daily, start: '2026-12-01', end: { count: 2 } }, 5)).toEqual([])
  })

  it('time zone change moves the runs', () => {
    expect(runs(v([week(WD, ['10:00'])], { timeZone: 'UTC' }), 2)).toEqual([
      '2026-12-07T10:00:00.000Z',
      '2026-12-08T10:00:00.000Z',
    ])
    expect(runs(v([week(WD, ['10:00'])], { timeZone: 'America/New_York' }), 1)).toEqual(['2026-12-07T15:00:00.000Z'])
    // Same crons, other zone.
    expect(toCrons(v([week(WD, ['10:00'])], { timeZone: 'UTC' }))).toMatchObject({ crons: ['0 10 * * 1-5'], timeZone: 'UTC' })
  })

  it('DST: the wall-clock time stays, the UTC instant moves (summer)', () => {
    expect(runs(v([week(WD, ['10:00'])]), 2, '2027-06-07T00:00:00Z')).toEqual([
      '2027-06-07T07:00:00.000Z',
      '2027-06-08T07:00:00.000Z',
    ])
  })

  it('DST: a time in the spring gap runs at the end of the gap; a repeated time runs once', () => {
    const at0330 = v([week(ALL, ['03:30'])])
    expect(runs(at0330, 3, '2027-03-26T00:00:00Z')).toEqual([
      '2027-03-26T01:30:00.000Z',
      '2027-03-27T01:30:00.000Z',
      '2027-03-28T01:00:00.000Z',
    ])
    expect(runs(at0330, 3, '2026-10-23T00:00:00Z')).toEqual([
      '2026-10-23T00:30:00.000Z',
      '2026-10-24T00:30:00.000Z',
      '2026-10-25T00:30:00.000Z',
    ])
    expect(runs(v([week(ALL, ['02:30'])], { timeZone: 'America/New_York' }), 3, '2027-03-13T00:00:00Z')).toEqual([
      '2027-03-13T07:30:00.000Z',
      '2027-03-14T07:00:00.000Z',
      '2027-03-15T06:30:00.000Z',
    ])
  })

  const every30 = v([{ repeat: 'interval', unit: 'minute', every: 30, from: '00:00', to: '23:59', days: [...ALL] }])

  // Fixed: in the spring gap the runs move to the gap end once, as in Cronos (no duplicates).
  it('DST: an interval skips the spring gap, without duplicates', () => {
    expect(runs(every30, 4, '2027-03-28T00:20:00Z')).toEqual([
      '2027-03-28T00:30:00.000Z',
      '2027-03-28T01:00:00.000Z',
      '2027-03-28T01:30:00.000Z',
      '2027-03-28T02:00:00.000Z',
    ])
  })

  // Fixed: an interval cron (*, / or - in minute/hour) runs in both passes of the repeated autumn hour, as in Cronos.
  it('DST: an interval runs in both passes of the repeated hour', () => {
    expect(runs(every30, 6, '2026-10-24T23:50:00Z')).toEqual([
      '2026-10-25T00:00:00.000Z',
      '2026-10-25T00:30:00.000Z',
      '2026-10-25T01:00:00.000Z',
      '2026-10-25T01:30:00.000Z',
      '2026-10-25T02:00:00.000Z',
      '2026-10-25T02:30:00.000Z',
    ])
  })

  it('a raw cron rule runs too', () => {
    expect(runs(v([{ repeat: 'cron', cron: '0 9 * 1 *' }]), 2)).toEqual([
      '2027-01-01T07:00:00.000Z',
      '2027-01-02T07:00:00.000Z',
    ])
  })

  // Fixed: with both day fields restricted, day AND weekday must match (here: the first Monday), as in Cronos.
  it('a raw cron with day and weekday matches both, as Cronos does', () => {
    expect(runs(v([{ repeat: 'cron', cron: '0 9 1-7 * 1' }]), 3)).toEqual([
      '2027-01-04T07:00:00.000Z',
      '2027-02-01T07:00:00.000Z',
      '2027-03-01T07:00:00.000Z',
    ])
  })

  it('null and no rules give no runs', () => {
    expect(nextRuns(null)).toEqual([])
    expect(nextRuns(v([]))).toEqual([])
  })
})

describe('normalize', () => {
  it('sorts days, times and skipped dates and drops empty fields', () => {
    expect(
      normalize(v([week([5, 1, 1], ['15:00', '09:00', '15:00'])], { start: null, end: null, skip: ['2027-01-02', '2026-12-31'] })),
    ).toEqual(v([week([1, 5], ['09:00', '15:00'])], { skip: ['2026-12-31', '2027-01-02'] }))
    expect(normalize(v([], { skip: [] }))).toEqual(v([]))
  })
})

describe('describeSchedule', () => {
  const now = NOW
  const en = (value: TScheduleValue | null, opts = {}) => describeSchedule(value, messagesEn, { now, ...opts })
  const uk = (value: TScheduleValue | null, opts = {}) =>
    describeSchedule(value, messagesUk, { now, zoneName: (id) => (id === KYIV ? 'Київ' : undefined), ...opts })
  const Z = ' · Kyiv (Europe/Kyiv), UTC+02:00'
  const ZUK = ' · Київ (Europe/Kyiv), UTC+02:00'

  it('en: every case', () => {
    const cases: [TScheduleRule[], string][] = [
      [[week(ALL, ['09:00'])], 'Every day at 09:00'],
      [[week(WD, ['10:00'])], 'On weekdays at 10:00'],
      [[week([1, 3, 5], ['09:00'])], 'On Mon, Wed and Fri at 09:00'],
      [[week([0, 6], ['11:00'])], 'At weekends at 11:00'],
      [[week([2], ['08:15'])], 'On Tuesdays at 08:15'],
      [[week([1], ['10:00'], 2)], 'Every 2 weeks on Monday at 10:00'],
      [[{ repeat: 'month', on: { date: 15 }, times: ['10:00'] }], 'Every month on the 15th at 10:00'],
      [[{ repeat: 'month', on: { date: 'last' }, times: ['10:00'] }], 'Every month on the last day at 10:00'],
      [[{ repeat: 'month', on: { nth: 1, weekday: 1 }, times: ['10:00'] }], 'Every month on the first Monday at 10:00'],
      [[{ repeat: 'month', on: { nth: -1, weekday: 1 }, times: ['10:00'] }], 'Every month on the last Monday at 10:00'],
      [[week(WD, ['09:00', '13:00', '17:30'])], 'On weekdays at 09:00, 13:00 and 17:30'],
      [[week([1, 3], ['10:00']), week([5], ['15:00'])], 'On Mon and Wed at 10:00 and Fridays at 15:00'],
      [[{ repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: [...ALL] }], 'Every 2 hours'],
      [[{ repeat: 'interval', unit: 'minute', every: 15, from: '00:00', to: '23:59', days: [...ALL] }], 'Every 15 minutes'],
      [
        [{ repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [...WD] }],
        'Every 30 minutes from 09:00 to 18:00 on weekdays',
      ],
      [[{ repeat: 'cron', cron: '0 9 1-7 * 1' }], 'By cron 0 9 1-7 * 1'],
    ]
    for (const [rules, text] of cases) expect(en(v(rules))).toBe(text + Z)
  })

  it('en: start, end, count, skip, source, no schedule, UTC', () => {
    expect(
      en(v([week([1], ['10:00', '15:00'], 2)], { start: '2026-12-14', end: { until: '2027-03-01' }, skip: ['2026-12-28'] })),
    ).toBe('Every 2 weeks on Monday at 10:00 and 15:00, from 14 Dec, until 1 Mar 2027, except 28 Dec' + Z)
    expect(en(v([week(WD, ['10:00'])], { end: { count: 1 } }))).toBe('On weekdays at 10:00, once' + Z)
    expect(en(v([week(WD, ['10:00'])], { end: { count: 10 } }))).toBe('On weekdays at 10:00, 10 times' + Z)
    expect(en(v([week(WD, ['10:00'])], { skip: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'] }))).toBe(
      'On weekdays at 10:00, except 4 dates' + Z,
    )
    expect(en(v([week(WD, ['10:00'])]), { source: 'Google Calendar' })).toBe('On weekdays at 10:00' + Z + ' · from Google Calendar')
    expect(en(v([week(WD, ['10:00'])], { timeZone: 'UTC' }))).toBe('On weekdays at 10:00 · UTC')
    expect(en(null)).toBe('No schedule')
  })

  it('time zone label follows the zone and DST', () => {
    const value = v([week(WD, ['10:00'])])
    expect(en(value, { now: new Date('2027-06-07T00:00:00Z') })).toBe('On weekdays at 10:00 · Kyiv (Europe/Kyiv), UTC+03:00')
    expect(en({ ...value, timeZone: 'America/New_York' })).toBe('On weekdays at 10:00 · New York (America/New_York), UTC-05:00')
    expect(en({ ...value, timeZone: 'Asia/Kolkata' })).toBe('On weekdays at 10:00 · Kolkata (Asia/Kolkata), UTC+05:30')
  })

  it('uk: every case', () => {
    const cases: [TScheduleRule[], string][] = [
      [[week(ALL, ['09:00'])], 'Щодня о 09:00'],
      [[week(WD, ['10:00'])], 'По буднях о 10:00'],
      [[week([1, 3, 5], ['09:00'])], 'У пн, ср і пт о 09:00'],
      [[week([0, 6], ['11:00'])], 'По вихідних об 11:00'],
      [[week([2], ['08:15'])], 'У вівторок о 08:15'],
      [[week([5], ['08:15'])], 'У пʼятницю о 08:15'],
      [[week([1], ['10:00'], 2)], 'Кожні 2 тижні в понеділок о 10:00'],
      [[week([1], ['10:00'], 5)], 'Кожні 5 тижнів в понеділок о 10:00'],
      [[{ repeat: 'month', on: { date: 15 }, times: ['10:00'] }], 'Щомісяця 15-го о 10:00'],
      [[{ repeat: 'month', on: { date: 'last' }, times: ['10:00'] }], 'Щомісяця в останній день о 10:00'],
      [[{ repeat: 'month', on: { nth: 1, weekday: 1 }, times: ['10:00'] }], 'Щомісяця в перший понеділок о 10:00'],
      [[{ repeat: 'month', on: { nth: -1, weekday: 5 }, times: ['10:00'] }], 'Щомісяця в останню пʼятницю о 10:00'],
      [[week(WD, ['09:00', '13:00', '17:30'])], 'По буднях о 09:00, 13:00 і 17:30'],
      [[week([1, 3], ['10:00']), week([5], ['15:00'])], 'У пн і ср о 10:00, у пʼятницю о 15:00'],
      [[{ repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: [...ALL] }], 'Кожні 2 год'],
      [
        [{ repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [...WD] }],
        'Кожні 30 хв з 09:00 до 18:00 по буднях',
      ],
      [[{ repeat: 'cron', cron: '0 9 1-7 * 1' }], 'За cron 0 9 1-7 * 1'],
    ]
    for (const [rules, text] of cases) expect(uk(v(rules))).toBe(text + ZUK)
    expect(uk(v([week(WD, ['10:00'])], { end: { count: 1 } }))).toBe('По буднях о 10:00, 1 раз' + ZUK)
    expect(uk(v([week(WD, ['10:00'])], { end: { count: 3 } }))).toBe('По буднях о 10:00, 3 рази' + ZUK)
    expect(uk(v([week(WD, ['10:00'])], { end: { count: 5 } }))).toBe('По буднях о 10:00, 5 разів' + ZUK)
    expect(uk(null)).toBe('Без розкладу')
  })

  it('uk: a long sentence keeps every part', () => {
    const text = uk(
      v(
        [
          week([1, 3], ['09:00', '13:00', '17:30']),
          week([5], ['15:00']),
          { repeat: 'month', on: { nth: -1, weekday: 5 }, times: ['18:00'] },
          { repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [6] },
        ],
        { start: '2026-12-14', end: { until: '2027-03-01' }, skip: ['2026-12-25', '2027-01-01'] },
      ),
      { source: 'Google Календар' },
    )
    expect(text).toBe(
      'У пн і ср о 09:00, 13:00 і 17:30, у пʼятницю о 15:00, щомісяця в останню пʼятницю о 18:00' +
        ', кожні 30 хв з 09:00 до 18:00 в суботу, з 14 груд., до 1 бер. 2027 р., крім 25 груд. і 1 січ. 2027 р.' +
        ZUK +
        ' · з Google Календар',
    )
  })

  it('segments: the first token is capitalised, every editable part is a token', () => {
    const segs = sentenceSegments(v([week([1, 3], ['10:00'])], { start: '2026-12-14', end: { count: 3 }, skip: ['2026-12-28'] }), messagesEn, { now })
    const tokens = segs.filter((s) => s.kind === 'token')
    expect(tokens.map((s) => s.part)).toEqual(['days', 'time', 'start', 'end', 'skip', 'timeZone'])
    expect(tokens.map((s) => s.key)).toEqual(['days:0', 'time:0:0', 'start', 'end', 'skip', 'timeZone'])
    expect(tokens[0]!.text).toBe('On Mon and Wed')
    expect(sentenceSegments(null, messagesEn)).toEqual([{ kind: 'text', text: 'No schedule' }])
  })
})
