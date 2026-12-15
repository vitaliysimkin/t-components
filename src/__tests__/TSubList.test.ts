import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import TSubList from '../components/TSubList.vue'

const columns = [{ key: 'name', label: 'Name' }, { key: 'n', label: 'N' }]
const rows = Array.from({ length: 7 }, (_, i) => ({ id: i, name: `Row ${i}`, n: i }))
const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:x*', component: { template: '<i />' } }] })
const push = vi.spyOn(router, 'push')
const global = { plugins: [router] }
const make = (props: Record<string, unknown>, slots = {}) =>
  mount(TSubList, { props: { rows, columns, rowKey: 'id', ...props } as never, slots, global })

describe('TSubList', () => {
  it('shows `limit` rows, the rest behind «Show more»', async () => {
    const w = make({ limit: 3 })
    expect(w.findAll('.t-table__tr')).toHaveLength(3)
    const more = w.find('.t-sub-list__more')
    expect(more.text()).toBe('Show more · 4')
    await more.trigger('click')
    expect(w.findAll('.t-table__tr')).toHaveLength(7)
    expect(w.find('.t-sub-list__more').exists()).toBe(false)
  })

  it('a row with a route: the name is a link and the row opens it; without one it does nothing', async () => {
    const w = make({ to: (r: { id: number }) => (r.id ? `/r/${r.id}` : undefined) })
    const tr = w.findAll('.t-table__tr')
    expect(tr[1].find('a').attributes('href')).toBe('/r/1')
    expect([tr[0].find('a').exists(), tr[0].classes('is-clickable'), tr[1].classes('is-clickable')]).toEqual([false, false, true])
    await tr[0].trigger('click')
    expect(push).not.toHaveBeenCalled()
    await tr[1].trigger('click')
    expect(push).toHaveBeenLastCalledWith('/r/1')
    await tr[2].find('a').trigger('click')
    expect(push).toHaveBeenCalledTimes(2)
  })

  it('the empty text, the slots lead and cell', () => {
    const empty = make({ rows: [], emptyText: 'Немає' })
    expect([empty.text(), empty.find('table').exists(), empty.find('.t-empty--compact').exists()]).toEqual(['Немає', false, true])
    const w = make({}, { lead: '<template #default="{ row }"><i>{{ row.id }}</i></template>', 'cell-n': '<template #default="{ row }"><b>#{{ row.n }}</b></template>' })
    expect(w.find('.t-table__tr').findAll('td').map((c) => c.text())).toEqual(['0Row 0', '#0'])
  })
})
