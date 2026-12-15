import { describe, it, expect } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { h, type Component } from 'vue'
import TFormField from '../components/TFormField.vue'
import TRadioGroup from '../components/TRadioGroup.vue'
import TCheckbox from '../components/TCheckbox.vue'
import TInput from '../components/TInput.vue'
import TSwitch from '../components/TSwitch.vue'
import TTextarea from '../components/TTextarea.vue'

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

  it.each([['TInput', TInput], ['TTextarea', TTextarea], ['TSwitch', TSwitch], ['TCheckbox', TCheckbox]] as [string, Component][])(
    'a click on the label reaches the control of %s',
    async (_, field) => {
      const { container } = render(TFormField, {
        props: { label: 'Name' },
        slots: { default: ({ id }: { id: string }) => h(field, { id, modelValue: field === TInput || field === TTextarea ? '' : false }) },
      })
      const label = container.querySelector<HTMLLabelElement>('.t-form-field__label')!
      const control = container.querySelector<HTMLElement>('input, textarea')!
      expect([...container.querySelectorAll(`[id="${label.htmlFor}"]`)]).toEqual([control])
      let clicks = 0
      control.addEventListener('click', () => clicks++)
      await fireEvent.click(label)
      expect(clicks).toBe(1)
    },
  )
})
