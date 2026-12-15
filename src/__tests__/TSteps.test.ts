import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TSteps, { type TStep } from '../components/TSteps.vue'

const steps: TStep[] = [
  { key: 'a', label: 'Record', state: 'done', time: '10:02' },
  { key: 'b', label: 'Transcript', state: 'active', note: '40%' },
  { key: 'c', label: 'Upload', state: 'failed' },
  { key: 'd', label: 'Translate', state: 'skipped' },
  { key: 'e', label: 'Analysis', state: 'pending' },
]

describe('TSteps', () => {
  it('marks every state and the current step', () => {
    const { container } = render(TSteps, { props: { steps } })
    expect(container.querySelector('ol')!.classList).toContain('t-steps--pills')
    expect([...container.querySelectorAll('.t-steps__mark')].map(m => m.textContent)).toEqual(['✓', '', '✕', '–', ''])
    expect([...container.querySelectorAll('li')].map(l => l.getAttribute('aria-current'))).toEqual([null, 'step', null, null, null])
    expect(container.querySelector('li')!.textContent).toContain('Record, Done')
    expect(container.querySelector('.t-steps__note, .t-steps__time')).toBeNull()
  })

  it('shows note and time in the list', () => {
    const { container } = render(TSteps, { props: { steps, variant: 'list' } })
    expect(container.querySelector('.t-steps__time')!.textContent).toBe('10:02')
    expect(container.querySelector('.t-steps__note')!.textContent).toBe('40%')
  })

  it('dots keep the names for readers and in the title; stateLabels replace the words', () => {
    const { container } = render(TSteps, { props: { steps, variant: 'dots', stateLabels: { done: 'Готово' } } })
    const first = container.querySelector('li')!
    expect(first.querySelector('.t-steps__label')).toBeNull()
    expect(first.getAttribute('title')).toBe('Record · 10:02')
    expect(first.textContent).toContain('Record, Готово')
  })
})
