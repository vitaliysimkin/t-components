import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/vue'
import { nextTick } from 'vue'
import TAppBar from '../components/TAppBar.vue'

type Cb = (entries: { contentRect: { width: number } }[]) => void
let resize: Cb | undefined

afterEach(() => {
  vi.unstubAllGlobals()
  resize = undefined
})

const stubObserver = () =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: Cb) {
        resize = cb
      }
      observe() {}
      disconnect() {}
    }
  )

describe('TAppBar', () => {
  it('renders start, default and end zones in order', () => {
    const { container } = render(TAppBar, {
      slots: { start: '<i>S</i>', default: '<i>D</i>', end: '<i>E</i>' },
    })
    const zones = [...container.querySelector('.t-app-bar')!.children]
    expect(zones.map(z => z.className)).toEqual(['t-app-bar__start', 't-app-bar__main', 't-app-bar__end'])
    expect(zones.map(z => z.textContent)).toEqual(['S', 'D', 'E'])
  })

  it('omits empty start and end zones', () => {
    const { container } = render(TAppBar, { slots: { default: 'D' } })
    expect(container.querySelector('.t-app-bar__start')).toBeNull()
    expect(container.querySelector('.t-app-bar__end')).toBeNull()
  })

  it('compact prop sets the class', () => {
    const { container } = render(TAppBar, { props: { compact: true } })
    expect(container.querySelector('.t-app-bar--compact')).not.toBeNull()
  })

  it('without the prop, compact follows the measured width (<= 720px)', async () => {
    stubObserver()
    const { container } = render(TAppBar)
    const bar = container.querySelector('.t-app-bar')!
    expect(bar.classList.contains('t-app-bar--compact')).toBe(false)
    resize!([{ contentRect: { width: 720 } }])
    await nextTick()
    expect(bar.classList.contains('t-app-bar--compact')).toBe(true)
    resize!([{ contentRect: { width: 721 } }])
    await nextTick()
    expect(bar.classList.contains('t-app-bar--compact')).toBe(false)
  })

  it('an explicit compact=false wins over a narrow width', async () => {
    stubObserver()
    const { container } = render(TAppBar, { props: { compact: false } })
    resize!([{ contentRect: { width: 300 } }])
    await nextTick()
    expect(container.querySelector('.t-app-bar--compact')).toBeNull()
  })
})
