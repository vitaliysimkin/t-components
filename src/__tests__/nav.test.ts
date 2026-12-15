import { describe, it, expect } from 'vitest'
import { isNavItemActive } from '../components/nav'

describe('isNavItemActive', () => {
  it('path: the same path only, query when the item names it', () => {
    expect(isNavItemActive({ to: '/a' }, { path: '/a', query: { x: '1' } })).toBe(true)
    expect(isNavItemActive({ route: '/a' }, { path: '/a/b' })).toBe(false)
    expect(isNavItemActive({ to: { path: '/a' } }, { path: '/a' })).toBe(true)
    expect(isNavItemActive({ to: '/a?tab=x#top' }, { path: '/a', query: { tab: 'x' } })).toBe(true)
    expect(isNavItemActive({ to: '/a?tab=x' }, { path: '/a', query: { tab: 'y' } })).toBe(false)
  })

  it('activeRoutes decide instead of the path and cover what is under them', () => {
    const item = { route: '/a', activeRoutes: ['/b'] }
    expect(isNavItemActive(item, { path: '/a' })).toBe(false)
    expect(isNavItemActive(item, { path: '/b/1' })).toBe(true)
    expect(isNavItemActive(item, { path: '/bc' })).toBe(false)
  })

  it('route name: with its params, also from a nested route', () => {
    const item = { to: { name: 'section', params: { id: 1 } } }
    expect(isNavItemActive(item, { path: '/s/1', name: 'section', params: { id: '1' } })).toBe(true)
    expect(isNavItemActive(item, { path: '/s/2', name: 'section', params: { id: '2' } })).toBe(false)
    const nested = { path: '/s/1/log', name: 'log', params: { id: '1' }, matched: [{ name: 'section' }, { name: 'log' }] }
    expect(isNavItemActive(item, nested)).toBe(true)
    expect(isNavItemActive({ to: { name: 'other' } }, nested)).toBe(false)
  })

  it('no router or no address: not active', () => {
    expect(isNavItemActive({ to: '/a' })).toBe(false)
    expect(isNavItemActive({}, { path: '/' })).toBe(false)
  })
})
