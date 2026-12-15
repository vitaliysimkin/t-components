import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import TNavList from '../components/TNavList.vue'
import type { TNavItem } from '../components/nav'

const items: TNavItem[] = [
  { id: 'a', label: 'Alpha', group: 'x', extra: '12 MB' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma', group: 'y', disabled: true },
]
const text = (root: Element, selector: string) => [...root.querySelectorAll(selector)].map((e) => e.textContent!.trim())

describe('TNavList', () => {
  it('groups: rows without one first, then the given order and titles', () => {
    const { container, getByRole } = render(TNavList, {
      props: { items, groups: [{ id: 'y', label: 'Second' }, { id: 'x', label: 'First' }, { id: 'z', label: 'Empty' }], ariaLabel: 'Files' },
    })
    expect(getByRole('navigation', { name: 'Files' })).toBeTruthy()
    expect(text(container, '.t-nav-list__title')).toEqual(['Second', 'First'])
    expect(text(container, '.t-nav-list__label')).toEqual(['Beta', 'Gamma', 'Alpha'])
    expect(getByRole('group', { name: 'First' }).textContent).toContain('12 MB')
  })

  it('without groups the title is the group of the items', () => {
    const { container } = render(TNavList, { props: { items } })
    expect(text(container, '.t-nav-list__title')).toEqual(['x', 'y'])
  })

  it('active marks the current row; a click selects; a disabled row does not', async () => {
    const { container, getByRole, emitted } = render(TNavList, { props: { items, active: 'a' } })
    expect(container.querySelectorAll('[aria-current="page"]')).toHaveLength(1)
    expect(getByRole('button', { name: /Alpha/ }).getAttribute('aria-current')).toBe('page')
    await fireEvent.click(getByRole('button', { name: 'Beta' }))
    await fireEvent.click(getByRole('button', { name: 'Gamma' }))
    expect(emitted().select).toEqual([[items[1]]])
  })

  it('the item slot gets the item and its state', () => {
    const { container } = render(TNavList, { props: { items, active: 'b' }, slots: { item: '<template #item="{ item, active }">{{ item.id }}:{{ active }}</template>' } })
    expect(text(container, '.t-nav-list__item')).toEqual(['b:true', 'a:false', 'c:false'])
  })

  it('with a router the route decides, active wins over it', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:x*', component: { template: '<i />' } }] })
    await router.push('/a')
    const links: TNavItem[] = [{ id: 'a', label: 'A', to: '/a' }, { id: 'b', label: 'B', to: '/b' }]
    const { getByRole, rerender } = render(TNavList, { props: { items: links }, global: { plugins: [router] } })
    const current = (name: string) => getByRole('link', { name }).getAttribute('aria-current')
    expect([current('A'), current('B')]).toEqual(['page', null])
    await router.push('/b')
    expect([current('A'), current('B')]).toEqual([null, 'page'])
    await rerender({ active: 'a' })
    expect([current('A'), current('B')]).toEqual(['page', null])
  })

  it('without a router a string address is a plain link', () => {
    const { getByRole } = render(TNavList, { props: { items: [{ id: 'a', label: 'A', to: '/a' }] } })
    expect(getByRole('link', { name: 'A' }).getAttribute('href')).toBe('/a')
  })
})
