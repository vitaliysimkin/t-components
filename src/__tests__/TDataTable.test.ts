import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TDataTable from '../components/TDataTable.vue'

const columns = [{ key: 'name', label: 'Name', sortable: true }]
const rows = [{ id: 1, name: 'b' }, { id: 2, name: null }, { id: 3, name: 'a' }]
const make = (props: Record<string, unknown>, slots = {}) =>
  mount(TDataTable, { props: { source: rows, columns, rowKey: 'id', fill: false, resizable: false, ...props } as never, slots })

describe('TDataTable', () => {
  it('passes the options, texts and slots of TTable through', async () => {
    const w = make(
      { wrap: true, frameless: true, clickable: true, rowActions: 'hover', ofText: 'з' },
      { 'row-actions': '<template #default="{ row }"><i>{{ row.id }}</i></template>' }
    )
    expect(w.classes()).toEqual(expect.arrayContaining(['is-wrap', 'is-frameless', 'is-actions-hover']))
    expect(w.findAll('.is-clickable')).toHaveLength(3)
    expect(w.findAll('.t-table__row-actions i')).toHaveLength(3)
    expect(w.find('.t-table__range').text()).toBe('1–3 з 3')
  })

  it('passes cards and the card slot through', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    const w = make({ cards: true }, { card: '<template #default="{ row }"><b>{{ row.id }}</b></template>' })
    await flushPromises()
    expect(w.findAll('tbody td').map((c) => c.text())).toEqual(['1', '2', '3'])
    vi.unstubAllGlobals()
  })

  it('sorts an array with empty values last', async () => {
    const w = make({})
    const names = () => w.findAll('tbody tr').map((r) => r.text())
    await w.find('th').trigger('click')
    expect(names()).toEqual(['a', 'b', ''])
    await w.find('th').trigger('click')
    expect(names()).toEqual(['b', 'a', ''])
  })

  it('loading, an error with retry and refresh in the place of the rows', async () => {
    const source = vi.fn().mockRejectedValueOnce(new Error('503')).mockResolvedValue({ items: rows, total: 3 })
    const w = make({ source, retryLabel: 'Повторити', loadingText: 'Чекайте' })
    await w.vm.$nextTick()
    expect(w.find('.t-table__state-cell .t-skeleton--table').attributes('aria-label')).toBe('Чекайте')
    await flushPromises()
    expect(w.find('.t-table__state-cell [role="alert"]').text()).toContain('503')
    await w.find('.t-table__state-cell button').trigger('click')
    await flushPromises()
    expect(w.findAll('tbody .t-table__tr')).toHaveLength(3)
    await (w.vm as unknown as { refresh: () => Promise<void> }).refresh()
    expect(source).toHaveBeenCalledTimes(3)
  })

  it('rows per page: the choice keeps the first shown row on the page, loads once and is saved', async () => {
    const source = vi.fn(async () => ({ items: rows, total: 1000 }))
    const w = make({ source, storageKey: 'size' })
    await flushPromises()
    await w.find('[aria-label="Page 4"]').trigger('click')
    await flushPromises()
    source.mockClear()
    w.findComponent({ name: 'TPager' }).vm.$emit('update:limit', 100)
    await flushPromises()
    expect(source.mock.calls).toEqual([[{ offset: 100, limit: 100, sort: null }]])
    expect(localStorage.getItem('size.pageSize')).toBe('100')
    make({ source, storageKey: 'size' })
    expect(source).toHaveBeenLastCalledWith({ offset: 0, limit: 100, sort: null })
  })

  it('keeps the columns the user pinned under the storage key; garbage there is ignored', async () => {
    const two = [...columns, { key: 'id', label: 'ID' }]
    const w = make({ columns: two, pinnable: true, storageKey: 'x' })
    await w.find('th[data-column="id"] .t-table__pin').trigger('click')
    expect(JSON.parse(localStorage.getItem('x.pinned')!)).toEqual({ left: ['id'], right: [] })
    const order = (t: typeof w) => t.findAll('th').map((th) => th.attributes('data-column'))
    expect(order(make({ columns: two, storageKey: 'x' }))).toEqual(['id', 'name'])
    localStorage.setItem('x.pinned', '{"left":1}')
    expect(order(make({ columns: two, storageKey: 'x' }))).toEqual(['name', 'id'])
    localStorage.clear()
  })
})
