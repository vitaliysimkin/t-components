import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import TLink from '../components/TLink.vue'

describe('TLink', () => {
  it('without a router: string to → href, object to → text', () => {
    const a = render(TLink, { props: { to: '/a', label: 'A' } }).getByRole('link', { name: 'A' })
    expect(a.getAttribute('href')).toBe('/a')
    const { getByText } = render(TLink, { props: { to: { path: '/b' }, label: 'B' } })
    expect(getByText('B').tagName).toBe('SPAN')
  })

  it('with a router: RouterLink', () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:x*', component: { template: '<i />' } }] })
    const { getByRole } = render(TLink, { props: { to: { path: '/b' } }, slots: { default: 'B' }, global: { plugins: [router] } })
    expect(getByRole('link', { name: 'B' }).getAttribute('href')).toBe('/b')
  })

  it('external works only with href', () => {
    const { container } = render(TLink, { props: { href: 'https://x.y', external: true, label: 'X' } })
    const a = container.querySelector('a')!
    expect([a.target, a.rel]).toEqual(['_blank', 'noopener noreferrer'])
    expect(a.querySelector('.t-link__mark')).not.toBeNull()
    const inner = render(TLink, { props: { to: '/a', external: true, label: 'A' } }).getByRole('link', { name: 'A' })
    expect(inner.hasAttribute('target')).toBe(false)
  })
})
