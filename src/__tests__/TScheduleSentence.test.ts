import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { render, fireEvent, cleanup } from '@testing-library/vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import TScheduleSentence from '../components/TScheduleSentence.vue'
import type { TScheduleValue } from '../components/schedule/schedule'
import { describeSchedule } from '../components/schedule/sentence'
import { fromCrons, toCrons } from '../components/schedule/schedule'
import { messagesEn } from '../components/schedule/messages'

const KYIV = 'Europe/Kyiv'
const NOW = new Date('2026-12-07T08:00:00Z') // Monday, 10:00 in Kyiv (UTC+02:00)
const weekdays = (extra: Partial<TScheduleValue> = {}): TScheduleValue => ({
  rules: [{ repeat: 'week', every: 1, days: [1, 2, 3, 4, 5], times: ['10:00'] }],
  timeZone: KYIV,
  ...extra,
})
const tick = () => new Promise((resolve) => setTimeout(resolve))
const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

function mount(props: Record<string, unknown> = {}) {
  const emitted: (TScheduleValue | null)[] = []
  const utils = render(TScheduleSentence, {
    props: {
      modelValue: weekdays(),
      'onUpdate:modelValue': (v: TScheduleValue | null) => emitted.push(v),
      ...props,
    },
    attachTo: document.body,
  } as Parameters<typeof render>[1])
  const last = () => emitted.at(-1)
  /** v-model: feed the last emitted value back. */
  const sync = async () => {
    await utils.rerender({ modelValue: last() })
    await nextTick()
  }
  return { ...utils, emitted, last, sync }
}

const token = (key: string) => document.querySelector<HTMLButtonElement>(`[data-key="${key}"]`)!
const pop = () => document.querySelector<HTMLElement>('.t-dropdown-panel .t-sched__pop')!
const buttonIn = (el: ParentNode, text: string) =>
  [...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text)!
const sentence = (el: Element) => el.querySelector('.t-sched__sentence')!.textContent!.replace(/\s+/g, ' ').trim()

async function openToken(key: string) {
  await fireEvent.click(token(key))
  await nextTick()
  await tick()
  return pop()
}

async function typeAndEnter(input: HTMLInputElement, text: string) {
  await fireEvent.update(input, text)
  await fireEvent.keyDown(input, { key: 'Enter' })
  await nextTick()
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
  cleanup()
  document.body.innerHTML = ''
})

