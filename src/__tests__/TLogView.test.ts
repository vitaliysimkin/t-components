import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/vue'
import TLogView from '../code-editor/TLogView.vue'

describe('TLogView', () => {
  it('the three toggles change the search', async () => {
    const { getByRole, container } = render(TLogView, { props: { text: 'Job\njob\njobs\nj.b' } })
    const count = (text: string) => waitFor(() => expect(container.querySelector('.t-log-view__count')!.textContent).toBe(text))
    const toggle = async (name: string) => {
      const btn = getByRole('button', { name })
      expect(btn.getAttribute('aria-pressed')).toBe('false')
      await fireEvent.click(btn)
      expect(btn.getAttribute('aria-pressed')).toBe('true')
    }
    const input = container.querySelector('input')!
    await fireEvent.update(input, 'job')
    await count('1 of 3')
    await toggle('Match case')
    await count('1 of 2')
    await toggle('Whole word')
    await count('1 of 1')
    await fireEvent.update(input, 'j.b')
    await count('1 of 1')
    await toggle('Regular expression')
    await count('1 of 2')
  })
})
