import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { nextTick } from 'vue'
import TEntityPicker, { type TPickerItem } from '../components/TEntityPicker.vue'

const people: TPickerItem[] = [
  { id: 'p1', label: 'Ann', search: 'ann@acme.com', avatar: '' },
  { id: 'p2', label: 'Bob', avatarColor: 'red' },
  { id: 'p3', label: 'Cid', avatar: '' },
]
const teams: TPickerItem[] = [
  { id: 'a', label: 'Alpha', level: 0 },
  { id: 'b', label: 'Backend', level: 1 },
  { id: 'c', label: 'Core', level: 0 },
]
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms))

async function mount(props: Record<string, unknown>) {
  const sent: unknown[] = []
  const created: string[] = []
  const r = render(TEntityPicker, {
    props: { ...props, 'onUpdate:modelValue': (v: unknown) => sent.push(v), onCreate: (t: string) => created.push(t) } as never,
  })
  const input = r.container.querySelector('input')!
  const rows = () => [...document.querySelectorAll<HTMLElement>('.t-select__item')]
  const open = async () => { await fireEvent.click(r.container.querySelector('.t-select__trigger')!); await tick() }
  return { ...r, sent, created, input, rows, open, names: () => rows().map(x => x.querySelector('.t-entity-picker__name')!.textContent) }
}
beforeEach(() => localStorage.clear())

describe('TEntityPicker', () => {
  it('single: picks a record; only ✕ clears it, an erased search text does not', async () => {
    const p = await mount({ modelValue: 'p1', items: people })
    expect(p.input.value).toBe('Ann')
    await p.open()
    await fireEvent.click(p.rows()[1])
    await fireEvent.update(p.input, '')
    expect(p.sent).toEqual(['p2'])
    await fireEvent.keyDown(p.input, { key: 'Escape' })
    expect(p.input.value).toBe('Ann')
    await fireEvent.click(p.container.querySelector('.t-input-icon--clear')!)
    expect(p.sent).toEqual(['p2', ''])
  })

  it('the search covers the name and the extra text; the person has the own colour', async () => {
    const p = await mount({ modelValue: '', items: people })
    await p.open()
    await fireEvent.update(p.input, 'ACME')
    expect(p.names()).toEqual(['Ann'])
    await fireEvent.update(p.input, 'bo')
    expect(p.names()).toEqual(['Bob'])
    expect(p.rows()[0].querySelector<HTMLElement>('.t-avatar')!.style.getPropertyValue('--t-avatar-color')).toBe('red')
  })

  it('the records picked most often are first; a tree stays whole under them', async () => {
    localStorage.setItem('app.person', '{"p3":2,"p2":1}')
    const flat = await mount({ modelValue: '', items: people, storageKey: 'app.person' })
    await flat.open()
    expect(flat.names()).toEqual(['Cid', 'Bob', 'Ann'])
    flat.unmount()
    localStorage.setItem('app.team', '{"b":1}')
    const tree = await mount({ modelValue: '', items: teams, storageKey: 'app.team' })
    await tree.open()
    expect(tree.names()).toEqual(['Backend', 'Alpha', 'Backend', 'Core'])
    expect(tree.rows().map(x => !!x.querySelector<HTMLElement>('.t-entity-picker__row')!.style.paddingInlineStart)).toEqual([false, false, true, false])
    await fireEvent.click(tree.rows()[0])
    expect(tree.sent).toEqual(['b'])
    expect(JSON.parse(localStorage.getItem('app.team')!)).toEqual({ b: 2 })
  })

  it('multi: a tag per record, ✕ removes it (not a fixed one); a chosen record is not offered', async () => {
    const items = [{ ...people[0]!, fixed: true }, people[1]!, people[2]!]
    const p = await mount({ modelValue: ['p1', 'p2'], mode: 'multi', items })
    await p.open()
    expect(p.names()).toEqual(['Cid'])
    await fireEvent.click(p.rows()[0])
    expect(p.container.querySelector('[data-id="p1"] button')).toBeNull()
    await fireEvent.click(p.container.querySelector('[data-id="p2"] button')!)
    expect(p.sent).toEqual([['p1', 'p2', 'p3'], ['p1']])
  })

  it('readonly: tags with links and no field, or the empty text', async () => {
    const items = [{ id: 'a', label: 'Alpha', icon: 'ticon:info', to: '/a' }]
    const p = await mount({ modelValue: ['a'], mode: 'readonly', items })
    expect(p.container.querySelector('a')!.textContent).toBe('Alpha')
    expect(p.input).toBeNull()
    expect(p.container.querySelectorAll('.t-avatar--icon')).toHaveLength(1)
    const none = await mount({ modelValue: [], mode: 'readonly', items, emptyLabel: 'No team' })
    expect(none.container.textContent).toBe('No team')
  })

  it('create: the last row adds a text that no record has as its name', async () => {
    const p = await mount({ modelValue: '', items: people, create: true, createLabel: (t: string) => `New ${t}` })
    await p.open()
    await fireEvent.update(p.input, 'bob')
    expect(p.names()).toEqual(['Bob'])
    await fireEvent.update(p.input, 'Bo')
    expect(p.names()).toEqual(['Bob', 'New Bo'])
    const last = p.rows()[1]
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    last.dispatchEvent(press)
    expect(press.defaultPrevented).toBe(true) // the field keeps the focus, so the text stays
    await fireEvent.click(last)
    expect(p.created).toEqual(['Bo'])
    expect(p.sent).toEqual([])
  })

  it('load: the found records and the row of create; a picked one keeps its name', async () => {
    const p = await mount({ modelValue: '', create: true, load: async (q: string) => people.filter(x => x.label.toLowerCase().includes(q)) })
    await p.open()
    await fireEvent.update(p.input, 'ci')
    await tick(320)
    expect(p.names()).toEqual(['Cid', 'Add "ci"'])
    await fireEvent.click(p.rows()[0])
    await p.rerender({ modelValue: 'p3', load: async () => [] } as never)
    await tick(320)
    await nextTick()
    expect(p.input.value).toBe('Cid')
  })
})
