/**
 * Smoke tests for TTable.
 *
 * NOTE: vitest is added by task #02 (`tasks/02-smoke-tests.md`). This file is
 * intentionally `@ts-nocheck`'d so it does not break `npm run typecheck` on
 * branches where vitest is not yet installed. Once #02 lands, remove the
 * `@ts-nocheck` pragma on top.
 */
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TIcon from '../components/TIcon.vue'
import TTable from '../components/TTable.vue'
import type { TTableColumn } from '../components/TTable.vue'

interface Row {
  id: number
  name: string
  age: number
}

const columns: TTableColumn<Row>[] = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true },
]

const rows: Row[] = [
  { id: 1, name: 'Ada', age: 36 },
  { id: 2, name: 'Alan', age: 41 },
  { id: 3, name: 'Grace', age: 85 },
]

describe('TTable', () => {
  it('renders one <tr> per row in tbody', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id' },
    })
    const bodyRows = wrapper.findAll('tbody tr')
    expect(bodyRows).toHaveLength(3)
  })

  it('emits update:sort when clicking a sortable header', async () => {
    let sort = null
    const wrapper = mount(TTable, {
      props: {
        columns,
        rows,
        rowKey: 'id',
        sort,
        'onUpdate:sort': (value) => {
          sort = value
          wrapper.setProps({ sort })
        },
      },
    })
    const nameHeader = wrapper.findAll('thead th')[1]
    await nameHeader.trigger('click')
    await wrapper.vm.$nextTick()
    const emitted = wrapper.emitted('update:sort')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual({ key: 'name', direction: 'asc' })

    await nameHeader.trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:sort')![1][0]).toEqual({ key: 'name', direction: 'desc' })

    await nameHeader.trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:sort')![2][0]).toEqual(null)
  })

  it('select-all emits update:selection with every rowKey', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', selectable: true },
    })
    const master = wrapper.find('thead input[type="checkbox"]')
    await master.setValue(true)
    const emitted = wrapper.emitted('update:selection')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual([1, 2, 3])
  })

  it('renders the empty slot when rows is empty and not loading', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows: [], rowKey: 'id' },
      slots: { empty: '<span class="empty-msg">Nothing here</span>' },
    })
    expect(wrapper.find('.empty-msg').exists()).toBe(true)
  })

  it('renders default empty text when no slot provided', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows: [], rowKey: 'id' },
    })
    expect(wrapper.text()).toContain('No data')
  })

  it('emits row-click with row and index', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id' },
    })
    await wrapper.findAll('tbody tr')[1].trigger('click')
    const emitted = wrapper.emitted('row-click')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual(rows[1])
    expect(emitted![0][1]).toBe(1)
  })

  it('emits row-dblclick with row and index', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id' },
    })
    await wrapper.findAll('tbody tr')[2].trigger('dblclick')
    const emitted = wrapper.emitted('row-dblclick')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual(rows[2])
    expect(emitted![0][1]).toBe(2)
  })

  it('shows no pager without pageSize', () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id' } })
    expect(wrapper.find('.t-table__footer').exists()).toBe(false)
  })

  it('pager shows the range and the page, and moves the offset by pageSize', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', pageSize: 3, offset: 3, hasMore: true },
    })
    expect(wrapper.find('.t-table__range').text()).toBe('4–6')
    expect(wrapper.find('.t-table__page').text()).toBe('Page 2')
    const prev = wrapper.find('[data-action="previous"]')
    const next = wrapper.find('[data-action="next"]')
    expect(prev.attributes('aria-label')).toBe('Previous')
    expect(next.attributes('aria-label')).toBe('Next')
    await next.trigger('click')
    await prev.trigger('click')
    expect(wrapper.emitted('update:offset')).toEqual([[6], [0]])
  })

  it('pager disables Previous on the first page and Next without hasMore', () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id', pageSize: 3 } })
    expect(wrapper.find('[data-action="previous"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-action="next"]').attributes('disabled')).toBeDefined()
  })

  it('pager with total: shows "of total" and disables Next on the last page', async () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id', pageSize: 3, total: 7 } })
    expect(wrapper.find('.t-table__range').text()).toBe('1–3 of 7')
    expect(wrapper.find('[data-action="next"]').attributes('disabled')).toBeUndefined()
    await wrapper.setProps({ offset: 6, rows: rows.slice(0, 1) })
    expect(wrapper.find('.t-table__range').text()).toBe('7–7 of 7')
    expect(wrapper.find('[data-action="next"]').attributes('disabled')).toBeDefined()
  })

  it('pager is disabled while loading', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', pageSize: 3, offset: 3, hasMore: true, loading: true },
    })
    expect(wrapper.find('[data-action="previous"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-action="next"]').attributes('disabled')).toBeDefined()
  })

  it('pager: range slot, custom labels', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', pageSize: 3, previousLabel: 'Назад', nextLabel: 'Далі', pageLabel: 'Сторінка' },
      slots: { range: '<template #range="{ from, to }">{{ from }}–{{ to }} · newest first</template>' },
    })
    expect(wrapper.find('.t-table__range').text()).toBe('1–3 · newest first')
    expect(wrapper.find('.t-table__page').text()).toBe('Сторінка 1')
    expect(wrapper.find('[data-action="previous"]').attributes('title')).toBe('Назад')
    expect(wrapper.find('[data-action="next"]').attributes('aria-label')).toBe('Далі')
  })

  it('adds is-sticky-header only with stickyHeader', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id' },
    })
    expect(wrapper.classes()).not.toContain('is-sticky-header')
    await wrapper.setProps({ stickyHeader: true })
    expect(wrapper.classes()).toContain('is-sticky-header')
  })

  it('expanded: a full-width details row under each expanded row', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', expanded: [2] },
      slots: { expanded: '<template #expanded="{ row }"><p class="details">{{ row.name }} details</p></template>' },
    })
    const trs = wrapper.findAll('tbody tr')
    expect(trs).toHaveLength(4)
    expect(trs[1].classes()).toContain('is-expanded')
    expect(trs[1].attributes('aria-expanded')).toBe('true')
    expect(trs[0].attributes('aria-expanded')).toBe('false')
    expect(trs[2].classes()).toContain('t-table__details-row')
    const cell = trs[2].find('td')
    expect(cell.attributes('colspan')).toBe('3')
    expect(cell.text()).toBe('Alan details')
    await wrapper.setProps({ expanded: [] })
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.find('.details').exists()).toBe(false)
  })

  it('expanded without the slot renders no details row', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', expanded: [1] },
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.find('tbody tr').attributes('aria-expanded')).toBeUndefined()
  })
  it('resizable: a grip per header only with resizable', async () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id' } })
    expect(wrapper.find('.t-table__resizer').exists()).toBe(false)
    await wrapper.setProps({ resizable: true })
    const grips = wrapper.findAll('.t-table__resizer')
    expect(grips).toHaveLength(3)
    expect(grips[0].attributes('role')).toBe('separator')
    expect(grips[0].attributes('aria-label')).toBe('Resize column')
    expect(grips.map((g) => g.classes().includes('is-edge'))).toEqual([false, false, true])
  })

  it('resizable: widths set the col widths and a fixed layout', () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', resizable: true, widths: { id: 80, name: 200, age: 90 } },
    })
    const cols = wrapper.findAll('col')
    expect(cols[1].attributes('style')).toContain('width: 200px')
    expect(wrapper.classes()).toContain('is-fixed-layout')
    expect(wrapper.find('table').attributes('style')).toContain('width: 370px')
  })

  it('resizable: arrow keys on the grip change the width and emit update:widths', async () => {
    const wrapper = mount(TTable, {
      props: {
        columns: columns.map((c) => ({ ...c, minWidth: 40 })),
        rows,
        rowKey: 'id',
        resizable: true,
        widths: { id: 80, name: 200, age: 90 },
      },
    })
    const grip = wrapper.findAll('.t-table__resizer')[1]
    await grip.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:widths')![0][0]).toEqual({ id: 80, name: 210, age: 90 })
    await grip.trigger('keydown', { key: 'ArrowLeft', shiftKey: true })
    expect(wrapper.emitted('update:widths')![1][0]).toEqual({ id: 80, name: 160, age: 90 })
  })

  it('resizable: dragging the grip resizes, keeps the minimum and does not sort', async () => {
    const wrapper = mount(TTable, {
      attachTo: document.body,
      props: {
        columns: columns.map((c) => ({ ...c, minWidth: 60 })),
        rows,
        rowKey: 'id',
        resizable: true,
        widths: { id: 80, name: 200, age: 90 },
      },
    })
    const grip = wrapper.findAll('.t-table__resizer')[0]
    await grip.trigger('pointerdown', { clientX: 100, button: 0 })
    expect(wrapper.find('thead th').classes()).toContain('is-resize-edge')
    expect(wrapper.find('tbody td').classes()).toContain('is-resize-edge')
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 150 }))
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('col')[0].attributes('style')).toContain('width: 130px')
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 0 }))
    window.dispatchEvent(new MouseEvent('pointerup', { clientX: 0 }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:widths')![0][0]).toEqual({ id: 60, name: 200, age: 90 })
    expect(wrapper.find('thead th').classes()).not.toContain('is-resize-edge')
    await grip.trigger('click')
    expect(wrapper.emitted('update:sort')).toBeUndefined()
    wrapper.unmount()
  })

  it('checkboxes: the mixed state, texts, a click does not click the row', async () => {
    const wrapper = mount(TTable, {
      attachTo: document.body, // a detached box fires no change on click
      props: { columns, rows, rowKey: 'id', selectable: true, selection: [1], selectAllLabel: 'Усі', deselectAllLabel: 'Жодного', selectRowLabel: (n: number) => `Рядок ${n}` },
    })
    await wrapper.vm.$nextTick()
    const boxes = wrapper.findAll('input[type="checkbox"]')
    expect(wrapper.findAll('.t-checkbox.t-table__checkbox')).toHaveLength(4)
    expect((boxes[0].element as HTMLInputElement).indeterminate).toBe(true)
    expect(boxes[0].attributes('aria-label')).toBe('Усі')
    expect(boxes[2].attributes('aria-label')).toBe('Рядок 2')
    await boxes[2].trigger('click')
    expect(wrapper.emitted('update:selection')![0][0]).toEqual([1, 2])
    expect(wrapper.emitted('row-click')).toBeUndefined()
    await wrapper.setProps({ selection: [1, 2, 3] })
    expect(boxes[0].attributes('aria-label')).toBe('Жодного')
    expect((boxes[0].element as HTMLInputElement).indeterminate).toBe(false)
    wrapper.unmount()
  })

  it('options are classes; none by default', async () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id' } })
    expect(wrapper.classes().filter((c) => c.startsWith('is-'))).toEqual([])
    expect(wrapper.find('.is-clickable').exists()).toBe(false)
    await wrapper.setProps({ wrap: true, frameless: true, rowActions: 'hover', clickable: (r: Row) => r.id === 2 })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['is-wrap', 'is-frameless', 'is-actions-hover']))
    expect(wrapper.findAll('.is-clickable')).toHaveLength(1)
    await wrapper.setProps({ clickable: true })
    expect(wrapper.findAll('.is-clickable')).toHaveLength(3)
  })

  it('row actions: a column at the end, a click does not click the row', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', loading: false },
      slots: { 'row-actions': '<template #default="{ row }"><button>{{ row.name }}</button></template>' },
    })
    const button = wrapper.find('tbody tr td:last-child button')
    expect(button.text()).toBe('Ada')
    await button.trigger('click')
    expect(wrapper.emitted('row-click')).toBeUndefined()
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('.t-table__state-cell').attributes('colspan')).toBe('4')
  })

  it('truncate: the full text in the title', async () => {
    const wrapper = mount(TTable, { props: { columns: [{ key: 'name', label: 'Name', truncate: true }], rows, rowKey: 'id' } })
    const cell = wrapper.find('td.is-truncate')
    await cell.trigger('mouseenter')
    expect(cell.attributes('title')).toBe('Ada')
  })

  it('cards on a phone: the cells with labels, or the card slot', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    const plain = mount(TTable, { props: { columns, rows, rowKey: 'id', cards: true } })
    await plain.vm.$nextTick()
    expect(plain.classes()).toContain('is-cards')
    expect(plain.findAll('tbody tr')[0].findAll('.t-table__card-label').map((l) => l.text())).toEqual(['Name', 'Age'])
    const own = mount(TTable, {
      props: { columns, rows, rowKey: 'id', cards: true },
      slots: { card: '<template #default="{ row }"><b>{{ row.name }}</b></template>' },
    })
    await own.vm.$nextTick()
    expect(own.findAll('tbody td').map((c) => c.text())).toEqual(['Ada', 'Alan', 'Grace'])
    const off = mount(TTable, { props: { columns, rows, rowKey: 'id' } })
    await off.vm.$nextTick()
    expect(off.classes()).not.toContain('is-cards')
    vi.unstubAllGlobals()
  })

  it('texts of the states and the pager', async () => {
    const wrapper = mount(TTable, {
      props: { columns, rows: [], rowKey: 'id', emptyText: 'Порожньо', loadingText: 'Чекайте', pageSize: 3, total: 7, ofText: 'з', pagesLabel: 'Сторінки' },
    })
    expect(wrapper.find('.t-table__state-cell').text()).toBe('Порожньо')
    expect(wrapper.find('.t-table__range').text()).toBe('')
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('.t-table__state-cell .t-skeleton').attributes('aria-label')).toBe('Чекайте')
    expect(wrapper.findAll('.t-skeleton__row')).toHaveLength(3)
    await wrapper.setProps({ loading: false, rows })
    expect(wrapper.find('.t-table__range').text()).toBe('1–3 з 7')
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Сторінки')
  })

  it('client sort keeps empty values last in both directions', async () => {
    const list = [{ id: 1, name: null }, { id: 2, name: 'b' }, { id: 3, name: 'a' }]
    const wrapper = mount(TTable, { props: { columns, rows: list, rowKey: 'id', clientSideSort: true, sort: { key: 'name', direction: 'asc' } } })
    const ids = () => wrapper.findAll('tbody tr').map((r) => r.find('td').text())
    expect(ids()).toEqual(['3', '2', '1'])
    await wrapper.setProps({ sort: { key: 'name', direction: 'desc' } })
    expect(ids()).toEqual(['2', '3', '1'])
  })

  it('row actions in the fixed layout: the column is never narrower than the buttons, also in a window that zooms open', async () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    // The window around it opens with a zoom: the rect is scaled, the layout width is not.
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 179.4 * 0.2 } as DOMRect)
    const real = window.getComputedStyle.bind(window)
    const style = vi.spyOn(window, 'getComputedStyle').mockImplementation((el) =>
      el.classList.contains('t-table__row-actions') ? ({ width: '179.4px' } as CSSStyleDeclaration) : real(el)
    )
    const wrapper = mount(TTable, {
      props: { columns, rows, rowKey: 'id', resizable: true, widths: { id: 60, name: 120, age: 60 } },
      slots: { 'row-actions': '<button>Open</button>' },
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('col.t-table__col--actions').attributes('style')).toContain('width: 180px')
    rect.mockRestore()
    style.mockRestore()
    vi.unstubAllGlobals()
  })

  it('fill: an edge with more rows beyond it has a shadow', async () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id', fill: true }, attachTo: document.body })
    const box = wrapper.find<HTMLElement>('.t-table__scroll')
    Object.defineProperty(box.element, 'scrollHeight', { value: 300 })
    Object.defineProperty(box.element, 'clientHeight', { value: 100 })
    const on = () => wrapper.findAll('.t-table__edge').map((e) => e.classes('is-on'))
    await box.trigger('scroll')
    expect(on()).toEqual([false, true])
    box.element.scrollTop = 200
    await box.trigger('scroll')
    expect(on()).toEqual([true, false])
    wrapper.unmount()
  })

  it('fill: new rows keep the scroll position, though the measurement narrows the table for a moment', async () => {
    const wrapper = mount(TTable, { props: { columns, rows, rowKey: 'id', fill: true }, attachTo: document.body })
    await wrapper.vm.$nextTick()
    const box = wrapper.find('.t-table__scroll').element
    const table = box.querySelector('table')!
    // jsdom has no layout: like a browser, cut the position while the table is as narrow as the box
    const at = { scrollLeft: 0, scrollTop: 0 }
    let cuts = 0
    for (const side of ['scrollLeft', 'scrollTop'] as const) {
      Object.defineProperty(box, side, {
        get: () => {
          if (table.style.width === '100%') at[side] = 0
          return at[side]
        },
        set: (v: number) => { at[side] = v },
      })
    }
    const insert = vi.spyOn(table.tBodies[0]!, 'insertBefore').mockImplementation(function (this: Node, node, before) {
      if ((node as Element).getAttribute?.('aria-hidden') === 'true') cuts += box.scrollLeft + box.scrollTop + 1
      return Node.prototype.insertBefore.call(this, node, before) as never
    })
    box.scrollLeft = 120
    box.scrollTop = 40
    await wrapper.setProps({ rows: rows.map((r) => ({ ...r, age: r.age + 1 })) })
    expect(cuts).toBeGreaterThan(0)
    expect([box.scrollLeft, box.scrollTop]).toEqual([120, 40])
    insert.mockRestore()
    wrapper.unmount()
  })

  describe('pinned columns', () => {
    const widths = { id: 60, name: 200, age: 90 }
    const pinnedColumns: TTableColumn<Row>[] = [
      { key: 'id', label: 'ID', pin: 'right' },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'age', label: 'Age', pin: 'left', pinnable: false },
    ]
    const order = (w: ReturnType<typeof mount>) => w.findAll('thead th').map((th) => th.attributes('data-column') ?? 'rest')
    const base = { columns: pinnedColumns, rows, rowKey: 'id', resizable: true, widths }

    it('stand at their edge with the free width before the right ones, in the header, the cells and the cols', () => {
      const wrapper = mount(TTable, { props: base })
      expect(order(wrapper)).toEqual(['age', 'name', 'rest', 'id'])
      expect(wrapper.findAll('tbody tr')[0].findAll('td').map((td) => td.text())).toEqual(['36', 'Ada', '', '1'])
      expect(wrapper.findAll('col').map((c) => c.attributes('data-column') ?? 'rest')).toEqual(['age', 'name', 'rest', 'id'])
      const [age, name, , id] = wrapper.findAll('tbody tr')[0].findAll('td')
      expect(age.classes()).toEqual(expect.arrayContaining(['is-pinned', 'is-pin-edge-left']))
      expect(age.attributes('style')).toContain('left: 0px')
      expect(name.classes()).not.toContain('is-pinned')
      expect(id.classes()).toEqual(expect.arrayContaining(['is-pinned', 'is-pin-edge-right']))
      expect(id.attributes('style')).toContain('right: 0px')
    })

    it('several on a side stack by their widths; the checkboxes and the row actions stick with them', () => {
      const wrapper = mount(TTable, {
        props: { ...base, selectable: true, columns: [{ key: 'id', label: 'ID', pin: 'left' }, { key: 'name', label: 'Name', pin: 'left' }, { key: 'age', label: 'Age', pin: 'right' }] },
        slots: { 'row-actions': '<button>Open</button>' },
      })
      const cells = wrapper.findAll('tbody tr')[0].findAll('td')
      expect(cells[0].classes()).toContain('is-pinned')
      expect(cells[1].attributes('style')).toContain('2.25rem + 0px')
      expect(cells[2].attributes('style')).toContain('2.25rem + 60px')
      expect(cells[cells.length - 1].classes()).toEqual(expect.arrayContaining(['t-table__td--actions', 'is-pinned']))
    })

    it('without pins nothing changes; rest="before-last" puts the free width before the last column', async () => {
      const wrapper = mount(TTable, { props: { ...base, columns } })
      expect(order(wrapper)).toEqual(['id', 'name', 'age', 'rest'])
      expect(wrapper.classes()).not.toContain('has-pins')
      await wrapper.setProps({ rest: 'before-last' })
      expect(order(wrapper)).toEqual(['id', 'name', 'rest', 'age'])
    })

    it('the grip of a column at the right edge grows it to the left', async () => {
      const wrapper = mount(TTable, { props: { ...base, columns: pinnedColumns.map((c) => ({ ...c, minWidth: 40 })) } })
      await wrapper.find('th[data-column="id"] .t-table__resizer').trigger('keydown', { key: 'ArrowLeft' })
      expect(wrapper.emitted('update:widths')![0][0]).toEqual({ ...widths, id: 70 })
    })

    it('resizable: false: no grip, its own width wins over a saved one', () => {
      const wrapper = mount(TTable, {
        props: { ...base, columns: pinnedColumns.map((c) => (c.key === 'id' ? { ...c, width: '56px', resizable: false } : c)), widths: { ...widths, id: 220 } },
      })
      expect(wrapper.find('th[data-column="id"] .t-table__resizer').exists()).toBe(false)
      expect(wrapper.find('th[data-column="name"] .t-table__resizer').exists()).toBe(true)
      expect(wrapper.find('col[data-column="id"]').attributes('style')).toContain('width: 56px')
    })

    it('pinnable: the user pins and unpins, the icon tells the state, a locked column has no pin', async () => {
      const wrapper = mount(TTable, { props: { ...base, pinnable: true }, attachTo: document.body })
      const pin = (key: string) => wrapper.find(`th[data-column="${key}"] .t-table__pin`)
      expect(pin('age').exists()).toBe(false)
      expect(pin('name').attributes('aria-label')).toBe('Pin column: Name')
      expect(pin('id').attributes('aria-label')).toBe('Unpin column: ID')
      const glyph = (key: string) => pin(key).findComponent(TIcon).props('icon')
      expect([glyph('name'), glyph('id')]).toEqual(['ticon:pin', 'ticon:pin-filled'])
      await pin('name').trigger('click')
      expect(wrapper.emitted('update:pinned')![0][0]).toEqual({ left: ['name', 'age'], right: ['id'] })
      expect(wrapper.emitted('update:sort')).toBeUndefined()
      expect(order(wrapper)).toEqual(['name', 'age', 'rest', 'id'])
      expect(glyph('name')).toBe('ticon:pin-filled')
      await wrapper.vm.$nextTick()
      expect(document.activeElement).toBe(pin('name').element)
      await pin('id').trigger('click')
      expect(wrapper.emitted('update:pinned')![1][0]).toEqual({ left: ['name', 'age'], right: [] })
      // pinned again: at its own side
      await pin('id').trigger('click')
      expect(wrapper.emitted('update:pinned')![2][0]).toEqual({ left: ['name', 'age'], right: ['id'] })
      wrapper.unmount()
    })

    it('pinned wins over column.pin, except for a locked column', () => {
      const wrapper = mount(TTable, { props: { ...base, pinned: { left: ['name'], right: ['age'] } } })
      expect(order(wrapper)).toEqual(['name', 'age', 'id', 'rest'])
    })

    it('pinFrom: nothing is pinned in a narrower table; the shadow only while cells are hidden', async () => {
      let width = 400
      Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => width, configurable: true })
      Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { get: () => 900, configurable: true })
      const resize: (() => void)[] = []
      vi.stubGlobal('ResizeObserver', class { constructor(f: () => void) { resize.push(f) } observe() {} disconnect() {} })
      const wrapper = mount(TTable, { props: { ...base, pinnable: true, pinFrom: 480 } })
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.is-pinned').exists()).toBe(false)
      expect(wrapper.find('.t-table__pin').exists()).toBe(false)
      width = 600
      resize.forEach((f) => f())
      await wrapper.vm.$nextTick()
      await wrapper.vm.$nextTick()
      expect(order(wrapper)).toEqual(['age', 'name', 'rest', 'id'])
      expect(wrapper.classes()).toContain('is-hidden-right')
      expect(wrapper.classes()).not.toContain('is-hidden-left')
      const box = wrapper.find('.t-table__scroll')
      box.element.scrollLeft = 300
      await box.trigger('scroll')
      expect(wrapper.classes()).toContain('is-hidden-left')
      expect(wrapper.classes()).not.toContain('is-hidden-right')
      delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth
      delete (HTMLElement.prototype as { scrollWidth?: number }).scrollWidth
      vi.unstubAllGlobals()
    })
  })
})
