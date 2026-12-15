import { onBeforeUnmount, ref } from 'vue'
import { copyText } from './clipboard'

/** Says `text` to screen readers; returns the function that removes the region. Inside a dialog the region is there too: the rest of the page is inert. */
function announce(near: Element | null, text: string): () => void {
  const region = document.createElement('div')
  region.setAttribute('role', 'status')
  region.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
  ;(near?.closest('dialog, [role="dialog"], [aria-modal="true"]') ?? document.body).append(region)
  // A region is read when its text changes, so the text comes after the empty region.
  const timer = setTimeout(() => (region.textContent = text), 50)
  return () => {
    clearTimeout(timer)
    region.remove()
  }
}

/** The text is still being made, but the browser lets the page copy only inside the click: the clipboard gets the promise itself. */
async function copyLater(text: Promise<string>): Promise<boolean> {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })) })])
      return true
    } catch { /* fallback below */ }
  }
  return copyText(await text)
}

/** Copying with the "copied" state for 1.5 s, the same in every copy component. Call `copy` inside the click. */
export function useCopied(emit: { (e: 'copy', value: string): void; (e: 'copy-error', value: string): void }) {
  const copied = ref(false)
  /** Grows with every copy: a key that replays an animation */
  const times = ref(0)
  let timer: ReturnType<typeof setTimeout> | undefined
  let silence: (() => void) | undefined
  let gone = false

  function reset() {
    clearTimeout(timer)
    silence?.()
    silence = undefined
    copied.value = false
  }
  onBeforeUnmount(() => {
    gone = true
    reset()
  })

  async function copy(event: Event, get: () => string | Promise<string>, label: string) {
    const el = event.currentTarget as Element | null
    let value = ''
    let ok = false
    try {
      const source = get()
      if (typeof source === 'string') {
        value = source
        ok = await copyText(value)
      } else {
        ok = await copyLater(source)
        value = await source
      }
    } catch { /* getValue failed: nothing to copy */ }
    if (ok && !gone) {
      reset()
      copied.value = true
      times.value++
      silence = announce(el, label)
      timer = setTimeout(reset, 1500)
    }
    if (ok) emit('copy', value)
    else emit('copy-error', value)
  }

  return { copied, times, copy }
}
