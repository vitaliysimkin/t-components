import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import { ref, h, nextTick } from 'vue'
import TInput from '../components/TInput.vue'

describe('TInput', () => {
  it('reflects modelValue into input value', () => {
    const { container } = render(TInput, { props: { modelValue: 'hello' } })
    const input = container.querySelector('input.t-input') as HTMLInputElement
    expect(input).not.toBeNull()
    expect(input.value).toBe('hello')
  })

  it('emits update:modelValue on user input (v-model two-way)', async () => {
    const model = ref('')
    const { container } = render({
      setup() {
        return () => h(TInput, {
          modelValue: model.value,
          'onUpdate:modelValue': (v: string | number) => { model.value = String(v) },
        })
      },
    })
    const input = container.querySelector('input.t-input') as HTMLInputElement
    await fireEvent.update(input, 'world')
    expect(model.value).toBe('world')
  })

  it('clearable: clicking clear icon emits clear and empty string update', async () => {
    const events: Array<{ type: string; value?: unknown }> = []
    const { container } = render(TInput, {
      props: {
        modelValue: 'something',
        clearable: true,
        'onUpdate:modelValue': (v: unknown) => events.push({ type: 'update', value: v }),
        onClear: () => events.push({ type: 'clear' }),
      },
    })
    const clearIcon = container.querySelector('.t-input-icon--clear') as HTMLElement
    expect(clearIcon).not.toBeNull()
    await fireEvent.click(clearIcon)
    expect(events.some(e => e.type === 'update' && e.value === '')).toBe(true)
    expect(events.some(e => e.type === 'clear')).toBe(true)
  })

  it('clearable: clear icon not shown when modelValue is empty', () => {
    const { container } = render(TInput, { props: { modelValue: '', clearable: true } })
    expect(container.querySelector('.t-input-icon--clear')).toBeNull()
  })

  it('prefixIcon: mousedown on prefix focuses the input', async () => {
    const { container } = render(TInput, { props: { prefixIcon: 'system-uicons:search', modelValue: '' } })
    await nextTick()
    const prefix = container.querySelector('.t-input-icon--prefix') as HTMLElement
    const input = container.querySelector('input.t-input') as HTMLInputElement
    expect(prefix).not.toBeNull()
    expect(input).not.toBeNull()
    // mousedown.prevent handler calls inputRef.focus().
    await fireEvent.mouseDown(prefix)
    expect(document.activeElement).toBe(input)
  })

  it('mousedown on the free space of the wrapper focuses the input', async () => {
    const { container } = render(TInput, { props: { modelValue: 'a_b' } })
    const wrapper = container.querySelector('.t-input-wrapper') as HTMLElement
    const input = container.querySelector('input.t-input') as HTMLInputElement
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    wrapper.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
  })

  it('mousedown on the input itself keeps the default behaviour', async () => {
    const { container } = render(TInput, { props: { modelValue: 'a_b' } })
    const input = container.querySelector('input.t-input') as HTMLInputElement
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    input.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('a press on a button in the suffix reaches it and leaves the focus alone', async () => {
    let clicks = 0
    const { container } = render(TInput, {
      props: { modelValue: 'a' },
      slots: { suffix: () => h('button', { type: 'button', onClick: () => clicks++ }, 'Next') },
    })
    expect(container.querySelector('.t-input-icon--clear')).toBeNull()
    const button = container.querySelector('button')!
    await fireEvent.mouseDown(button)
    await fireEvent.click(button)
    expect(clicks).toBe(1)
    expect(document.activeElement).not.toBe(container.querySelector('input'))
  })

  it('slots: buttons and text inside the frame, the suffix after the clear cross', () => {
    const { container } = render(TInput, {
      props: { modelValue: 'a', clearable: true },
      slots: { prefix: 'in', suffix: '<button type="button">Next</button>' },
    })
    const wrapper = container.querySelector('.t-input-wrapper')!
    expect(wrapper.firstElementChild!.textContent!.trim()).toBe('in')
    expect(wrapper.lastElementChild!.querySelector('button')).not.toBeNull()
    expect(wrapper.lastElementChild!.previousElementSibling!.classList.contains('t-input-icon--clear')).toBe(true)
  })

  it('iconTone colours the icons', () => {
    const color = (iconTone?: 'danger' | 'neutral') =>
      render(TInput, { props: { prefixIcon: 'system-uicons:search', iconTone } }).container
        .querySelector<HTMLElement>('.t-input-icon--prefix')!.getAttribute('style')
    expect(color('danger')).toContain('var(--t-color-danger)')
    expect(color('neutral')).toBeNull()
    expect(color()).toBeNull()
  })

  it('the id is on the input only, the other attributes on the root as well', () => {
    const { container } = render(TInput, { attrs: { id: 'x', class: 'extra', 'data-a': '1' } })
    const root = container.firstElementChild!
    const input = container.querySelector('input')!
    expect(root.hasAttribute('id')).toBe(false)
    expect(input.id).toBe('x')
    for (const el of [root, input]) {
      expect(el.classList.contains('extra')).toBe(true)
      expect(el.getAttribute('data-a')).toBe('1')
    }
  })
})
