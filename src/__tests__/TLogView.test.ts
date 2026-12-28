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

  it('counts and marks the matches of an anchored expression', async () => {
    const { getByRole, container } = render(TLogView, { props: { text: 'one\nERROR a\nERROR b' } })
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    await fireEvent.click(getByRole('button', { name: 'Regular expression' }))
    await fireEvent.update(container.querySelector('input')!, '^ERROR')
    await waitFor(() => expect(container.querySelector('.t-log-view__count')!.textContent).toBe('1 of 2'))
    expect([...container.querySelectorAll('.lx-hit')].map((e) => e.textContent)).toEqual(['ERROR', 'ERROR'])
    expect(container.querySelectorAll('.lx-cur')).toHaveLength(1)
    await fireEvent.click(getByRole('button', { name: 'Next match (Enter)' }))
    expect(container.querySelector('.t-log-view__count')!.textContent).toBe('2 of 2')
  })

  it('Ctrl+F in the editor goes to the search field', async () => {
    const { container } = render(TLogView, { props: { text: 'a' }, attachTo: document.body } as Parameters<typeof render>[1])
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    await fireEvent.keyDown(container.querySelector('.cm-content')!, { key: 'f', ctrlKey: true })
    expect(document.activeElement).toBe(container.querySelector('.t-log-view__query input'))
    expect(container.querySelector('.cm-search')).toBeNull()
  })

  it('shows only the matching lines and follows new text', async () => {
    const { container, getByRole, rerender } = render(TLogView, { props: { text: 'a x\nb\na y' } })
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    const lines = () => [...container.querySelectorAll('.cm-line')].map((e) => e.textContent)
    await fireEvent.update(container.querySelector('input')!, 'a')
    await fireEvent.click(getByRole('checkbox'))
    await waitFor(() => expect(lines()).toEqual(['a x', 'a y']))
    await rerender({ text: 'a x\nb\na y\na z' })
    await waitFor(() => expect(lines()).toEqual(['a x', 'a y', 'a z']))
    expect(container.querySelector('.t-log-view__count')!.textContent).toBe('1 of 3')
    await fireEvent.click(getByRole('checkbox'))
    await waitFor(() => expect(lines()).toHaveLength(4))
  })
})
