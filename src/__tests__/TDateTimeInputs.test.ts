import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/vue'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'
import TDateInput from '../components/TDateInput.vue'
import TTimeInput from '../components/TTimeInput.vue'
import TDateTimeInput from '../components/TDateTimeInput.vue'

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

function mountField(component: Component, initial: string | null, props: Record<string, unknown> = {}) {
  const value = ref(initial)
  const { container } = render(
    defineComponent(() => () =>
      h(component, { ...props, modelValue: value.value, 'onUpdate:modelValue': (v: string | null) => { value.value = v } }),
    ),
  )
  const input = container.querySelector('input')!
  const type = async (text: string) => {
    await fireEvent.focus(input)
    await fireEvent.update(input, text)
  }
  return { value, input, type }
}

const panel = (selector: string) => document.body.querySelector(selector)
const cell = (selector: string, text: string) =>
  Array.from(document.body.querySelectorAll<HTMLElement>(selector)).find(
    (c) => !c.classList.contains('t-date-picker__cell--other') && c.textContent?.trim() === text,
  )!
const local = (iso: string | null) => {
  const d = new Date(iso!)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()]
}

describe('TDateInput', () => {
  it('readonly: click opens and closes the calendar, a picked day is set and closes it', async () => {
    const f = mountField(TDateInput, '2024-06-15')
    expect(f.input.value).toBe('15.06.2024')
    expect(f.input.readOnly).toBe(true)
    await fireEvent.click(f.input)
    expect(panel('.t-date-picker')).toBeTruthy()
    await fireEvent.click(f.input)
    expect(f.value.value).toBe('2024-06-15')
    await fireEvent.click(f.input)
    await fireEvent.click(cell('.t-date-picker__cell', '5'))
    expect(f.value.value).toBe('2024-06-05')
    expect(f.input.value).toBe('05.06.2024')
  })

  it('editable: typed text is set on blur and Enter, a wrong date goes back, empty clears', async () => {
    const f = mountField(TDateInput, '2024-06-15', { editable: true })
    await f.type('1.7.2024')
    expect(f.value.value).toBe('2024-06-15')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBe('2024-07-01')
    expect(f.input.value).toBe('01.07.2024')
    await f.type('31.02.2024')
    await fireEvent.blur(f.input)
    expect(f.input.value).toBe('01.07.2024')
    await f.type('02.07.2024')
    await fireEvent.keyUp(f.input, { key: 'Enter' })
    expect(f.value.value).toBe('2024-07-02')
    await f.type('')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBeNull()
  })
})

describe('TDateInput format and texts', () => {
  const format = (d: Date) => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`

  it('shows the date by format, types by the mask', async () => {
    const f = mountField(TDateInput, '2024-06-15', { editable: true, format })
    expect(f.input.value).toBe('2024/6/15')
    await fireEvent.focus(f.input)
    expect(f.input.value).toBe('15.06.2024')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBe('2024-06-15')
    expect(f.input.value).toBe('2024/6/15')
    await f.type('16.06.2024')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBe('2024-06-16')
    expect(f.input.value).toBe('2024/6/16')
  })

  it.each([
    [TDateInput, 'DD.MM.YYYY'],
    [TTimeInput, 'HH:mm'],
    [TDateTimeInput, 'DD.MM.YYYY HH:mm'],
  ])('default texts are English', (component, placeholder) => {
    expect(mountField(component, null).input.placeholder).toBe(placeholder)
  })

  it.each([TDateInput, TDateTimeInput])('passes the calendar texts', async (component) => {
    const f = mountField(component, null, {
      prevLabel: 'Назад',
      nextLabel: 'Далі',
      weekdayNames: ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    })
    await fireEvent.click(f.input)
    const labels = Array.from(document.body.querySelectorAll('.t-date-picker__nav')).map((b) => b.getAttribute('aria-label'))
    expect(labels).toEqual(['Назад', 'Далі'])
    expect(panel('.t-date-picker__weekday')?.textContent?.trim()).toBe('Пн')
  })
})

describe('TTimeInput', () => {
  it('readonly: picking hour and minute keeps the panel open', async () => {
    const f = mountField(TTimeInput, '07:30')
    await fireEvent.click(f.input)
    await fireEvent.click(cell('.t-time-col:first-child .t-time-item', '08'))
    await fireEvent.click(cell('.t-time-col:last-child .t-time-item', '45'))
    expect(f.value.value).toBe('08:45')
    expect(f.input.value).toBe('08:45')
    expect(panel('.t-time-picker')).toBeTruthy()
  })

  it('editable: typed time is rounded to the step, a wrong one goes back', async () => {
    const f = mountField(TTimeInput, '07:30', { editable: true })
    await f.type('9:20')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBe('09:15')
    expect(f.input.value).toBe('09:15')
    await f.type('25:00')
    await fireEvent.blur(f.input)
    expect(f.input.value).toBe('09:15')
    await f.type('')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBeNull()
  })
})

describe('TDateTimeInput', () => {
  const start = new Date(2024, 5, 15, 10, 30).toISOString()

  it('readonly: day and time are set at once, the button closes the panel', async () => {
    const f = mountField(TDateTimeInput, start, { doneLabel: 'OK' })
    expect(f.input.value).toBe('15.06.2024 10:30')
    await fireEvent.click(f.input)
    await fireEvent.click(cell('.t-date-picker__cell', '5'))
    await fireEvent.click(cell('.t-time-col:first-child .t-time-item', '08'))
    expect(local(f.value.value)).toEqual([2024, 6, 5, 8, 30])
    expect(panel('.t-datetime-panel')).toBeTruthy()
    await fireEvent.click(cell('.t-datetime-panel__footer button', 'OK'))
    await nextTick()
    expect(f.input.value).toBe('05.06.2024 08:30')
  })

  it('empty: opening puts today at 9:00 into the field', async () => {
    const f = mountField(TDateTimeInput, null)
    await fireEvent.click(f.input)
    expect(f.input.value).toMatch(/^\d{2}\.\d{2}\.\d{4} 09:00$/)
    expect(f.value.value).toBeNull()
  })

  it('editable: text waits for the panel to close; wrong text goes back', async () => {
    const f = mountField(TDateTimeInput, start, { editable: true })
    await f.type('1.7.2024 9:05')
    await fireEvent.blur(f.input)
    expect(f.value.value).toBe(start)
    await fireEvent.keyDown(window, { key: 'Escape' })
    await nextTick()
    expect(local(f.value.value)).toEqual([2024, 7, 1, 9, 0])
    expect(f.input.value).toBe('01.07.2024 09:00')
    await f.type('1.7.2024 24:00')
    await fireEvent.keyUp(f.input, { key: 'Enter' })
    expect(f.input.value).toBe('01.07.2024 09:00')
  })
})
