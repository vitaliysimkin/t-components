import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { h } from 'vue'
import TFormField from '../components/TFormField.vue'
import TRadioGroup from '../components/TRadioGroup.vue'

const setup = (field: object, group: object = {}) =>
  render(() => h(TFormField, field, () => h(TRadioGroup, { modelValue: 'a', options: [{ value: 'a', label: 'First' }], ...group } as never)))

describe('TFormField', () => {
  it('names and describes a radio group inside it', () => {
    const { getByRole } = setup({ label: 'Way', error: 'Choose one', required: true })
    const group = getByRole('radiogroup')
    expect(document.getElementById(group.getAttribute('aria-labelledby')!)!.textContent).toContain('Way')
    expect(document.getElementById(group.getAttribute('aria-describedby')!)!.textContent!.trim()).toBe('Choose one')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.getAttribute('aria-required')).toBe('true')
  })

  it('a group with its own name keeps it', () => {
    const group = setup({ label: 'Way', error: 'Wrong' }, { ariaLabel: 'Own' }).getByRole('radiogroup')
    expect(group.getAttribute('aria-label')).toBe('Own')
    for (const a of ['aria-labelledby', 'aria-invalid', 'id']) expect(group.hasAttribute(a)).toBe(false)
  })
})
