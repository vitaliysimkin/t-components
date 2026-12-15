import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import TPeriodPill from '../components/TPeriodPill.vue'

const presets = [{ value: '7d', label: '7 days', days: 7 }, { value: 'all', label: 'All time' }]

async function mount(props: Record<string, unknown>) {
  const sent: unknown[] = []
  const r = render(TPeriodPill, { props: { presets, default: 'all', ...props, 'onUpdate:modelValue': (v: unknown) => sent.push(v) } as never })
  const pill = r.container.querySelector('.t-filter-pill')!
  await fireEvent.click(pill.querySelector('button')!)
  const day = (n: number) => [...document.querySelectorAll('.t-date-picker__cell:not(.t-date-picker__cell--other)')].find(x => x.textContent!.trim() === String(n))!
  const row = (name: string) => [...document.querySelectorAll('.t-menu__item')].find(x => x.textContent!.includes(name))!
  return { ...r, sent, pill, day, row }
}

describe('TPeriodPill', () => {
  it('a preset: sent and closed; the calendar shows its days; the default one has no accent', async () => {
    const p = await mount({ modelValue: { preset: '7d' } })
    expect(p.pill.textContent).toBe('Period:7 days')
    expect(p.pill.classList.contains('is-set')).toBe(true)
    expect(document.querySelectorAll('.t-date-picker__cell--range, .t-date-picker__cell--selected')).toHaveLength(7)
    await fireEvent.click(p.row('All time'))
    expect(p.sent).toEqual([{ preset: 'all' }])
    expect(document.querySelector('.t-period-pill')).toBeNull()
    await p.rerender({ modelValue: { preset: 'all' } } as never)
    expect(p.pill.classList.contains('is-set')).toBe(false)
  })

  it('the own period is sent after the second day, both days included', async () => {
    const p = await mount({ modelValue: { from: '2026-03-02', to: '2026-03-05' }, formatDate: (d: Date) => `d${d.getDate()}` })
    expect(p.pill.textContent).toBe('Period:d2 – d5')
    expect(p.row('Custom period').getAttribute('aria-checked')).toBe('true')
    await fireEvent.click(p.day(20))
    expect(p.sent).toEqual([])
    expect(p.pill.textContent).toBe('Period:d20 – …')
    await fireEvent.click(p.day(10))
    expect(p.sent).toEqual([{ from: '2026-03-10', to: '2026-03-20' }])
  })

  it('a value with a time shows only the day without `time`', async () => {
    const p = await mount({ modelValue: { from: '2026-03-02T10:15', to: '2026-03-05T11:20' } })
    expect(p.pill.textContent).toBe('Period:02.03.2026 – 05.03.2026')
    expect(document.querySelector('form')).toBeNull()
  })

  describe('time', () => {
    const timed = async (modelValue: unknown) => {
      const p = await mount({ modelValue, time: true, presets: [...presets, { value: '15m', label: '15 minutes' }] })
      const inputs = () => [...document.querySelectorAll<HTMLInputElement>('.t-period-pill__time input')]
      return {
        ...p, inputs,
        apply: () => document.querySelector<HTMLButtonElement>('.t-period-pill__time button')!,
        submit: () => fireEvent.submit(document.querySelector('form')!),
        type: async (from: string, to: string) => {
          await fireEvent.update(inputs()[0]!, from)
          await fireEvent.update(inputs()[1]!, to)
        },
      }
    }
    const march = { from: '2026-03-02', to: '2026-03-05' }

    it('the second day sends nothing, the button sends both ends with the time', async () => {
      const p = await timed(march)
      expect(p.inputs().map(x => x.value)).toEqual(['00:00', '23:59'])
      await fireEvent.click(p.day(10))
      expect(p.apply().disabled).toBe(true)
      await fireEvent.click(p.day(12))
      expect(p.sent).toEqual([])
      await p.type('9:05', '18:40')
      await fireEvent.focusOut(p.inputs()[0]!)
      expect(p.inputs()[0]!.value).toBe('09:05')
      expect(p.pill.textContent).toBe('Period:10.03.2026 09:05 – 12.03.2026 18:40')
      await fireEvent.click(p.apply())
      expect(p.sent).toEqual([{ from: '2026-03-10T09:05', to: '2026-03-12T18:40' }])
      expect(document.querySelector('.t-period-pill')).toBeNull()
    })

    it('one day: the start must not be after the end, the time must be real', async () => {
      const p = await timed({ from: '2026-03-02T10:15', to: '2026-03-02T11:20' })
      expect(p.pill.textContent).toBe('Period:02.03.2026 10:15 – 02.03.2026 11:20')
      expect(p.inputs().map(x => x.value)).toEqual(['10:15', '11:20'])
      await p.type('12:00', '11:20')
      expect(p.apply().disabled).toBe(true)
      await p.type('10:00', '25:00')
      expect(p.apply().disabled).toBe(true)
      expect(p.inputs().map(x => x.getAttribute('aria-invalid'))).toEqual([null, 'true'])
      await p.submit()
      expect(p.sent).toEqual([])
      await p.type('10:00', '10:00')
      await p.submit()
      expect(p.sent).toEqual([{ from: '2026-03-02T10:00', to: '2026-03-02T10:00' }])
    })

    it('Escape drops the draft and its time', async () => {
      const p = await timed(march)
      await fireEvent.click(p.day(10))
      await p.type('01:00', '02:00')
      await fireEvent.keyDown(p.inputs()[0]!, { key: 'Escape' })
      expect(document.querySelector('.t-period-pill')).toBeNull()
      expect(p.pill.textContent).toBe('Period:02.03.2026 00:00 – 05.03.2026 23:59')
      await fireEvent.click(p.pill.querySelector('button')!)
      expect(p.inputs().map(x => x.value)).toEqual(['00:00', '23:59'])
      expect(p.sent).toEqual([])
    })

    it('a preset without days is sent at once', async () => {
      const p = await timed({ preset: 'all' })
      expect(p.apply().disabled).toBe(true)
      await fireEvent.click(p.row('15 minutes'))
      expect(p.sent).toEqual([{ preset: '15m' }])
      expect(document.querySelector('.t-period-pill')).toBeNull()
    })
  })

  it('"Custom period" empties the calendar and sends nothing', async () => {
    const p = await mount({ modelValue: { preset: '7d' }, customLabel: 'Own' })
    await fireEvent.click(p.row('Own'))
    expect(p.row('Own').getAttribute('aria-checked')).toBe('true')
    expect(document.querySelector('.t-date-picker__cell--selected')).toBeNull()
    expect(p.sent).toEqual([])
  })
})
