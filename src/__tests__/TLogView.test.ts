import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/vue'
import TLogView from '../code-editor/TLogView.vue'

describe('TLogView', () => {
  afterEach(() => vi.unstubAllGlobals())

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

  it('ends a search that takes too long and keeps the text', async () => {
    const terminate = vi.fn()
    vi.stubGlobal('Worker', class { postMessage() {} terminate = terminate })
    const { container, rerender } = render(TLogView, { props: { text: 'a\nb', searchTimeoutText: 'too long' } })
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    const count = () => container.querySelector('.t-log-view__count')!.textContent
    await fireEvent.update(container.querySelector('input')!, 'a')
    await waitFor(() => expect(container.querySelector('.t-log-view__error')?.textContent.trim()).toBe('too long'), { timeout: 4000 })
    expect(terminate).toHaveBeenCalled()
    expect(count()).toBe('')
    await rerender({ text: 'a\nb\nc' })
    await waitFor(() => expect(container.querySelectorAll('.cm-line')).toHaveLength(3))
  })

  it('keeps a running search when the text grows, then searches the new text', async () => {
    const workers: { args?: unknown[]; onmessage?: (e: { data: unknown }) => void }[] = []
    vi.stubGlobal('Worker', class {
      args?: unknown[]
      constructor() { workers.push(this) }
      postMessage(args: unknown[]) { this.args = args }
      terminate() {}
    })
    const { container, rerender, unmount } = render(TLogView, { props: { text: 'a' } })
    await fireEvent.update(container.querySelector('input')!, 'a')
    await waitFor(() => expect(workers).toHaveLength(1))
    expect(container.querySelector('.t-log-view__count')!.textContent).toBe('')
    await rerender({ text: 'a\na' })
    expect(workers).toHaveLength(1)
    workers[0]!.onmessage!({ data: { text: 'a', positions: Int32Array.of(0, 1) } })
    expect(workers.map((w) => w.args![0])).toEqual(['a', 'a\na'])
    await waitFor(() => expect(container.querySelector('.t-log-view__count')!.textContent).toBe('1 of 1'))
    unmount()
  })
})

describe('TLogView with long lines', () => {
  // The editor leaves out the middle of a line this long, so the line is visible in several parts.
  it.each([6000, 40000])('marks long lines of %i characters once', async (length) => {
    const long = `'q' ${'abcd '.repeat(length / 5)}`
    const { container } = render(TLogView, { props: { text: `2026-10-05 12:00:01 INFO a - ${long}\n${long}\n2026-10-05 12:00:02 ERROR a - tail` } })
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    const texts = (cls: string) => [...container.querySelectorAll(cls)].map((e) => e.textContent)
    expect(texts('.lx-lv')).toEqual(['INFO', 'ERROR'])
    expect(texts('.lx-s')).toEqual(["'q'", "'q'"])
    expect(texts('.lx-cont')).toHaveLength(1)
  })

  it('marks the next search after a step inside a long line', async () => {
    const { container } = render(TLogView, { props: { text: `needle ${'abcd '.repeat(1200)}needle\ntail` } })
    await waitFor(() => expect(container.querySelector('.cm-content')).toBeTruthy(), { timeout: 5000 })
    const hits = () => [...container.querySelectorAll('.lx-hit')].map((e) => e.textContent)
    const input = container.querySelector('input')!
    await fireEvent.update(input, 'needle')
    await waitFor(() => expect(container.querySelector('.t-log-view__count')!.textContent).toBe('1 of 2'))
    await fireEvent.keyDown(input, { key: 'Enter' })
    expect(container.querySelector('.t-log-view__count')!.textContent).toBe('2 of 2')
    await fireEvent.update(input, 'tail')
    await waitFor(() => expect(hits()).toEqual(['tail']))
  })
})
