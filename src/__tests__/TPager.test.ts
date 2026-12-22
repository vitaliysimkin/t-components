import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TPager from '../components/TPager.vue'

const make = (props: Record<string, unknown>, slots = {}) => {
  const w = mount(TPager, { props: { offset: 0, limit: 10, ...props }, slots })
  const off = (a: string) => w.find(`[data-action="${a}"]`).attributes('disabled') !== undefined
  return { w, range: () => w.find('.t-pager__range').text(), disabled: () => [off('previous'), off('next')] }
}

describe('TPager', () => {
  it('first, middle and last page with a total', async () => {
    const { w, range, disabled } = make({ total: 25 })
    expect([range(), disabled()]).toEqual(['1–10 of 25', [true, false]])
    await w.setProps({ offset: 10 })
    expect(disabled()).toEqual([false, false])
    await w.find('[data-action="previous"]').trigger('click')
    await w.find('[data-action="next"]').trigger('click')
    expect(w.emitted('update:offset')).toEqual([[0], [20]])
    await w.setProps({ offset: 20 })
    expect([range(), disabled(), w.find('[aria-current="page"]').text()]).toEqual(['21–25 of 25', [false, true], '3'])
  })

  it('unknown total: hasMore and count', async () => {
    const { w, range, disabled } = make({ hasMore: true })
    expect([range(), disabled()]).toEqual(['1–10', [true, false]])
    await w.setProps({ offset: 10, hasMore: false, count: 4 })
    expect([range(), disabled()]).toEqual(['11–14', [false, true]])
  })

  it('no rows: no range; loading blocks the buttons', () => {
    expect(make({ total: 0 }).range()).toBe('')
    expect(make({ offset: 10, total: 25, loading: true }).disabled()).toEqual([true, true])
  })

  it('texts and the range slot', () => {
    const { w, range } = make({ total: 25, pageLabel: 'Сторінка', ofText: 'з', ariaLabel: 'Сторінки', previousLabel: 'Назад', nextLabel: 'Далі' })
    expect([range(), w.find('[aria-current]').attributes('aria-label'), w.find('nav').attributes('aria-label')]).toEqual(['1–10 з 25', 'Сторінка 1', 'Сторінки'])
    expect(w.findAll('[data-action]').map((b) => b.attributes('title'))).toEqual(['Назад', 'Далі'])
    expect(make({ total: 25 }, { range: '<template #default="s">{{ s.to }}/{{ s.total }}/{{ s.page }}</template>' }).range()).toBe('10/25/1')
  })

  it('the pages: both ends and those around the current one; a click goes there', async () => {
    const { w } = make({ total: 2410, limit: 50 })
    const text = () => w.findAll('.t-pager__nav > .t-pager__number, .t-pager__nav > span').map((x) => x.text()).join(' ')
    expect(text()).toBe('1 2 3 4 5 … 49')
    await w.setProps({ offset: 1000 })
    expect(text()).toBe('1 … 20 21 22 … 49')
    await w.setProps({ offset: 2400 })
    expect(text()).toBe('1 … 45 46 47 48 49')
    await w.find('[aria-label="Page 46"]').trigger('click')
    expect(w.emitted('update:offset')).toEqual([[2250]])
    await w.setProps({ total: 5, offset: 0 })
    expect(text()).toBe('1')
  })

  it('limits: the range opens the choice of the rows per page; without them it is a text', async () => {
    const { w, range } = make({ total: 95, limits: [10, 50] })
    expect(range()).toBe('1–10 of 95')
    expect(w.find('.t-pager__range svg').exists()).toBe(false)
    await w.find('button.t-pager__range').trigger('click')
    const items = [...document.querySelectorAll<HTMLElement>('.t-menu__item')]
    expect(items.map((x) => x.textContent!.trim())).toEqual(['10', '50'])
    items[1]!.click()
    expect(w.emitted('update:limit')).toEqual([[50]])
    expect(make({ total: 95 }).w.find('button.t-pager__range').exists()).toBe(false)
  })
})
