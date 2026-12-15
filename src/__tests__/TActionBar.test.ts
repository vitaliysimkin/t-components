import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/vue'
import { nextTick } from 'vue'
import TActionBar from '../components/TActionBar.vue'

const items = () => [
  { id: 'save', label: 'Save', icon: 'ticon:check', primary: true, action: vi.fn() },
  { id: 'copy', label: 'Copy', action: vi.fn() },
  { id: 'del', label: 'Delete', danger: true, disabled: true, action: vi.fn() },
]

describe('TActionBar', () => {
  it('renders slot, then primary buttons, then the more button', () => {
    const { container } = render(TActionBar, {
      props: { items: items() },
      slots: { default: '<span class="custom">X</span>' },
    })
    const children = [...container.querySelector('.t-action-bar')!.children]
    expect(children[0].className).toBe('custom')
    expect(children[1].textContent).toBe('Save')
    expect(children[2].textContent).toBe('⋯')
  })

  it('primary click runs the action', () => {
    const list = items()
    const { getByText } = render(TActionBar, { props: { items: list } })
    getByText('Save').click()
    expect(list[0].action).toHaveBeenCalled()
  })

  it('compact shows icon only, label as title and aria-label', () => {
    const { getByLabelText } = render(TActionBar, { props: { items: items(), compact: true } })
    const btn = getByLabelText('Save')
    expect(btn.textContent).toBe('')
    expect(btn.getAttribute('title')).toBe('Save')
  })

  it('compact keeps the label of a primary item without an icon', () => {
    const list = [{ id: 'review', label: 'Review', primary: true, action: vi.fn() }]
    const { getByText } = render(TActionBar, { props: { items: list, compact: true } })
    expect(getByText('Review').closest('button')).toBeTruthy()
  })

  it('the rest goes to the dropdown with danger and disabled', async () => {
    const list = items()
    const { getByText } = render(TActionBar, { props: { items: list } })
    getByText('⋯').click()
    await nextTick()
    const panel = document.body.querySelector('.t-dropdown-panel') as HTMLElement
    const del = [...panel.querySelectorAll('button')].find(b => b.textContent === 'Delete')!
    expect(del.classList.contains('is-danger')).toBe(true)
    expect(del.disabled).toBe(true)
    ;([...panel.querySelectorAll('button')].find(b => b.textContent === 'Copy')!).click()
    expect(list[1].action).toHaveBeenCalled()
  })

  it('moreLabel names the more button, More by default', async () => {
    const { getByText, rerender } = render(TActionBar, { props: { items: items() } })
    expect(getByText('⋯').closest('button')!.getAttribute('aria-label')).toBe('More')
    await rerender({ moreLabel: 'Ще' })
    expect(getByText('⋯').closest('button')!.getAttribute('aria-label')).toBe('Ще')
  })

  it('no more button without the rest', () => {
    const { queryByText } = render(TActionBar, { props: { items: [items()[0]] } })
    expect(queryByText('⋯')).toBeNull()
  })

  it('a leaf of the menu closes it after the action', async () => {
    const list = items()
    const { getByText } = render(TActionBar, { props: { items: list } })
    getByText('⋯').click()
    await nextTick()
    getByText('Copy').click()
    await nextTick()
    expect(list[1].action).toHaveBeenCalled()
    expect(document.body.querySelector('.t-dropdown-panel')).toBeNull()
  })

  it('an item with children opens its submenu with a back row', async () => {
    const pdf = vi.fn()
    const list = [
      { id: 'export', label: 'Export', children: [
        { id: 'pdf', label: 'PDF', action: pdf },
        { id: 'csv', label: 'CSV', disabled: true, action: vi.fn() },
      ] },
      { id: 'copy', label: 'Copy', action: vi.fn() },
    ]
    const { getByText, queryByText } = render(TActionBar, { props: { items: list, backLabel: 'Назад' } })
    getByText('⋯').click()
    await nextTick()
    const exp = getByText('Export').closest('button')!
    expect(exp.getAttribute('aria-haspopup')).toBe('menu')
    expect(queryByText('PDF')).toBeNull()
    exp.click()
    await nextTick()
    expect(document.body.querySelector('.t-dropdown-panel')).not.toBeNull()
    expect(queryByText('Copy')).toBeNull()
    expect(getByText('CSV').closest('button')!.disabled).toBe(true)
    const back = document.body.querySelector('.t-menu__back') as HTMLButtonElement
    expect(back.textContent?.trim()).toBe('Export')
    expect(back.getAttribute('aria-label')).toBe('Назад')
    back.click()
    await nextTick()
    expect(getByText('Copy')).toBeTruthy()
    getByText('Export').closest('button')!.click()
    await nextTick()
    getByText('PDF').click()
    await nextTick()
    expect(pdf).toHaveBeenCalled()
    expect(document.body.querySelector('.t-dropdown-panel')).toBeNull()
  })

  it('the menu opens again at its top level', async () => {
    const list = [{ id: 'export', label: 'Export', children: [{ id: 'pdf', label: 'PDF', action: vi.fn() }] }]
    const { getByText, queryByText } = render(TActionBar, { props: { items: list } })
    getByText('⋯').click()
    await nextTick()
    getByText('Export').closest('button')!.click()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    getByText('⋯').click()
    await nextTick()
    expect(getByText('Export')).toBeTruthy()
    expect(queryByText('PDF')).toBeNull()
  })
})
