import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import { nextTick, defineComponent, h } from 'vue'
import TSelect from '../components/TSelect.vue'

// Helper: open the dropdown by clicking on the trigger wrapper. TDropdown uses a
// click-toggle on the trigger element.
const tick = () => new Promise(resolve => setTimeout(resolve))

async function openSelect(container: HTMLElement) {
  const trigger = container.querySelector('.t-select__trigger') as HTMLElement
  expect(trigger).not.toBeNull()
  await fireEvent.click(trigger)
  await nextTick()
}

describe('TSelect', () => {
  it('valueMode "option" emits the whole option object', async () => {
    const options = [
      { value: 1, label: 'One' },
      { value: 2, label: 'Two' },
    ]
    const captured: unknown[] = []
    const { container } = render(TSelect, {
      props: {
        options,
        modelValue: null,
        valueMode: 'option',
        'onUpdate:modelValue': (v: unknown) => captured.push(v),
      },
    })
    await openSelect(container)
    const items = document.querySelectorAll('.t-select__item')
    expect(items.length).toBe(2)
    await fireEvent.click(items[0])
    expect(captured[0]).toEqual({ value: 1, label: 'One' })
  })

  it('valueMode "value" emits only the primitive value', async () => {
    const options = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ]
    const captured: unknown[] = []
    const { container } = render(TSelect, {
      props: {
        options,
        modelValue: null,
        valueMode: 'value',
        'onUpdate:modelValue': (v: unknown) => captured.push(v),
      },
    })
    await openSelect(container)
    const items = document.querySelectorAll('.t-select__item')
    await fireEvent.click(items[1])
    expect(captured[0]).toBe('b')
  })

  it('marks option with value 0 as selected', async () => {
    const options = [
      { value: 0, label: 'Zero' },
      { value: 1, label: 'One' },
    ]
    const { container } = render(TSelect, {
      props: {
        options,
        modelValue: 0,
        valueMode: 'value',
      },
    })
    await openSelect(container)
    const items = document.querySelectorAll('.t-select__item')
    // Expectation once the bug is fixed: first item (value 0) is marked as selected.
    expect(items[0].classList.contains('t-select__item--selected')).toBe(true)
  })

  it('the chosen option is selected and active when the list opens', async () => {
    const { container } = render(TSelect, { props: { options: ['a', 'b'], modelValue: 'b' } })
    await openSelect(container)
    expect(document.querySelectorAll('.t-select__item')[1].className).toContain('t-select__item--selected t-select__item--active')
  })

  it('option scoped slot renders custom content and receives correct slot props', async () => {
    const options = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ]
    // Build a wrapper component that uses the #option slot to render a data-testid
    // attribute exposing the slot props so we can assert on them.
    const Wrapper = defineComponent({
      components: { TSelect },
      setup() {
        return { options }
      },
      render() {
        return h(TSelect, {
          options: this.options,
          modelValue: { value: 'a', label: 'Alpha' },
          valueMode: 'option' as const,
        }, {
          option: ({ option, selected, active }: { option: { value: string; label: string }, selected: boolean, active: boolean }) =>
            h('span', {
              'data-testid': 'custom-option',
              'data-selected': String(selected),
              'data-active': String(active),
            }, `custom:${option.label}`),
        })
      },
    })

    const { container } = render(Wrapper)
    const trigger = container.querySelector('.t-select__trigger') as HTMLElement
    await fireEvent.click(trigger)
    await nextTick()

    const customItems = document.querySelectorAll('[data-testid="custom-option"]')
    // Both options should be rendered through the slot
    expect(customItems.length).toBe(2)
    expect(customItems[0].textContent).toBe('custom:Alpha')
    expect(customItems[1].textContent).toBe('custom:Beta')
    // First option (value 'a') matches modelValue — selected should be true
    expect(customItems[0].getAttribute('data-selected')).toBe('true')
    expect(customItems[1].getAttribute('data-selected')).toBe('false')
    // Default fallback (Icon + span) must NOT be present
    expect(container.querySelector('.t-select__icon')).toBeNull()
  })

  it('clicking clear resets modelValue to null and emits clear', async () => {
    const options = [{ value: 'a', label: 'Alpha' }]
    const events: Array<{ type: string; value?: unknown }> = []
    const { container } = render(TSelect, {
      props: {
        options,
        modelValue: options[0],
        clearable: true,
        valueMode: 'option',
        'onUpdate:modelValue': (v: unknown) => events.push({ type: 'update', value: v }),
        onClear: () => events.push({ type: 'clear' }),
      },
    })
    const clear = container.querySelector('.t-input-icon--clear') as HTMLElement
    expect(clear).not.toBeNull()
    await fireEvent.click(clear)
    expect(events.some(e => e.type === 'update' && e.value === null)).toBe(true)
    expect(events.some(e => e.type === 'clear')).toBe(true)
  })

  it('valueKey / labelKey accept functions', async () => {
    const options = [{ id: 7, name: 'Seven' }]
    const captured: unknown[] = []
    const { container } = render(TSelect, {
      props: {
        options,
        modelValue: null,
        valueMode: 'value',
        valueKey: (o: { id: number }) => `k${o.id}`,
        labelKey: (o: { name: string }) => o.name.toUpperCase(),
        'onUpdate:modelValue': (v: unknown) => captured.push(v),
      },
    })
    await openSelect(container)
    const items = document.querySelectorAll('.t-select__item')
    expect(items[0].textContent).toBe('SEVEN')
    await fireEvent.click(items[0])
    expect(captured[0]).toBe('k7')
  })

  it('filterLoaded filters loaded options on the client', async () => {
    const { container } = render(TSelect, {
      props: {
        searchable: true,
        filterLoaded: true,
        debounce: 0,
        loadOptions: async () => [{ value: 1, label: 'Alpha' }, { value: 2, label: 'Beta' }],
      },
    })
    await openSelect(container)
    await tick()
    await fireEvent.update(container.querySelector('input') as HTMLInputElement, 'bE')
    await tick()
    const items = document.querySelectorAll('.t-select__item')
    expect([...items].map(i => i.textContent)).toEqual(['Beta'])
  })

  it('rejected loadOptions emits load-error', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('boom')
    const errors: unknown[] = []
    try {
      const { container } = render(TSelect, {
        props: {
          loadOptions: () => Promise.reject(failure),
          onLoadError: (e: unknown) => errors.push(e),
        },
      })
      await openSelect(container)
      await tick()
      expect(errors).toEqual([failure])
    } finally {
      consoleError.mockRestore()
    }
  })

  describe('multiple', () => {
    const options = ['a', 'b', 'c', 'd'].map(value => ({ value, label: value.toUpperCase() }))
    const mount = async (props: Record<string, unknown>) => {
      const sent: unknown[] = []
      const { container, rerender } = render(TSelect, {
        props: { options, multiple: true, valueMode: 'value', ...props, 'onUpdate:modelValue': (v: unknown) => sent.push(v) } as never,
      })
      await openSelect(container)
      return { container, rerender, sent, input: container.querySelector('input') as HTMLInputElement, rows: () => [...document.querySelectorAll('.t-select__item')] }
    }

    it('adds and removes values, the list stays open, the chosen have a check mark', async () => {
      const { sent, rows } = await mount({ modelValue: ['a'] })
      expect(rows().map(x => !!x.querySelector('.t-select__check'))).toEqual([true, false, false, false])
      await fireEvent.click(rows()[1])
      await fireEvent.click(rows()[0])
      expect(sent).toEqual([['a', 'b'], []])
      expect(rows()).toHaveLength(4)
    })

    it('the field: the labels, from three on the summary', async () => {
      const { input, rerender } = await mount({ modelValue: ['a', 'b'], summary: (n: number) => `${n} of them` })
      expect(input.value).toBe('A, B')
      await rerender({ modelValue: ['a', 'b', 'c'] })
      expect(input.value).toBe('3 of them')
    })

    it('valueMode "option" sends the options', async () => {
      const { sent, rows } = await mount({ valueMode: 'option', modelValue: [options[0]] })
      await fireEvent.click(rows()[2])
      expect(sent).toEqual([[options[0], options[2]]])
    })

    it('tags: the cross and Backspace in an empty search remove, clear empties', async () => {
      const { container, input, sent } = await mount({ modelValue: ['a', 'b'], tags: true, searchable: true, clearable: true, removeLabel: 'Drop' })
      const tags = container.querySelectorAll('.t-tag')
      expect([...tags].map(x => x.textContent?.replace('×', '').trim())).toEqual(['A', 'B'])
      await fireEvent.click(tags[0].querySelector('[aria-label="Drop"]')!)
      await fireEvent.keyDown(input, { key: 'Backspace' })
      await fireEvent.click(container.querySelector('.t-select__clear')!)
      expect(sent).toEqual([['b'], ['a'], []])
    })
  })

  it('panel replaces the list and gets close; value is the closed field; open and close are sent', async () => {
    const events: string[] = []
    const { container } = render(TSelect, {
      props: { onOpen: () => events.push('open'), onClose: () => events.push('close') } as never,
      slots: {
        value: () => h('i', 'Chosen'),
        panel: ({ close }: { close: () => void }) => h('button', { class: 'own', onClick: close }, 'Done'),
      } as never,
    })
    expect(container.querySelector('i')?.textContent).toBe('Chosen')
    await openSelect(container)
    expect(document.querySelector('.t-select__list')).toBeNull()
    await fireEvent.click(document.querySelector('.own')!)
    expect(document.querySelector('.own')).toBeNull()
    expect(events).toEqual(['open', 'close'])
  })

  it('an option with avatar or avatarColor has a face in place of the icon; a disabled one is not chosen', async () => {
    const sent: unknown[] = []
    const { container } = render(TSelect, {
      props: {
        options: [
          { value: 1, label: 'Ann Lee', avatar: '/a.png', icon: 'ticon:info' },
          { value: 2, label: 'Bob Ray', avatarColor: 'red' },
          { value: 3, label: 'Cid', dot: 'success', disabled: true },
        ],
        'onUpdate:modelValue': (v: unknown) => sent.push(v),
      },
    })
    await openSelect(container)
    const rows = [...document.querySelectorAll('.t-select__item')]
    expect(rows[0].querySelector('.t-avatar img')?.getAttribute('src')).toBe('/a.png')
    expect(rows[0].querySelector('.t-select__icon')).toBeNull()
    expect(rows[1].querySelector('.t-avatar')?.textContent).toBe('BR')
    expect((rows[1].querySelector('.t-avatar') as HTMLElement).style.getPropertyValue('--t-avatar-color')).toBe('red')
    expect(rows[2].querySelector('.t-dot--success')).not.toBeNull()
    await fireEvent.click(rows[2])
    expect(sent).toEqual([])
  })
})