describe('TScheduleSentence', () => {
  describe('sentence', () => {
    it('renders the sentence with the editable parts as buttons', () => {
      const { container } = mount()
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe('On weekdays at 10:00 · Kyiv (Europe/Kyiv), UTC+02:00')
      expect(sentence(container)).toContain('On weekdays at 10:00 · Kyiv, UTC+2')
      const keys = [...container.querySelectorAll<HTMLElement>('.t-sched__token')].map((b) => b.dataset.key)
      expect(keys).toEqual(['repeat:0', 'time:0:0', 'timeZone'])
      for (const b of container.querySelectorAll<HTMLButtonElement>('.t-sched__token')) {
        expect(b.tagName).toBe('BUTTON')
        expect(b.type).toBe('button')
      }
    })

    it('renders each case of the sentence', () => {
      const cases: [TScheduleValue['rules'], string][] = [
        [[{ repeat: 'week', every: 1, days: [0, 1, 2, 3, 4, 5, 6], times: ['09:00'] }], 'Every day at 09:00'],
        [[{ repeat: 'week', every: 1, days: [1, 3, 5], times: ['09:00'] }], 'On Mon, Wed and Fri at 09:00'],
        [[{ repeat: 'week', every: 2, days: [1], times: ['10:00'] }], 'Every 2 weeks on Monday at 10:00'],
        [[{ repeat: 'month', on: { date: 15 }, times: ['10:00'] }], 'Every month on the 15th at 10:00'],
        [[{ repeat: 'month', on: { nth: -1, weekday: 1 }, times: ['10:00'] }], 'Every month on the last Monday at 10:00'],
        [
          [{ repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [1, 2, 3, 4, 5] }],
          'Every 30 minutes from 09:00 to 18:00 on weekdays',
        ],
        [[{ repeat: 'cron', cron: '0 9 1-7 * 1' }], 'By cron 0 9 1-7 * 1'],
      ]
      for (const [rules, text] of cases) {
        const { container, unmount } = mount({ modelValue: { rules, timeZone: KYIV } })
        expect(container.querySelector('.t-sched__sr')!.textContent).toBe(`${text} · Kyiv (Europe/Kyiv), UTC+02:00`)
        unmount()
      }
    })

    it('a value with no sentence form shows the raw cron as a token', () => {
      mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 9 * 1 *' }], timeZone: KYIV } })
      expect(token('repeat:0').textContent!.trim()).toBe('By cron')
      expect(token('cron:0').textContent!.trim()).toBe('0 9 * 1 *')
      expect(token('cron:0').getAttribute('aria-label')).toBe('Cron expression: 0 9 * 1 *')
    })

    it('start, end and skipped dates are tokens', () => {
      const { container } = mount({ modelValue: weekdays({ start: '2026-12-14', end: { count: 3 }, skip: ['2026-12-28'] }) })
      expect(sentence(container)).toContain('On weekdays at 10:00, from 14 Dec, 3 times, except 28 Dec · Kyiv')
      expect(token('start').getAttribute('aria-label')).toBe('Start: from 14 Dec')
      expect(token('end').getAttribute('aria-label')).toBe('End: 3 times')
      expect(token('skip').getAttribute('aria-label')).toBe('Skipped dates: except 28 Dec')
    })

    it('the zone label follows DST', () => {
      vi.setSystemTime(new Date('2027-06-07T08:00:00Z'))
      const { container } = mount()
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe('On weekdays at 10:00 · Kyiv (Europe/Kyiv), UTC+03:00')
    })

    it('uk locale renders the Ukrainian sentence and labels', () => {
      const { container } = mount({ locale: 'uk' })
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe('По буднях о 10:00 · Київ (Europe/Kyiv), UTC+02:00')
      expect(container.querySelector('.t-sched')!.getAttribute('aria-label')).toBe('Розклад')
      expect(token('repeat:0').getAttribute('aria-label')).toBe('Повтор: По буднях')
      expect(token('add').getAttribute('aria-label')).toBe('Додати до розкладу')
    })

    it('uk: the calendar has Ukrainian days, months and arrows', async () => {
      mount({ locale: 'uk', modelValue: { rules: [{ repeat: 'week', every: 1, days: [1], times: ['09:00'] }], timeZone: KYIV, start: '2026-12-14' } })
      const p = await openToken('start')
      expect(p.querySelector('.t-date-picker__title')!.textContent).toContain('Грудень')
      expect([...p.querySelectorAll('.t-date-picker__weekday')].map((d) => d.textContent!.trim())).toEqual(['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'])
      expect([...p.querySelectorAll('.t-date-picker__nav')].map((b) => b.getAttribute('aria-label'))).toEqual(['Назад', 'Далі'])
    })

    it('uk: a long sentence renders every part', () => {
      const { container } = mount({
        locale: 'uk',
        source: 'Google Календар',
        modelValue: {
          rules: [
            { repeat: 'week', every: 1, days: [1, 3], times: ['09:00', '13:00', '17:30'] },
            { repeat: 'week', every: 1, days: [5], times: ['15:00'] },
            { repeat: 'month', on: { nth: -1, weekday: 5 }, times: ['18:00'] },
            { repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [6] },
          ],
          timeZone: KYIV,
          start: '2026-12-14',
          end: { until: '2027-03-01' },
          skip: ['2026-12-25', '2027-01-01'],
        },
      })
      const text =
        'У пн і ср о 09:00, 13:00 і 17:30, у пʼятницю о 15:00, щомісяця в останню пʼятницю о 18:00' +
        ', кожні 30 хв з 09:00 до 18:00 в суботу, з 14 груд., до 1 бер. 2027 р., крім 25 груд. і 1 січ. 2027 р.'
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe(`${text} · Київ (Europe/Kyiv), UTC+02:00 · з Google Календар`)
      expect(sentence(container)).toBe(`${text} · Київ, UTC+2 · з Google Календар +`)
      expect(container.querySelectorAll('.t-sched__token').length).toBe(16)
    })

    it('messages override the texts of the locale', () => {
      const { container } = mount({ messages: { onWeekdays: 'on workdays' } })
      expect(container.querySelector('.t-sched__sr')!.textContent).toMatch(/^On workdays at 10:00/)
    })

    it('zoneName gives the city name', () => {
      const { container } = mount({ zoneName: (id: string) => (id === KYIV ? 'Kiev city' : undefined) })
      expect(container.querySelector('.t-sched__sr')!.textContent).toContain('Kiev city (Europe/Kyiv), UTC+02:00')
    })

    it('updates when the model changes from outside', async () => {
      const { container, rerender } = mount()
      await rerender({ modelValue: weekdays({ timeZone: 'UTC' }) })
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe('On weekdays at 10:00 · UTC')
    })
  })

  describe('states', () => {
    it('readonly (external calendar event) renders plain text and shows the source', () => {
      const { container } = mount({ readonly: true, source: 'Google Calendar' })
      expect(container.querySelectorAll('button').length).toBe(0)
      expect(container.querySelector('.t-sched')!.classList.contains('is-readonly')).toBe(true)
      expect(container.querySelector('.t-sched__value[data-part="repeat"]')!.textContent).toBe('On weekdays')
      expect(sentence(container)).toBe('On weekdays at 10:00 · Kyiv, UTC+2 · from Google Calendar')
    })

    it('readonly + optional: no add / remove buttons', () => {
      const { container } = mount({ readonly: true, optional: true, modelValue: null })
      expect(container.querySelectorAll('button').length).toBe(0)
      expect(sentence(container)).toBe('No schedule')
    })

    it('disabled disables every button and opens nothing', async () => {
      const { container, emitted } = mount({ disabled: true, optional: true })
      expect(container.querySelector('.t-sched')!.getAttribute('aria-disabled')).toBe('true')
      const buttons = container.querySelectorAll<HTMLButtonElement>('button')
      expect(buttons.length).toBeGreaterThan(0)
      buttons.forEach((b) => expect(b.disabled).toBe(true))
      await fireEvent.click(token('repeat:0'))
      await nextTick()
      expect(document.querySelector('.t-dropdown-panel')).toBeNull()
      expect(emitted).toEqual([])
    })

    it('optional: null shows "No schedule" and "Add schedule" emits a default value', async () => {
      const { container, last } = mount({ modelValue: null, optional: true, defaultTimeZone: KYIV })
      expect(container.querySelector('.t-sched__sentence')!.textContent).toBe('No scheduleAdd schedule')
      expect(container.querySelector('.t-sched__token')).toBeNull()
      await fireEvent.click(buttonIn(container, 'Add schedule'))
      expect(last()).toEqual(weekdays())
    })

    it('optional: remove emits null, "Add schedule" brings the last schedule back', async () => {
      const value = weekdays({ rules: [{ repeat: 'week', every: 1, days: [2], times: ['08:15'] }] })
      const { container, last, sync } = mount({ optional: true, modelValue: value })
      await fireEvent.click(container.querySelector('[aria-label="Remove schedule"]')!)
      expect(last()).toBeNull()
      await sync()
      await fireEvent.click(buttonIn(container, 'Add schedule'))
      expect(last()).toEqual(value)
    })

    it('not optional: no remove button', () => {
      const { container } = mount()
      expect(container.querySelector('[aria-label="Remove schedule"]')).toBeNull()
    })

    it('error: a string is shown under the sentence', () => {
      const { container } = mount({ error: 'Pick at least one day' })
      expect(container.querySelector('.t-sched')!.classList.contains('is-error')).toBe(true)
      expect(container.querySelector('.t-sched__error')!.textContent!.trim()).toBe('Pick at least one day')
    })

    it('error: true marks the state without text', () => {
      const { container } = mount({ error: true })
      expect(container.querySelector('.t-sched')!.classList.contains('is-error')).toBe(true)
      expect(container.querySelector('.t-sched__error')).toBeNull()
    })
  })

  describe('v-model', () => {
    it('repeat: every option maps to its rule', async () => {
      const cases: [string, unknown][] = [
        ['Every day', { repeat: 'week', every: 1, days: [0, 1, 2, 3, 4, 5, 6], times: ['10:00'] }],
        ['Every week', { repeat: 'week', every: 1, days: [1], times: ['10:00'] }],
        ['Every month', { repeat: 'month', on: { date: 1 }, times: ['10:00'] }],
        ['Every N hours', { repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: [1, 2, 3, 4, 5] }],
        ['Every N minutes', { repeat: 'interval', unit: 'minute', every: 30, from: '00:00', to: '23:59', days: [1, 2, 3, 4, 5] }],
        ['Cron expression', { repeat: 'cron', cron: '0 10 * * 1-5' }],
      ]
      for (const [label, rule] of cases) {
        const { last, unmount } = mount()
        const p = await openToken('repeat:0')
        await fireEvent.click(buttonIn(p, label))
        expect(last()!.rules, label).toEqual([rule])
        unmount()
        document.body.innerHTML = ''
      }
    })

    it('repeat: "Every N weeks" sets 2 weeks and a start date (the anchor week)', async () => {
      const { last } = mount()
      const p = await openToken('repeat:0')
      await fireEvent.click(buttonIn(p, 'Every N weeks'))
      expect(last()).toEqual(weekdays({ rules: [{ repeat: 'week', every: 2, days: [1], times: ['10:00'] }], start: '2026-12-07' }))
    })

    it('repeat: the N of "Every N weeks" is clamped to 2–52', async () => {
      const { last } = mount({
        modelValue: weekdays({ rules: [{ repeat: 'week', every: 2, days: [1], times: ['10:00'] }], start: '2026-12-07' }),
      })
      const p = await openToken('repeat:0')
      const input = p.querySelector<HTMLInputElement>('input[type="number"]')!
      await fireEvent.update(input, '3')
      expect(last()!.rules[0]).toMatchObject({ every: 3 })
      await fireEvent.update(input, '99')
      expect(last()!.rules[0]).toMatchObject({ every: 52 })
    })

    it('repeat: the same option emits nothing', async () => {
      const { emitted } = mount()
      const p = await openToken('repeat:0')
      await fireEvent.click(buttonIn(p, 'On weekdays'))
      expect(emitted).toEqual([])
    })

    it('days: toggling a day emits sorted days; the last day cannot be removed', async () => {
      const { last, sync, emitted } = mount({
        modelValue: { rules: [{ repeat: 'week', every: 1, days: [3, 1], times: ['10:00'] }], timeZone: KYIV },
      })
      expect(token('days:0').textContent!.trim()).toBe('On Mon and Wed')
      let p = await openToken('days:0')
      await fireEvent.click(buttonIn(p, 'Sun'))
      expect(last()!.rules[0]).toMatchObject({ days: [0, 1, 3] })
      await fireEvent.click(buttonIn(p, 'Mon'))
      expect(last()!.rules[0]).toMatchObject({ days: [3] })
      await sync()
      p = pop()
      const count = emitted.length
      await fireEvent.click(buttonIn(p, 'Wed'))
      expect(emitted.length).toBe(count)
    })

    it('month day: date, last day, first / last weekday', async () => {
      const month = { repeat: 'month', on: { date: 15 }, times: ['10:00'] } as const
      const { last, sync } = mount({ modelValue: { rules: [month], timeZone: KYIV } })
      let p = await openToken('monthDay:0')
      await fireEvent.update(p.querySelector<HTMLInputElement>('input[type="number"]')!, '31')
      expect(last()!.rules[0]).toEqual({ ...month, on: { date: 31 } })
      await fireEvent.click(buttonIn(p, 'Last day'))
      expect(last()!.rules[0]).toEqual({ ...month, on: { date: 'last' } })
      await sync()
      p = pop()
      await fireEvent.click(buttonIn(p, 'Weekday'))
      expect(last()!.rules[0]).toEqual({ ...month, on: { nth: 1, weekday: 1 } })
      await sync()
      p = pop()
      await fireEvent.click(buttonIn(p, 'last'))
      expect(last()!.rules[0]).toEqual({ ...month, on: { nth: -1, weekday: 1 } })
    })

    it('time: typing a time and Enter emits it', async () => {
      const { last } = mount()
      const p = await openToken('time:0:0')
      await typeAndEnter(p.querySelector('input')!, '9:05')
      expect(last()!.rules[0]).toMatchObject({ times: ['09:05'] })
    })

    it('time: an invalid time shows the error and emits nothing', async () => {
      const { emitted } = mount()
      const p = await openToken('time:0:0')
      await typeAndEnter(p.querySelector('input')!, '25:99')
      expect(emitted).toEqual([])
      expect(p.textContent).toContain('Use HH:mm, 00:00–23:59')
      expect(p.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
    })

    it('time: remove a time of several', async () => {
      const { last } = mount({ modelValue: weekdays({ rules: [{ repeat: 'week', every: 1, days: [1, 2, 3, 4, 5], times: ['10:00', '15:00'] }] }) })
      const p = await openToken('time:0:1')
      await fireEvent.click(buttonIn(p, 'Remove'))
      expect(last()!.rules[0]).toMatchObject({ times: ['10:00'] })
    })

    it('window: from / to of an interval; an inverted window is an error', async () => {
      const every30 = { repeat: 'interval', unit: 'minute', every: 30, from: '09:00', to: '18:00', days: [1, 2, 3, 4, 5] } as const
      const { last, emitted } = mount({ modelValue: { rules: [every30], timeZone: KYIV } })
      const p = await openToken('window:0')
      const [from, to] = p.querySelectorAll<HTMLInputElement>('input')
      await fireEvent.update(from!, '08:00')
      await typeAndEnter(to!, '17:00')
      expect(last()!.rules[0]).toEqual({ ...every30, from: '08:00', to: '17:00' })
      const count = emitted.length
      await typeAndEnter(to!, '07:00')
      expect(emitted.length).toBe(count)
      expect(p.querySelector('[role="alert"]')!.textContent).toContain('Use HH:mm')
      await fireEvent.click(buttonIn(p, 'All day'))
      expect(last()!.rules[0]).toEqual({ ...every30, from: '00:00', to: '23:59' })
    })

    it('cron: a cron with a sentence form becomes a rule', async () => {
      const { last } = mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 10 1-7 * 1' }], timeZone: KYIV } })
      const p = await openToken('cron:0')
      await typeAndEnter(p.querySelector('input')!, '0 9 * * 1-5')
      expect(last()!.rules).toEqual([{ repeat: 'week', every: 1, days: [1, 2, 3, 4, 5], times: ['09:00'] }])
    })

    it('cron: a cron with no sentence form stays a cron rule', async () => {
      const { last } = mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 10 1-7 * 1' }], timeZone: KYIV } })
      const p = await openToken('cron:0')
      await typeAndEnter(p.querySelector('input')!, '0  9  *  1  *')
      expect(last()!.rules).toEqual([{ repeat: 'cron', cron: '0 9 * 1 *' }])
    })

    it('cron: an invalid cron shows the error', async () => {
      const { emitted } = mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 10 1-7 * 1' }], timeZone: KYIV } })
      const p = await openToken('cron:0')
      await typeAndEnter(p.querySelector('input')!, 'not a cron')
      expect(emitted).toEqual([])
      expect(p.textContent).toContain('Not a 5-field cron expression')
      expect(p.querySelector('input')!.getAttribute('aria-invalid')).toBe('true')
    })

    it('add: another time, other days, start, end, skip', async () => {
      const { container, last, sync } = mount()
      const add = async (label: string) => {
        const p = await openToken('add')
        await fireEvent.click(buttonIn(p, label))
        await sync()
      }
      await add('Another time')
      expect(last()!.rules).toEqual([{ repeat: 'week', every: 1, days: [1, 2, 3, 4, 5], times: ['10:00', '11:00'] }])
      await add('Other days with their own time')
      expect(last()!.rules[1]).toEqual({ repeat: 'week', every: 1, days: [6], times: ['15:00'] })
      await add('Start date')
      expect(last()!.start).toBe('2026-12-07')
      await add('End')
      expect(last()!.end).toEqual({ until: '2027-03-07' })
      await add('Skip dates')
      // The date of the next run: today's 10:00 is now.
      expect(last()!.skip).toEqual(['2026-12-07'])
      const p = await openToken('add')
      expect([...p.querySelectorAll('button')].map((b) => b.textContent!.trim())).toEqual([
        'Another time',
        'Other days with their own time',
      ])
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe(
        'On weekdays at 10:00 and 11:00 and Saturdays at 15:00, from 7 Dec, until 7 Mar 2027, except 7 Dec · Kyiv (Europe/Kyiv), UTC+02:00',
      )
    })

    it('add: a time window and days for an all-day interval', async () => {
      const every2h = { repeat: 'interval', unit: 'hour', every: 2, from: '00:00', to: '23:59', days: [0, 1, 2, 3, 4, 5, 6] } as const
      const { last, sync } = mount({ modelValue: { rules: [every2h], timeZone: KYIV } })
      let p = await openToken('add')
      await fireEvent.click(buttonIn(p, 'Only between hours'))
      expect(last()!.rules[0]).toEqual({ ...every2h, from: '09:00', to: '18:00' })
      await sync()
      p = await openToken('add')
      await fireEvent.click(buttonIn(p, 'Only on some days'))
      expect(last()!.rules[0]).toEqual({ ...every2h, from: '09:00', to: '18:00', days: [1, 2, 3, 4, 5] })
    })

    it('end: switch to a count sets the count and keeps a start', async () => {
      const { last } = mount({ modelValue: weekdays({ end: { until: '2027-03-01' } }) })
      const p = await openToken('end')
      await fireEvent.click(buttonIn(p, 'After'))
      expect(last()).toEqual(weekdays({ end: { count: 10 }, start: '2026-12-07' }))
    })

    it('start / end: remove drops the field', async () => {
      const { last, sync } = mount({ modelValue: weekdays({ start: '2026-12-14', end: { until: '2027-03-01' } }) })
      let p = await openToken('start')
      await fireEvent.click(buttonIn(p, 'Remove'))
      expect(last()).toEqual(weekdays({ end: { until: '2027-03-01' } }))
      await sync()
      p = await openToken('end')
      await fireEvent.click(buttonIn(p, 'Remove'))
      expect(last()).toEqual(weekdays())
    })

    it('rule: remove one of several rules', async () => {
      const { last } = mount({
        modelValue: weekdays({
          rules: [
            { repeat: 'week', every: 1, days: [1, 3], times: ['10:00'] },
            { repeat: 'week', every: 1, days: [5], times: ['15:00'] },
          ],
        }),
      })
      const p = await openToken('days:1')
      await fireEvent.click(buttonIn(p, 'Remove this part'))
      expect(last()!.rules).toEqual([{ repeat: 'week', every: 1, days: [1, 3], times: ['10:00'] }])
    })

    it('time zone: search filters, Enter selects, the sentence follows', async () => {
      const { container, last, sync } = mount({ timeZones: [KYIV, 'Europe/London', 'America/New_York'] })
      const p = await openToken('timeZone')
      expect(p.querySelectorAll('[role="option"]').length).toBe(3)
      const input = p.querySelector('input')!
      await fireEvent.update(input, 'lond')
      await nextTick()
      const options = p.querySelectorAll('[role="option"]')
      expect(options.length).toBe(1)
      expect(options[0]!.textContent!.trim()).toBe('London (Europe/London), UTC')
      await fireEvent.keyDown(input, { key: 'Enter' })
      expect(last()).toEqual(weekdays({ timeZone: 'Europe/London' }))
      await sync()
      expect(container.querySelector('.t-sched__sr')!.textContent).toBe('On weekdays at 10:00 · London (Europe/London), UTC')
    })

    it('time zone: search by offset; nothing found', async () => {
      mount({ timeZones: [KYIV, 'Europe/London', 'America/New_York'] })
      const p = await openToken('timeZone')
      const input = p.querySelector('input')!
      await fireEvent.update(input, 'utc-05')
      await nextTick()
      expect([...p.querySelectorAll('[role="option"]')].map((o) => o.textContent!.trim())).toEqual([
        'New York (America/New_York), UTC-05:00',
      ])
      await fireEvent.update(input, 'zzz')
      await nextTick()
      expect(p.querySelectorAll('[role="option"]').length).toBe(0)
      expect(p.textContent).toContain('Nothing found')
    })
  })

  describe('keyboard and ARIA', () => {
    it('the root is a labelled group described by the full sentence', () => {
      const { container } = mount({ source: 'Google Calendar' })
      const root = container.querySelector<HTMLElement>('.t-sched')!
      expect(root.getAttribute('role')).toBe('group')
      expect(root.getAttribute('aria-label')).toBe('Schedule')
      const summary = document.getElementById(root.getAttribute('aria-describedby')!.split(' ')[0]!)!
      expect(summary.textContent).toBe(describeSchedule(weekdays(), messagesEn, { source: 'Google Calendar' }))
    })

    it('tokens: label "Part: value", dialog popup, expanded state, controls', async () => {
      mount()
      const repeat = token('repeat:0')
      expect(repeat.getAttribute('aria-label')).toBe('Repeat: On weekdays')
      expect(token('time:0:0').getAttribute('aria-label')).toBe('Time: 10:00')
      expect(token('timeZone').getAttribute('aria-label')).toBe('Time zone: Kyiv (Europe/Kyiv), UTC+02:00')
      expect(repeat.getAttribute('aria-haspopup')).toBe('dialog')
      expect(repeat.getAttribute('aria-expanded')).toBe('false')
      expect(repeat.hasAttribute('aria-controls')).toBe(false)
      expect(repeat.tabIndex).toBe(0)

      const p = await openToken('repeat:0')
      expect(repeat.getAttribute('aria-expanded')).toBe('true')
      expect(p.getAttribute('role')).toBe('dialog')
      expect(p.getAttribute('aria-label')).toBe('Repeat')
      expect(repeat.getAttribute('aria-controls')).toBe(p.id)
    })

    it('repeat popover: a radiogroup with the current option checked and focused', async () => {
      mount()
      const p = await openToken('repeat:0')
      await frame()
      const group = p.querySelector('[role="radiogroup"]')!
      expect(group.getAttribute('aria-label')).toBe('Repeat')
      const checked = [...group.querySelectorAll('[role="radio"][aria-checked="true"]')]
      expect(checked.map((b) => b.textContent!.trim())).toEqual(['On weekdays'])
      expect(document.activeElement).toBe(checked[0])
    })

    // Fixed: [data-autofocus] on a TInput focuses the input inside it.
    it('the time popover focuses its input', async () => {
      mount()
      const p = await openToken('time:0:0')
      await frame()
      expect(document.activeElement).toBe(p.querySelector('input'))
      expect(p.querySelector('input')!.getAttribute('aria-label')).toBe('Time')
    })

    it('Escape closes the popover and focus goes back to the token', async () => {
      mount()
      const p = await openToken('time:0:0')
      await frame()
      await fireEvent.keyDown(p.querySelector('input')!, { key: 'Escape' })
      await nextTick()
      await nextTick()
      expect(document.querySelector('.t-dropdown-panel')).toBeNull()
      expect(token('time:0:0').getAttribute('aria-expanded')).toBe('false')
      expect(document.activeElement).toBe(token('time:0:0'))
    })

    it('a second click on the token closes the popover', async () => {
      mount()
      await openToken('repeat:0')
      await fireEvent.click(token('repeat:0'))
      await nextTick()
      expect(document.querySelector('.t-dropdown-panel')).toBeNull()
      expect(token('repeat:0').getAttribute('aria-expanded')).toBe('false')
    })

    it('Tab stays inside the popover', async () => {
      mount()
      const p = await openToken('repeat:0')
      await frame()
      // Vue skips a bubbling event of the same millisecond in which the listener was attached.
      vi.setSystemTime(Date.now() + 10)
      // The radios are one Tab stop.
      const radio = p.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')!
      expect(p.querySelectorAll('[role="radio"][tabindex="0"]')).toHaveLength(1)
      const last = [...p.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])')].at(-1)!
      last.focus()
      const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      last.dispatchEvent(forward)
      expect(forward.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(radio)
      const back = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
      radio.dispatchEvent(back)
      expect(back.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(last)
    })

    it('arrows choose the repeat and the focus follows the options to the popover of the days and back', async () => {
      const model = ref<TScheduleValue | null>(weekdays())
      render(() => h(TScheduleSentence, { modelValue: model.value, 'onUpdate:modelValue': (v: TScheduleValue | null) => { model.value = v } }))
      await openToken('repeat:0')
      await frame()
      const press = async () => {
        vi.setSystemTime(Date.now() + 10)
        await fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
        for (let k = 0; k < 6; k++) await frame()
        return [document.activeElement!.getAttribute('role'), document.activeElement!.textContent!.trim()]
      }
      expect(await press()).toEqual(['radio', 'Every week'])
      expect(document.activeElement!.closest('.t-sched__pop')!.getAttribute('aria-label')).toBe('Days')
      expect(await press()).toEqual(['radio', 'Every N weeks'])
      expect(await press()).toEqual(['radio', 'Every month'])
      expect(model.value!.rules[0]!.repeat).toBe('month')
    })

    it('time zone: combobox + listbox, arrows move the active option', async () => {
      const { last } = mount({ timeZones: ['UTC', 'Europe/London', KYIV] })
      const p = await openToken('timeZone')
      const input = p.querySelector<HTMLInputElement>('input')!
      const list = p.querySelector('[role="listbox"]')!
      expect(input.getAttribute('role')).toBe('combobox')
      expect(input.getAttribute('aria-controls')).toBe(list.id)
      expect(list.getAttribute('aria-label')).toBe('Time zone')
      const options = [...list.querySelectorAll('[role="option"]')]
      expect(options.map((o) => o.textContent!.trim())).toEqual([
        'UTC',
        'London (Europe/London), UTC',
        'Kyiv (Europe/Kyiv), UTC+02:00',
      ])
      // The current zone is selected and active.
      expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true'])
      expect(input.getAttribute('aria-activedescendant')).toBe(options[2]!.id)
      await fireEvent.keyDown(input, { key: 'ArrowDown' })
      expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id)
      await fireEvent.keyDown(input, { key: 'ArrowUp' })
      await fireEvent.keyDown(input, { key: 'ArrowUp' })
      expect(input.getAttribute('aria-activedescendant')).toBe(options[1]!.id)
      await fireEvent.keyDown(input, { key: 'Enter' })
      expect(last()!.timeZone).toBe('Europe/London')
    })

    it('the cron input is described by the field hint', async () => {
      mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 9 * 1 *' }], timeZone: KYIV } })
      const p = await openToken('cron:0')
      const input = p.querySelector('input')!
      expect(document.getElementById(input.getAttribute('aria-describedby')!)!.textContent!.trim()).toBe(
        'minute hour day month weekday',
      )
    })

    it('"Add schedule" focuses the first token', async () => {
      const Host = defineComponent({
        setup() {
          const model = ref<TScheduleValue | null>(null)
          return () =>
            h(TScheduleSentence, {
              modelValue: model.value,
              'onUpdate:modelValue': (v: TScheduleValue | null) => (model.value = v),
              optional: true,
              defaultTimeZone: KYIV,
            })
        },
      })
      const { container } = render(Host, { attachTo: document.body } as Parameters<typeof render>[1])
      await fireEvent.click(buttonIn(container, 'Add schedule'))
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(token('repeat:0'))
    })

    // Fixed: a polite live region reads the new sentence after an edit.
    it('announces the changed sentence in a polite live region', async () => {
      const { container, sync } = mount()
      const p = await openToken('repeat:0')
      await fireEvent.click(buttonIn(p, 'Every day'))
      await sync()
      const live = container.querySelector('[aria-live="polite"], [role="status"]')
      expect(live).not.toBeNull()
      expect(live!.textContent).toContain('Every day at 10:00')
    })
  })

  describe('next runs', () => {
    const icon = (el: Element) => el.querySelector<HTMLElement>('.t-sched__next')
    /** Hover the icon: the tooltip with the runs (teleported to body). */
    async function hoverRuns(el: Element) {
      await fireEvent.mouseEnter(icon(el)!.querySelector('.t-tooltip')!)
      await nextTick()
      await nextTick()
      await tick()
      return [...document.querySelectorAll('.t-tooltip__popup time')]
    }
    const describedBy = (el: Element) =>
      el
        .querySelector('.t-sched')!
        .getAttribute('aria-describedby')!
        .split(' ')
        .map((id) => document.getElementById(id)!.textContent)

    it("modes: 'text' is a muted hint with the next run, 'icon' a plain icon, 'auto' both (CSS picks by width)", () => {
      const text = icon(mount({ nextRuns: 'text' }).container)!
      expect(text.classList.contains('t-sched__next--text')).toBe(true)
      expect(text.querySelector('.t-sched__next-text')!.textContent).toBe('Next: Mon 7 Dec, 10:00')
      cleanup()
      expect(icon(mount({ nextRuns: 'text', locale: 'uk' }).container)!.querySelector('.t-sched__next-text')!.textContent).toMatch(
        /^Далі: .*10:00$/,
      )
      cleanup()
      expect(icon(mount({ nextRuns: 'icon' }).container)!.classList.contains('t-sched__next--icon')).toBe(true)
      cleanup()
      const auto = icon(mount().container)!
      expect(auto.classList.contains('t-sched__next--auto')).toBe(true)
      expect(auto.querySelector('.t-sched__next-text')).not.toBeNull()
      expect(auto.querySelector('.t-sched__next-icon')).not.toBeNull()
    })

    it("hovering the text ('text' mode) shows the runs too", async () => {
      const { container } = mount({ nextRuns: 'text' })
      expect(await hoverRuns(container)).toHaveLength(5)
    })

    it('a plain icon (not a button) at the right edge, after the sentence', () => {
      const { container } = mount()
      const el = icon(container)!
      expect(el.querySelector('button, [role="button"], [tabindex]')).toBeNull()
      expect(el.querySelector('[aria-hidden="true"]')).not.toBeNull()
      expect(el.parentElement!.classList.contains('t-sched__field')).toBe(true)
      expect(el.previousElementSibling!.classList.contains('t-sched__sentence')).toBe(true)
      expect(container.querySelector('.t-sched__sentence .t-sched__next')).toBeNull()
    })

    it('hovering the icon lists the next 5 runs in the schedule zone', async () => {
      const { container } = mount()
      const items = await hoverRuns(container)
      expect(items.map((t) => t.getAttribute('datetime'))).toEqual([
        '2026-12-07T08:00:00.000Z',
        '2026-12-08T08:00:00.000Z',
        '2026-12-09T08:00:00.000Z',
        '2026-12-10T08:00:00.000Z',
        '2026-12-11T08:00:00.000Z',
      ])
      expect(items[1]!.textContent).toBe('Tue 8 Dec, 10:00')
      expect(document.querySelector('.t-tooltip__popup')!.textContent).toContain('Next runs')
    })

    it('screen readers get the runs through aria-describedby', () => {
      const { container } = mount()
      const texts = describedBy(container)
      expect(texts[0]).toMatch(/^On weekdays at 10:00/)
      expect(texts[1]).toMatch(/^Next runs: Mon 7 Dec, 10:00; Tue 8 Dec, 10:00; .*Fri 11 Dec, 10:00$/)
    })

    it('uk: localized dates', async () => {
      const { container } = mount({ locale: 'uk' })
      expect(describedBy(container)[1]).toMatch(/^Наступні запуски: /)
      const items = await hoverRuns(container)
      expect(items[0]!.textContent).toMatch(/10:00/)
      expect(items[0]!.textContent).toMatch(/груд/)
    })

    it('honors start, end and skipped dates', async () => {
      const { container } = mount({
        modelValue: weekdays({ start: '2026-12-08', skip: ['2026-12-09'], end: { until: '2026-12-11' } }),
      })
      expect((await hoverRuns(container)).map((t) => t.getAttribute('datetime'))).toEqual([
        '2026-12-08T08:00:00.000Z',
        '2026-12-10T08:00:00.000Z',
        '2026-12-11T08:00:00.000Z',
      ])
    })

    it('a raw cron still shows its runs', async () => {
      const { container } = mount({ modelValue: { rules: [{ repeat: 'cron', cron: '0 9 1-7 * 1' }], timeZone: KYIV } })
      expect((await hoverRuns(container))[0]!.getAttribute('datetime')).toBe('2027-01-04T07:00:00.000Z')
    })

    it("hidden with no schedule, with no runs, when disabled or with nextRuns='none'; shown when readonly", () => {
      expect(icon(mount({ modelValue: null, optional: true }).container)).toBeNull()
      cleanup()
      expect(icon(mount({ modelValue: weekdays({ end: { until: '2026-12-01' } }) }).container)).toBeNull()
      cleanup()
      expect(icon(mount({ disabled: true }).container)).toBeNull()
      cleanup()
      const off = mount({ nextRuns: 'none' }).container
      expect(icon(off)).toBeNull()
      expect(describedBy(off)).toHaveLength(1)
      cleanup()
      expect(icon(mount({ readonly: true }).container)).not.toBeNull()
    })
  })

  describe('variant', () => {
    it("plain by default, 'input' frames the sentence", () => {
      expect(mount().container.querySelector('.t-sched')!.classList.contains('t-sched--plain')).toBe(true)
      cleanup()
      expect(mount({ variant: 'input' }).container.querySelector('.t-sched')!.classList.contains('t-sched--input')).toBe(true)
    })
  })

  describe('StandUp: Monday at 15:00; Wed–Fri at 11:00', () => {
    const standUp = (): TScheduleValue => ({
      rules: [
        { repeat: 'week', every: 1, days: [1], times: ['15:00'] },
        { repeat: 'week', every: 1, days: [3, 4, 5], times: ['11:00'] },
      ],
      timeZone: KYIV,
    })

    it('round-trips its crons and reads as one sentence in en and uk', () => {
      expect(toCrons(standUp()).crons).toEqual(['0 15 * * 1', '0 11 * * 3-5'])
      expect(fromCrons(['0 15 * * 1', '0 11 * * 3-5'], KYIV)).toEqual(standUp())
      expect(sentence(mount({ modelValue: standUp() }).container)).toBe('On Mondays at 15:00 and Wed–Fri at 11:00 · Kyiv, UTC+2 +')
      cleanup()
      expect(sentence(mount({ modelValue: standUp(), locale: 'uk' }).container)).toBe(
        'У понеділок о 15:00, у ср–пт об 11:00 · Київ, UTC+2 +',
      )
    })

    it('a time is changed in place', async () => {
      const { last } = mount({ modelValue: standUp() })
      const p = await openToken('time:1:0')
      await typeAndEnter(p.querySelector('input')!, '11:30')
      expect(last()!.rules[1]).toMatchObject({ days: [3, 4, 5], times: ['11:30'] })
    })

    it('a day picked in one group moves out of the other', async () => {
      const { last } = mount({ modelValue: standUp() })
      const p = await openToken('days:0')
      expect(p.querySelector('[role="radiogroup"]')).not.toBeNull() // the repeat options of the clause
      await fireEvent.click(buttonIn(p, 'Wed'))
      expect(last()!.rules).toEqual([
        { repeat: 'week', every: 1, days: [1, 3], times: ['15:00'] },
        { repeat: 'week', every: 1, days: [4, 5], times: ['11:00'] },
      ])
    })
  })
})
