import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TDot from '../components/TDot.vue'

const dot = (props = {}) => render(TDot, { props }).container.querySelector('.t-dot')!

describe('TDot', () => {
  it('is neutral, default size and hidden from readers by default', () => {
    const el = dot()
    expect([...el.classList]).toEqual(['t-dot', 't-dot--neutral', 't-dot--default'])
    expect(el.getAttribute('aria-hidden')).toBe('true')
  })

  it('takes the tone, the size and the pulse', () => {
    expect([...dot({ tone: 'warning', size: 'large', pulse: true }).classList])
      .toEqual(['t-dot', 't-dot--warning', 't-dot--large', 't-dot--pulse'])
  })

  it('is an image with a name when label is set', () => {
    const el = dot({ label: 'Online' })
    expect(el.getAttribute('role')).toBe('img')
    expect(el.getAttribute('aria-label')).toBe('Online')
    expect(el.getAttribute('aria-hidden')).toBeNull()
  })
})
