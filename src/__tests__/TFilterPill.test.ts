import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { h, nextTick } from 'vue'
import TFilterPill from '../components/TFilterPill.vue'

const STATUS = [{ value: 'ok', label: 'Ready', dot: 'success' }, { value: 'bad', label: 'Failed' }]
const PEOPLE = [
  { value: 1, label: 'Ann Lee', avatar: '/a.png' },
  { value: 2, label: 'Bob Ray', avatar: '' },
  { value: 3, label: 'Cid Fox', avatarColor: 'red' },
]

async function mount(props: Record<string, unknown>, slots = {}) {
  const sent: unknown[] = []
  const removed = vi.fn()
  const r = render(TFilterPill, { props: { label: 'Status', ...props, 'onUpdate:modelValue': (v: unknown) => sent.push(v), onRemove: removed } as never, slots })
  const pill = r.container.querySelector('.t-filter-pill')!
  const toggle = () => fireEvent.click(pill.querySelector('.t-filter-pill__main')!)
  await toggle()
  await nextTick()
  const rows = () => [...document.querySelectorAll('.t-menu__item, .t-select__item')]
  return { ...r, sent, removed, pill, toggle, rows, names: () => rows().map(x => x.querySelector('.t-filter-pill__name, .t-select__label')!.textContent) }
}

afterEach(() => vi.useRealTimers())

describe('TFilterPill', () => {
  it('one value: the rows of TMenu, a choice closes, "all" sends null', async () => {
    const p = await mount({ options: STATUS, modelValue: 'ok' })
    expect(p.pill.textContent).toBe('Status:Ready')
    expect(p.pill.classList.contains('is-set')).toBe(true)
    expect(p.names()).toEqual(['All', 'Ready', 'Failed'])
    expect(p.rows()[1].querySelector('.t-dot--success')).not.toBeNull()
    await fireEvent.click(p.rows()[2])
    expect(p.rows()).toHaveLength(0)
    await p.toggle()
    await fireEvent.click(p.rows()[0])
    expect(p.sent).toEqual(['bad', null])
  })

  it('nothing chosen: the text of "all", no accent; value and active win', async () => {
    const p = await mount({ options: STATUS, allLabel: 'Any' })
    expect(p.pill.textContent).toBe('Status:Any')
    expect(p.pill.classList.contains('is-set')).toBe(false)
    await p.rerender({ value: 'Mine', active: true } as never)
    expect(p.pill.textContent).toBe('Status:Mine')
    expect(p.pill.classList.contains('is-set')).toBe(true)
  })

  it('several values: stays open, the summary, "all" sends []', async () => {
    const p = await mount({ options: PEOPLE, multiple: true, modelValue: [1, 2] })
    expect(p.pill.textContent).toBe('Status:Ann Lee, Bob Ray')
    await fireEvent.click(p.rows()[3])
    await fireEvent.click(p.rows()[1])
    expect(p.rows()).toHaveLength(4)
    await p.rerender({ modelValue: [1, 2, 3] } as never)
    expect(p.pill.textContent).toBe('Status:3 selected')
    await fireEvent.click(p.rows()[0])
    expect(p.sent).toEqual([[1, 2, 3], [2], []])
    expect(p.rows()).toHaveLength(0)
  })

  it('people: a photo, initials, the colour of the person', async () => {
    for (const props of [{}, { searchable: true }]) {
      const p = await mount({ options: PEOPLE, ...props })
      const faces = p.rows().slice(1).map(x => x.querySelector<HTMLElement>('.t-avatar')!)
      expect(faces[0].querySelector('img')!.getAttribute('src')).toBe('/a.png')
      expect(faces[1].textContent).toBe('BR')
      expect(faces[2].style.getPropertyValue('--t-avatar-color')).toBe('red')
      p.unmount()
    }
  })

  it('searchable: filters by the label, Enter takes the first hit', async () => {
    const p = await mount({ options: PEOPLE, searchable: true })
    const input = document.querySelector('.t-filter-pill__search input') as HTMLInputElement
    expect(document.activeElement).toBe(input)
    await fireEvent.update(input, 'bo')
    expect(p.names()).toEqual(['All', 'Bob Ray'])
    await fireEvent.keyDown(input, { key: 'Enter' })
    expect(p.sent).toEqual([2])
  })

  it('load: a delay, only the last answer counts; fixed rows, then the chosen, then the found', async () => {
    vi.useFakeTimers()
    const answers: Record<string, (v: unknown[]) => void> = {}
    const load = vi.fn((q: string) => new Promise<never[]>((r) => { answers[q] = r as never }))
    const p = await mount({ options: [{ value: 'me', label: 'Created by me' }], load, multiple: true, modelValue: [2] })
    expect(load).toHaveBeenCalledWith('')
    answers['']!(PEOPLE)
    await vi.advanceTimersByTimeAsync(0)
    expect(p.names()).toEqual(['All', 'Created by me', 'Bob Ray', 'Ann Lee', 'Cid Fox'])
    const input = document.querySelector('.t-filter-pill__search input') as HTMLInputElement
    await fireEvent.update(input, 'a')
    await vi.advanceTimersByTimeAsync(249)
    expect(load).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    await fireEvent.update(input, 'an')
    await vi.advanceTimersByTimeAsync(250)
    answers.an!([PEOPLE[0]])
    answers.a!([PEOPLE[2]])
    await vi.advanceTimersByTimeAsync(0)
    expect(p.names()).toEqual(['All', 'Created by me', 'Bob Ray', 'Ann Lee'])
  })

  it('no cross by default; with removable it sends remove', async () => {
    const p = await mount({ options: STATUS })
    expect(p.pill.querySelector('.t-filter-pill__remove')).toBeNull()
    await p.rerender({ removable: true, removeLabel: 'Drop' } as never)
    await fireEvent.click(p.getByRole('button', { name: 'Drop' }))
    expect(p.removed).toHaveBeenCalledOnce()
  })

  it('the slot replaces the menu and gets close', async () => {
    await mount({ value: 'x' }, { default: ({ close }: { close: () => void }) => h('button', { class: 'own', onClick: close }) })
    expect(document.querySelector('.t-menu')).toBeNull()
    await fireEvent.click(document.querySelector('.own')!)
    expect(document.querySelector('.own')).toBeNull()
  })
})
