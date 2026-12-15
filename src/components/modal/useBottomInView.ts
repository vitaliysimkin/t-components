import { onBeforeUnmount, onMounted, type Ref } from 'vue'

const WINDOW = '.modal-box-content, .t-drawer__body'

/**
 * Internal: keeps the bottom of a dialog in view when the window scrolls around it (the body lies deep in the window or
 * beside other content). The bottom is `sticky`; what `sticky` cannot do (a wrapper with `overflow: hidden`) a shift does.
 * The bottom has no fill, so the part of the content under it is cut off.
 */
export function useBottomInView(form: Ref<HTMLElement | null>, content: Ref<HTMLElement | null>, bottom: Ref<HTMLElement | null>): void {
  let shift = 0
  const place = () => {
    const c = content.value
    const b = bottom.value
    const box = form.value?.closest<HTMLElement>(WINDOW)
    if (!c || !b || !box || !c.offsetHeight) return
    const cr = c.getBoundingClientRect()
    const br = b.getBoundingClientRect()
    // The window opens with a zoom: back to the sizes of the layout.
    const scale = cr.height / c.offsetHeight || 1
    const boxBottom = box.getBoundingClientRect().top + (box.clientTop + box.clientHeight) * scale
    const below = (br.bottom - boxBottom) / scale + shift
    const room = (br.top - cr.top) / scale + shift
    const next = Math.max(0, Math.min(below, room))
    const under = (cr.bottom - br.top) / scale + next - shift
    shift = next
    b.style.transform = shift ? `translateY(${-shift}px)` : ''
    c.style.clipPath = under > 0.5 ? `inset(-100vmax -100vmax ${under}px)` : ''
  }
  let observer: ResizeObserver | undefined
  let stop: (() => void) | undefined
  onMounted(() => {
    const box = form.value?.closest(WINDOW)
    if (!box) return
    // Any scroll box between the body and the window counts: `scroll` does not bubble, so it is caught on the way down.
    box.addEventListener('scroll', place, { capture: true, passive: true })
    stop = () => box.removeEventListener('scroll', place, true)
    place()
    if (typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(place)
    for (const el of [box, form.value, content.value, bottom.value]) if (el) observer.observe(el)
  })
  onBeforeUnmount(() => {
    stop?.()
    observer?.disconnect()
  })
}
