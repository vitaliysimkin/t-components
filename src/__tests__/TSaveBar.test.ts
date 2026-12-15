import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TSaveBar from '../components/TSaveBar.vue'

const setup = (props = {}) => {
  const r = render(TSaveBar, { props })
  return { ...r, text: () => r.getByRole('status').textContent?.trim(), buttons: () => r.getAllByRole('button') as HTMLButtonElement[] }
}

describe('TSaveBar', () => {
  it('discard stands before save; both are off without changes', () => {
    const { text, buttons } = setup()
    expect(text()).toBe('All changes saved')
    expect(buttons().map(b => b.textContent?.trim())).toEqual(['Discard', 'Save'])
    expect(buttons().every(b => b.disabled)).toBe(true)
  })

  it('emits save and discard with changes, and is off while busy', async () => {
    const { text, buttons, emitted, rerender } = setup({ dirty: true, count: 2 })
    expect(text()).toBe('Unsaved changes: 2')
    await fireEvent.click(buttons()[0]!)
    await fireEvent.click(buttons()[1]!)
    expect(emitted('discard')).toHaveLength(1)
    expect(emitted('save')).toHaveLength(1)
    await rerender({ busy: true })
    expect(buttons().every(b => b.disabled)).toBe(true)
  })

  it('shows the error instead of the state and lets the user try again', () => {
    const { text, buttons, container } = setup({ dirty: true, error: 'No connection', statusText: 'x' })
    expect(text()).toBe('No connection')
    expect(container.querySelector('.t-dot--danger')).not.toBeNull()
    expect(buttons().some(b => b.disabled)).toBe(false)
  })

  it('takes own texts', () => {
    const { text, buttons } = setup({ dirty: true, statusText: 'Змінено', saveLabel: 'Зберегти', discardLabel: 'Скасувати' })
    expect(text()).toBe('Змінено')
    expect(buttons().map(b => b.textContent?.trim())).toEqual(['Скасувати', 'Зберегти'])
  })

  it('saveDisabled turns off only save', () => {
    const { buttons } = setup({ dirty: true, error: 'Fix the errors', saveDisabled: true })
    expect(buttons().map(b => b.disabled)).toEqual([false, true])
  })
})
