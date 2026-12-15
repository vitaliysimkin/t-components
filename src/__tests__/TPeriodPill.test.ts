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

  it('"Custom period" empties the calendar and sends nothing', async () => {
    const p = await mount({ modelValue: { preset: '7d' }, customLabel: 'Own' })
    await fireEvent.click(p.row('Own'))
    expect(p.row('Own').getAttribute('aria-checked')).toBe('true')
    expect(document.querySelector('.t-date-picker__cell--selected')).toBeNull()
    expect(p.sent).toEqual([])
  })
})
