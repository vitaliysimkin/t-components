import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import { nextTick } from 'vue'
import TRadioGroup from '../components/TRadioGroup.vue'

const options = [
  { value: 'a', label: 'First', description: 'More', mark: 'A' },
  { value: 'b', label: 'Second', mark: 'B' },
  { value: 'c', label: 'Third', disabled: true },
  { value: 'd', label: 'Fourth' },
]
const setup = (props: Record<string, unknown> = {}) => {
  const r = render(TRadioGroup, { props: { modelValue: 'b', options, ariaLabel: 'Way', ...props } as never })
  return { ...r, items: [...r.container.querySelectorAll<HTMLButtonElement>('button')] }
}

describe('TRadioGroup', () => {
  it('is a named radiogroup with one checked radio', () => {
    const { getByRole, items } = setup()
    expect(getByRole('radiogroup').getAttribute('aria-label')).toBe('Way')
    expect(items.map((i) => [i.getAttribute('role'), i.getAttribute('aria-checked')])).toEqual([
      ['radio', 'false'], ['radio', 'true'], ['radio', 'false'], ['radio', 'false'],
    ])
    expect(items[0]!.textContent).toContain('More')
    expect(items[2]!.disabled).toBe(true)
  })

  it('a click emits the value, also for the chosen option', async () => {
    const { emitted, items } = setup()
    await fireEvent.click(items[0]!)
    await fireEvent.click(items[1]!)
    expect(emitted('update:modelValue')).toEqual([['a'], ['b']])
  })

  it('multiple: checkboxes, the value is an array', async () => {
    const { emitted, items, getByRole } = setup({ multiple: true, modelValue: ['b'] })
    expect(getByRole('group')).toBeTruthy()
    expect(items[1]!.getAttribute('role')).toBe('checkbox')
    await fireEvent.click(items[0]!)
    await fireEvent.click(items[1]!)
    expect(emitted('update:modelValue')).toEqual([[['b', 'a']], [[]]])
  })

  it('is one Tab stop; the arrows move the focus past disabled options without choosing', async () => {
    const { emitted, items } = setup()
    expect(items.map((i) => i.tabIndex)).toEqual([-1, 0, -1, -1])
    items[1]!.focus()
    await fireEvent.keyDown(items[1]!, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[3])
    expect(items.map((i) => i.tabIndex)).toEqual([-1, -1, -1, 0])
    await fireEvent.keyDown(items[3]!, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(items[0])
    expect(emitted('update:modelValue')).toBeUndefined()
    items[0]!.blur()
    await nextTick()
    expect(items[1]!.tabIndex).toBe(0)
  })

  it('without a value the first enabled option takes Tab', () => {
    expect(setup({ modelValue: null }).items.map((i) => i.tabIndex)).toEqual([0, -1, -1, -1])
  })

  it('the mark is shown on a tile with one answer only', () => {
    const marks = (p: object) => [...setup(p).container.querySelectorAll('.t-radio-group__mark')].slice(0, 2).map((m) => m.textContent)
    expect(marks({ variant: 'tile' })).toEqual(['A', 'B'])
    expect(marks({})).toEqual(['', ''])
    expect(marks({ variant: 'tile', multiple: true, modelValue: [] })).toEqual(['', ''])
  })
})
