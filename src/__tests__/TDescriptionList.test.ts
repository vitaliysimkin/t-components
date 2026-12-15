import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import TDescriptionList from '../components/TDescriptionList.vue'

const dd = (c: Element) => [...c.querySelectorAll('dd')].map(e => e.textContent?.trim())

describe('TDescriptionList', () => {
  it('draws names and values; an empty value is a dash, zero is not', () => {
    const { container } = render(TDescriptionList, {
      props: { items: [{ label: 'Name', value: 'Acme' }, { label: 'Count', value: 0 }, { label: 'Note' }, { label: 'Tag', value: '' }] },
    })
    expect([...container.querySelectorAll('dt')].map(e => e.textContent?.trim())).toEqual(['Name', 'Count', 'Note', 'Tag'])
    expect(dd(container)).toEqual(['Acme', '0', '—', '—'])
    expect([...container.querySelector('dl')!.classList])
      .toEqual(['t-description-list', 't-description-list--columns', 't-description-list--default'])
  })

  it('takes the layout, stripes and size', () => {
    const { container } = render(TDescriptionList, { props: { items: [], layout: 'ends', striped: true, size: 'small' } })
    expect([...container.querySelector('dl')!.classList])
      .toEqual(expect.arrayContaining(['t-description-list--ends', 't-description-list--striped', 't-description-list--small']))
  })

  it('draws the icon, the tag of a tone and links with and without a router', () => {
    const items = [{ label: 'A', value: 'ok', tone: 'success' as const, icon: 'ticon:info' }, { label: 'B', value: 'go', to: '/b' }]
    const plain = render(TDescriptionList, { props: { items } })
    expect(plain.container.querySelector('dt [data-icon], dt svg')).not.toBeNull()
    expect(plain.getByText('ok').classList).toContain('t-tag--green')
    expect(plain.getByText('go').getAttribute('href')).toBe('/b')
    plain.unmount()
    const router = createRouter({ history: createMemoryHistory('/app/'), routes: [{ path: '/:p(.*)', component: { render: () => null } }] })
    const routed = render(TDescriptionList, { props: { items }, global: { plugins: [router] } })
    expect(routed.getByText('go').getAttribute('href')).toBe('/app/b')
  })

  it('has slots for the label, the value and own rows', () => {
    const { container } = render(TDescriptionList, {
      props: { items: [{ key: 'a', label: 'A', value: 1 }] },
      slots: { label: '<template #label="{ item }">L-{{ item.key }}</template>', value: '<template #value="{ item }">V-{{ item.value }}</template>', default: '<dt>own</dt><dd>row</dd>' },
    })
    expect([...container.querySelectorAll('dt')].map(e => e.textContent?.trim())).toEqual(['L-a', 'own'])
    expect(dd(container)).toEqual(['V-1', 'row'])
  })
})
