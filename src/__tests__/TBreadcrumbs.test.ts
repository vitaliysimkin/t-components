import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import TBreadcrumbs from '../components/TBreadcrumbs.vue'

const items = [
  { title: 'Home', to: '/' },
  { title: 'Docs', to: { path: '/docs' } },
  { title: 'Page' },
]

describe('TBreadcrumbs', () => {
  it('renders nav > ol with label; last item has aria-current="page"', () => {
    const { container } = render(TBreadcrumbs, { props: { items: [{ title: 'A', to: '/a' }, { title: 'B' }], label: 'Path' } })
    const nav = container.querySelector('nav.t-breadcrumbs')!
    expect(nav.getAttribute('aria-label')).toBe('Path')
    const lis = nav.querySelectorAll('ol > li')
    expect(lis).toHaveLength(2)
    expect(lis[0].querySelector('[aria-current]')).toBeNull()
    expect(lis[1].querySelector('span')!.getAttribute('aria-current')).toBe('page')
  })

  it('without a router: string to → <a href>, object to → span', () => {
    const { container } = render(TBreadcrumbs, { props: { items } })
    const lis = container.querySelectorAll('li')
    expect(lis[0].querySelector('a')!.getAttribute('href')).toBe('/')
    expect(lis[1].querySelector('a')).toBeNull()
    expect(lis[1].querySelector('span')!.textContent).toBe('Docs')
  })

  it('with a router: to → RouterLink', async () => {
    const Stub = { template: '<div />' }
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: Stub }, { path: '/docs', component: Stub }],
    })
    router.push('/')
    await router.isReady()
    const { container } = render(TBreadcrumbs, { props: { items }, global: { plugins: [router] } })
    const links = container.querySelectorAll('a')
    expect(links).toHaveLength(2)
    expect(links[1].getAttribute('href')).toBe('/docs')
    expect(container.querySelectorAll('li')[2].querySelector('span')!.getAttribute('aria-current')).toBe('page')
  })
})
