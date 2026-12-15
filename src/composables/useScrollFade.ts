import { onScopeDispose, toValue, watch, type Directive, type MaybeRefOrGetter } from 'vue'
import './scrollFade.css'

/** The fade height (width for x), px. */
const FADE_PX = 28

/** A scroll area fades out at an edge with more content beyond it. Returns the function that stops it and removes the fade. */
export function attachScrollFade(el: HTMLElement, axis: 'x' | 'y' = 'y'): () => void {
  const cls = axis === 'x' ? 't-scroll-fade-x' : 't-scroll-fade'
  el.classList.add(cls)
  const update = () => {
    const pos = Math.abs(axis === 'x' ? el.scrollLeft : el.scrollTop)
    const rest = (axis === 'x' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight) - pos
    el.style.setProperty('--t-fade-start', pos > 2 ? `${FADE_PX}px` : '0px')
    el.style.setProperty('--t-fade-end', rest > 2 ? `${FADE_PX}px` : '0px')
  }
  // The scroll size changes with the element and with its content: both are observed, the children again when they change.
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
  const observe = () => {
    if (!ro) return
    ro.disconnect()
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
  }
  const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(() => {
    observe()
    update()
  })
  observe()
  mo?.observe(el, { childList: true })
  el.addEventListener('scroll', update, { passive: true })
  update()
  return () => {
    el.removeEventListener('scroll', update)
    ro?.disconnect()
    mo?.disconnect()
    el.classList.remove(cls)
    el.style.removeProperty('--t-fade-start')
    el.style.removeProperty('--t-fade-end')
  }
}

/** The fade on the element of a ref or a getter, while it is there. */
export function useScrollFade(target: MaybeRefOrGetter<HTMLElement | null | undefined>, axis: 'x' | 'y' = 'y') {
  let stop: (() => void) | null = null
  watch(() => toValue(target), (el) => {
    stop?.()
    stop = el ? attachScrollFade(el, axis) : null
  }, { immediate: true, flush: 'post' })
  onScopeDispose(() => {
    stop?.()
    stop = null
  })
}

const stops = new WeakMap<HTMLElement, () => void>()

/** `v-scroll-fade` (vertical) or `v-scroll-fade:x` (horizontal). */
export const vScrollFade: Directive<HTMLElement> = {
  mounted(el, binding) {
    stops.set(el, attachScrollFade(el, binding.arg === 'x' ? 'x' : 'y'))
  },
  beforeUnmount(el) {
    stops.get(el)?.()
    stops.delete(el)
  },
}
