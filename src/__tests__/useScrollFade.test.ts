import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { defineComponent, effectScope, h, nextTick, ref, withDirectives } from 'vue'
import { attachScrollFade, useScrollFade, vScrollFade } from '../composables/useScrollFade'

function box(axis: 'x' | 'y' = 'y', content = 300) {
  const el = document.createElement('div')
  const [scroll, client] = axis === 'y' ? ['scrollHeight', 'clientHeight'] : ['scrollWidth', 'clientWidth']
  Object.defineProperty(el, scroll!, { value: content })
  Object.defineProperty(el, client!, { value: 100 })
  return el
}
const fade = (el: HTMLElement) => [el.style.getPropertyValue('--t-fade-start'), el.style.getPropertyValue('--t-fade-end')]

describe('useScrollFade', () => {
  it.each(['x', 'y'] as const)('axis %s: fades only an edge with more beyond it', async (axis) => {
    const el = box(axis)
    const pos = axis === 'y' ? 'scrollTop' : 'scrollLeft'
    const stop = attachScrollFade(el, axis)
    expect(fade(el)).toEqual(['0px', '28px'])
    el[pos] = 100
    await fireEvent.scroll(el)
    expect(fade(el)).toEqual(['28px', '28px'])
    el[pos] = 200
    await fireEvent.scroll(el)
    expect(fade(el)).toEqual(['28px', '0px'])
    stop()
    expect(el.className).toBe('')
    expect(fade(el)).toEqual(['', ''])
    el[pos] = 0
    await fireEvent.scroll(el)
    expect(fade(el)).toEqual(['', ''])
  })

  it('no fade when everything fits', () => {
    const el = box('y', 100)
    attachScrollFade(el)
    expect(fade(el)).toEqual(['0px', '0px'])
  })

  it('follows the ref and stops with the scope', async () => {
    const [a, b] = [box(), box()]
    const target = ref<HTMLElement | null>(a)
    const scope = effectScope()
    scope.run(() => useScrollFade(target))
    expect(a.className).toBe('t-scroll-fade')
    target.value = b
    await nextTick()
    expect([a.className, b.className]).toEqual(['', 't-scroll-fade'])
    scope.stop()
    expect(b.className).toBe('')
  })

  it('directive with an axis', () => {
    const { container, unmount } = render(defineComponent(() => () => withDirectives(h('div'), [[vScrollFade, undefined, 'x']])))
    const el = container.firstElementChild!
    expect(el.className).toBe('t-scroll-fade-x')
    unmount()
    expect(el.className).toBe('')
  })
})
