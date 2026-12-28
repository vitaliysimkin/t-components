import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import readme from '../../README.md?raw'

const html = document.documentElement
const own = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')!

function replaceStorage(d: PropertyDescriptor) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...d })
}
const unavailable = () =>
  replaceStorage({
    get() {
      throw new DOMException('denied', 'SecurityError')
    },
  })
const full = () =>
  replaceStorage({
    value: {
      getItem: () => null,
      setItem() {
        throw new DOMException('full', 'QuotaExceededError')
      },
    },
  })

let systemDark: boolean

beforeEach(() => {
  vi.resetModules()
  systemDark = true
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: systemDark && query.includes('dark'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  html.className = ''
  html.removeAttribute('data-t-motion')
})

afterEach(() => {
  Object.defineProperty(globalThis, 'localStorage', own)
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe.each([
  ['unavailable', unavailable],
  ['full', full],
])('localStorage is %s', (_, replace) => {
  beforeEach(replace)

  it('the theme loads as auto and a change applies', async () => {
    const { currentTheme } = await import('../composables/useTheme')
    expect(currentTheme.value).toBe('auto')
    expect(html.className).toBe('dark')
    currentTheme.value = 'light'
    await nextTick()
    expect(html.className).toBe('light')
  })

  it('the motion loads as auto and a change applies', async () => {
    const { currentMotion, motionLevel, setMotion } = await import('../composables/useMotion')
    expect(currentMotion.value).toBe('auto')
    expect(html.getAttribute('data-t-motion')).toBe('full')
    setMotion('off')
    expect(currentMotion.value).toBe('off')
    expect(motionLevel.value).toBe('off')
    expect(html.getAttribute('data-t-motion')).toBe('off')
  })
})

describe('saved theme', () => {
  // The start script of the README must choose the same class as the module.
  const script = readme.match(/<script>\n([^]*?)<\/script>/)![1]!

  it.each([
    // saved, dark system, currentTheme, class
    [null, true, 'auto', 'dark'],
    [null, false, 'auto', 'light'],
    ['auto', true, 'auto', 'dark'],
    ['light', true, 'light', 'light'],
    ['dark', false, 'dark', 'dark'],
    ['system', true, 'auto', 'dark'],
    ['system', false, 'auto', 'light'],
    ['', true, 'auto', 'dark'],
  ])('%j with a dark system %j is %s, class %s', async (saved, dark, theme, name) => {
    systemDark = dark
    if (saved !== null) localStorage.setItem('theme', saved)

    new Function(script)()
    expect(html.className).toBe(name)

    html.className = ''
    const { currentTheme } = await import('../composables/useTheme')
    expect(currentTheme.value).toBe(theme)
    expect(html.className).toBe(name)
    expect(localStorage.getItem('theme')).toBe(saved)
  })

  it('the start script works without localStorage', () => {
    unavailable()
    new Function(script)()
    expect(html.className).toBe('dark')
  })

  it('a change is saved', async () => {
    const { currentTheme } = await import('../composables/useTheme')
    currentTheme.value = 'light'
    await nextTick()
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
