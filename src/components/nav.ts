import type { RouteLocationRaw } from 'vue-router'

/** Where an item leads and what makes it the current one. */
export interface TNavTarget {
  to?: RouteLocationRaw | string
  /** Path of a menu item (TSidebar, TBottomNav) */
  route?: string
  /** Paths, with everything under them, where the item is the current one; decides instead of `to` and `route` */
  activeRoutes?: string[]
}

/** Row of TNavList */
export interface TNavItem extends TNavTarget {
  id: string
  label: string
  icon?: string
  group?: string
  /** Muted text at the end of the row */
  extra?: string
  disabled?: boolean
}

/** Row of TSidebar and TBottomNav */
export interface TNavMenuItem extends TNavTarget {
  route: string
  title: string
  icon: string
  color?: string
}

/** The part of vue-router's `$route` the check reads */
export interface TNavRoute {
  path: string
  name?: unknown
  params?: object
  query?: object
  matched?: readonly { name?: unknown }[]
}

/** Every given key has the same value in the current route. */
function holds(wanted: object | undefined, current: object = {}): boolean {
  return Object.entries(wanted ?? {}).every(([key, value]) =>
    value == null || String(value) === String((current as Record<string, unknown>)[key]))
}

/** Is this the item of the current page; without a router (`current` is undefined) none is. */
export function isNavItemActive(item: TNavTarget, current?: TNavRoute): boolean {
  if (!current) return false
  const { path } = current
  if (item.activeRoutes) return item.activeRoutes.some((r) => path === r || path.startsWith(`${r}/`))
  const to = item.to ?? item.route
  if (to === undefined) return false
  if (typeof to === 'string') {
    const [target, query] = to.replace(/#.*/, '').split('?')
    return path === target && holds(Object.fromEntries(new URLSearchParams(query)), current.query)
  }
  if (!holds(to.query, current.query)) return false
  if ('path' in to && to.path !== undefined) return path === to.path
  if (!('name' in to) || to.name === undefined) return false
  // A nested route keeps the item of its parent.
  return [current, ...(current.matched ?? [])].some((r) => r.name === to.name) && holds(to.params, current.params)
}
