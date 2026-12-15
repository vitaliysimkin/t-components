import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import TCopyButton from '../components/TCopyButton.vue'

const clipboard = { writeText: vi.fn(), write: undefined as unknown }

describe('TCopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clipboard.writeText = vi.fn(() => Promise.resolve())
    clipboard.write = undefined
    Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
    document.execCommand = vi.fn(() => false)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('copies the value; the word, the icon and the reader say it for 1.5 s', async () => {
    const { getByRole, queryByRole, emitted } = render(TCopyButton, { props: { value: 'abc', label: 'Copy link', copiedLabel: 'Done' } })
    const button = getByRole('button')
    await fireEvent.click(button)
    await flushPromises()
    expect(clipboard.writeText).toHaveBeenCalledWith('abc')
    expect(emitted().copy).toEqual([['abc']])
    expect(button.textContent).toContain('Done')
    expect(button.querySelector('[data-icon="ticon:check"]')).toBeTruthy()
    vi.advanceTimersByTime(50)
    expect(getByRole('status').textContent).toBe('Done')
    vi.advanceTimersByTime(1500)
    await flushPromises()
    expect(button.textContent).toContain('Copy link')
    expect(queryByRole('status')).toBeNull()
  })

  it('icon only: copyLabel is the name', () => {
    const { getByRole } = render(TCopyButton, { props: { value: 'abc', copyLabel: 'Copy the id' } })
    expect(getByRole('button', { name: 'Copy the id' }).textContent!.trim()).toBe('')
  })

  it('getValue is called in the click', async () => {
    const getValue = vi.fn(() => 'now')
    const { getByRole, emitted } = render(TCopyButton, { props: { getValue } })
    expect(getValue).not.toHaveBeenCalled()
    void fireEvent.click(getByRole('button'))
    expect(clipboard.writeText).toHaveBeenCalledWith('now')
    await flushPromises()
    expect(emitted().copy).toEqual([['now']])
  })

  it('a promise goes to the clipboard inside the click', async () => {
    class Item { constructor(readonly data: Record<string, Promise<Blob>>) {} }
    vi.stubGlobal('ClipboardItem', Item)
    const write = vi.fn((items: Item[]) => items[0]!.data['text/plain']!.then(() => undefined))
    clipboard.write = write
    let ready!: (text: string) => void
    const { getByRole, emitted } = render(TCopyButton, { props: { getValue: () => new Promise<string>((r) => (ready = r)) } })
    void fireEvent.click(getByRole('button'))
    expect(write).toHaveBeenCalledOnce()
    ready('later')
    await flushPromises()
    expect(emitted().copy).toEqual([['later']])
    expect(clipboard.writeText).not.toHaveBeenCalled()
  })

  it('a promise without ClipboardItem is copied when it is ready', async () => {
    const { getByRole, emitted } = render(TCopyButton, { props: { getValue: () => Promise.resolve('later') } })
    await fireEvent.click(getByRole('button'))
    await flushPromises()
    expect(clipboard.writeText).toHaveBeenCalledWith('later')
    expect(emitted().copy).toEqual([['later']])
  })

  it('emits copy-error when copying or getValue fails', async () => {
    clipboard.writeText = vi.fn(() => Promise.reject(new Error('denied')))
    const { getByRole, emitted, rerender } = render(TCopyButton, { props: { value: 'abc', label: 'Copy' } as Record<string, unknown> })
    await fireEvent.click(getByRole('button'))
    await flushPromises()
    await rerender({ getValue: () => Promise.reject(new Error('no')) })
    await fireEvent.click(getByRole('button'))
    await flushPromises()
    expect(emitted()['copy-error']).toEqual([['abc'], ['']])
    expect(emitted().copy).toBeUndefined()
    expect(getByRole('button').textContent).not.toContain('Copied')
  })
})
