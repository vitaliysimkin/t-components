import { describe, it, expect } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { nextTick } from 'vue'
import TMenu from '../components/TMenu.vue'

const focused = () => (document.activeElement as HTMLElement).dataset.id
const key = async (name: string) => {
  await fireEvent.keyDown(document.activeElement!, { key: name })
  await nextTick()
}
const row = (id: string) => document.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)!

describe('TMenu', () => {
  it('arrows, Home and End move over the enabled rows in a circle', async () => {
    render(TMenu, { props: { items: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B', disabled: true },
      { id: 'c', label: 'C' },
      { id: 'd', label: 'D' },
    ] } })
    row('a').focus()
    for (const [name, id] of [['ArrowDown', 'c'], ['End', 'd'], ['ArrowDown', 'a'], ['ArrowUp', 'd'], ['Home', 'a']]) {
      await key(name)
      expect(focused()).toBe(id)
    }
  })

  it('select gives the clicked item', async () => {
    const items = [{ id: 'a', label: 'A' }]
    const { emitted } = render(TMenu, { props: { items } })
    await fireEvent.click(row('a'))
    expect(emitted().select).toEqual([[items[0]]])
  })

  it('roles, selected, danger, separator', async () => {
    const items = [
      { id: 'a', label: 'A', selected: true },
      { id: 'b', label: 'B', danger: true, separator: true },
    ]
    const { container, rerender } = render(TMenu, { props: { items } })
    expect(row('a').getAttribute('role')).toBe('menuitemcheckbox')
    expect(row('a').getAttribute('aria-checked')).toBe('true')
    expect(row('a').classList.contains('is-selected')).toBe(true)
    expect(row('b').getAttribute('role')).toBe('menuitem')
    expect(row('b').classList.contains('is-danger')).toBe(true)
    expect(container.querySelector('[role=separator]')!.nextElementSibling).toBe(row('b'))
    await rerender({ selectable: true })
    expect(row('b').getAttribute('role')).toBe('menuitemradio')
    expect(row('b').getAttribute('aria-checked')).toBe('false')
    await rerender({ multiple: true, ariaLabel: 'Fields' })
    expect(row('b').getAttribute('role')).toBe('menuitemcheckbox')
    expect(container.querySelector('[role=menu]')!.getAttribute('aria-label')).toBe('Fields')
  })

  it('hint at the end, slot item in place of the icon and the label', () => {
    render(TMenu, {
      props: { items: [{ id: 'a', label: 'A', hint: '1.5×' }] },
      slots: { item: '<b>own</b>' },
    })
    expect(row('a').textContent).toBe('own1.5×')
  })

  it('a submenu opens and closes from the keyboard, at any depth', async () => {
    const items = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B', children: [
      { id: 'c', label: 'C', children: [{ id: 'd', label: 'D' }] },
    ] }]
    const { emitted } = render(TMenu, { props: { items } })
    row('b').focus()
    await key('ArrowRight')
    expect(focused()).toBe('c')
    await key('ArrowRight')
    expect(focused()).toBe('d')
    await key('ArrowLeft')
    expect(focused()).toBe('c')
    await key('ArrowLeft')
    expect(focused()).toBe('b')
    expect(emitted().select).toBeUndefined()
  })
})
