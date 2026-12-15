import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TMeter from '../components/TMeter.vue'

const bars = (c: Element) => [...c.querySelectorAll<HTMLElement>('.t-meter__part')]

describe('TMeter', () => {
  it('has the role meter with its values', () => {
    const { container, getByRole } = render(TMeter, { props: { value: 30, max: 60, tone: 'success', label: 'Disk' } })
    const el = getByRole('meter', { name: 'Disk' })
    expect([el.getAttribute('aria-valuemin'), el.getAttribute('aria-valuenow'), el.getAttribute('aria-valuemax')]).toEqual(['0', '30', '60'])
    expect(bars(container)[0]!.style.width).toBe('50%')
    expect(bars(container)[0]!.classList).toContain('t-meter__part--success')
  })

  it('stays inside the bar', () => {
    const { container, getByRole } = render(TMeter, { props: { value: 250 } })
    expect(bars(container)[0]!.style.width).toBe('100%')
    expect(getByRole('meter').getAttribute('aria-valuenow')).toBe('100')
  })

  it('draws several parts', () => {
    const parts = [{ value: 60, tone: 'info' as const, label: 'in' }, { value: 20, color: 'red', label: 'out' }]
    const { container, getByRole } = render(TMeter, { props: { parts } })
    expect(bars(container).map(b => b.style.width)).toEqual(['60%', '20%'])
    expect(bars(container)[0]!.classList).toContain('t-meter__part--info')
    expect(bars(container)[1]!.style.background).toBe('red')
    expect(getByRole('meter', { name: 'in, out' }).getAttribute('aria-valuenow')).toBe('80')
  })
})
