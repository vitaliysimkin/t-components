import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TSplitPane from '../components/TSplitPane.vue'

function setup(props: Record<string, unknown> = {}) {
  const updates: number[] = []
  const ends: number[] = []
  const utils = render(TSplitPane, {
    props: {
      'onUpdate:modelValue': (v: number) => updates.push(v),
      'onResize-end': (v: number) => ends.push(v),
      ...props,
    },
    slots: { start: 'Left', end: 'Right' },
  })
  const handle = utils.container.querySelector('[role="separator"]') as HTMLElement
  const start = utils.container.querySelector('.t-split-pane__start') as HTMLElement
  return { ...utils, handle, start, updates, ends }
}

describe('TSplitPane', () => {
  it('renders both slots and a focusable vertical separator', () => {
    const { getByText, handle } = setup()
    expect(getByText('Left')).toBeTruthy()
    expect(getByText('Right')).toBeTruthy()
    expect(handle.getAttribute('aria-orientation')).toBe('vertical')
    expect(handle.getAttribute('tabindex')).toBe('0')
  })

  it('uses defaultSize as initial width without v-model', () => {
    const { start, handle } = setup({ defaultSize: 300 })
    expect(start.style.width).toBe('300px')
    expect(handle.getAttribute('aria-valuenow')).toBe('300')
  })

  it('applies modelValue as width', () => {
    const { start } = setup({ modelValue: 180 })
    expect(start.style.width).toBe('180px')
  })

  it('defaults to the line variant and applies the variant class', () => {
    const { container } = setup()
    expect(container.querySelector('.t-split-pane')!.classList.contains('variant-line')).toBe(true)
    const gutter = setup({ variant: 'gutter' })
    expect(gutter.container.querySelector('.t-split-pane')!.classList.contains('variant-gutter')).toBe(true)
  })

  it('ArrowRight / ArrowLeft change width by step, Shift by largeStep', async () => {
    const { handle, updates } = setup({ modelValue: 200, step: 10, largeStep: 50 })
    await fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(updates.at(-1)).toBe(210)
    await fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true })
    expect(updates.at(-1)).toBe(160)
  })

  it('clamps to min and max', async () => {
    const { handle, updates } = setup({ modelValue: 200, min: 150, max: 250 })
    await fireEvent.keyDown(handle, { key: 'Home' })
    expect(updates.at(-1)).toBe(150)
    await fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true })
    await fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true })
    await fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true })
    expect(updates.at(-1)).toBe(250)
    expect(handle.getAttribute('aria-valuemin')).toBe('150')
    expect(handle.getAttribute('aria-valuemax')).toBe('250')
  })

  it('double click resets to defaultSize and emits resize-end', async () => {
    const { handle, updates, ends } = setup({ modelValue: 300, defaultSize: 220 })
    await fireEvent.dblClick(handle)
    expect(updates.at(-1)).toBe(220)
    expect(ends.at(-1)).toBe(220)
  })

  it('drags with the pointer and emits resize-end on release', async () => {
    const { handle, container, updates, ends } = setup({ modelValue: 200 })
    await fireEvent.pointerDown(handle, { button: 0, clientX: 100, pointerId: 1 })
    expect(container.querySelector('.t-split-pane')!.classList.contains('is-dragging')).toBe(true)
    await fireEvent.pointerMove(handle, { clientX: 140, pointerId: 1 })
    expect(updates.at(-1)).toBe(240)
    await fireEvent.pointerUp(handle, { clientX: 140, pointerId: 1 })
    expect(ends.at(-1)).toBe(240)
    expect(container.querySelector('.t-split-pane')!.classList.contains('is-dragging')).toBe(false)
  })

  it('horizontal orientation: height, ArrowDown / ArrowUp and vertical drag', async () => {
    const { handle, start, container, updates, ends } = setup({ orientation: 'horizontal', modelValue: 200, step: 10 })
    expect(handle.getAttribute('aria-orientation')).toBe('horizontal')
    expect(container.querySelector('.t-split-pane')!.classList.contains('is-horizontal')).toBe(true)
    expect(start.style.height).toBe('200px')
    expect(start.style.width).toBe('')
    await fireEvent.keyDown(handle, { key: 'ArrowDown' })
    expect(updates.at(-1)).toBe(210)
    await fireEvent.keyDown(handle, { key: 'ArrowUp' })
    expect(updates.at(-1)).toBe(200)
    const count = updates.length
    await fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(updates.length).toBe(count)
    await fireEvent.pointerDown(handle, { button: 0, clientX: 0, clientY: 100, pointerId: 1 })
    await fireEvent.pointerMove(handle, { clientX: 300, clientY: 130, pointerId: 1 })
    expect(updates.at(-1)).toBe(230)
    await fireEvent.pointerUp(handle, { clientY: 130, pointerId: 1 })
    expect(ends.at(-1)).toBe(230)
  })

  describe('unit="ratio"', () => {
    // 1000px wide container; the handle has no size in jsdom
    const ratio = (props: Record<string, unknown> = {}) => {
      const u = setup({ unit: 'ratio', min: 280, minEnd: 280, ...props })
      Object.defineProperty(u.container.querySelector('.t-split-pane'), 'clientWidth', { value: 1000 })
      return u
    }

    it('starts at a half; arrows move by 2 %, Shift by largeStep, Enter and double click reset', async () => {
      const { handle, updates, ends } = ratio()
      expect(handle.getAttribute('aria-valuenow')).toBe('50')
      await fireEvent.keyDown(handle, { key: 'ArrowRight' })
      expect(updates.at(-1)).toBe(0.52)
      await fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true })
      expect(updates.at(-1)).toBe(0.42)
      expect(ends.at(-1)).toBe(0.42)
      await fireEvent.keyDown(handle, { key: 'Enter' })
      expect(updates.at(-1)).toBe(0.5)
      await fireEvent.keyDown(handle, { key: 'ArrowRight' })
      await fireEvent.dblClick(handle)
      expect(updates.at(-1)).toBe(0.5)
    })

    it('keeps min and minEnd in px, each capped at 45 %, and max as a share', async () => {
      const a = ratio()
      await fireEvent.keyDown(a.handle, { key: 'Home' })
      expect(a.updates.at(-1)).toBe(0.28)
      await fireEvent.keyDown(a.handle, { key: 'End' })
      expect(a.updates.at(-1)).toBe(0.72)
      const b = ratio({ min: 800, minEnd: 800 })
      await fireEvent.keyDown(b.handle, { key: 'Home' })
      expect(b.updates.at(-1)).toBe(0.45)
      await fireEvent.keyDown(b.handle, { key: 'End' })
      expect(b.updates.at(-1)).toBe(0.55)
      const c = ratio({ minEnd: 0, max: 0.75 })
      await fireEvent.keyDown(c.handle, { key: 'End' })
      expect(c.updates.at(-1)).toBe(0.75)
    })

    it('drags by the share of the container from the visible place', async () => {
      const { handle, updates, ends } = ratio({ modelValue: 0.1 })
      await fireEvent.pointerDown(handle, { button: 0, clientX: 280, pointerId: 1 })
      await fireEvent.pointerMove(handle, { clientX: 380, pointerId: 1 })
      expect(updates).toEqual([0.38])
      await fireEvent.pointerUp(handle, { clientX: 380, pointerId: 1 })
      expect(ends).toEqual([0.38])
    })
  })

  it('hidden: its class, focus and keyboard', async () => {
    const { container, handle, updates } = setup({ variant: 'hidden', modelValue: 200 })
    expect(container.querySelector('.t-split-pane.variant-hidden')).not.toBeNull()
    expect(handle.tabIndex).toBe(0)
    await fireEvent.keyDown(handle, { key: 'ArrowRight' })
    expect(updates).toEqual([210])
  })

  it('scroll="page" marks the root, panes scroll themselves by default', () => {
    const root = (p = {}) => setup(p).container.querySelector('.t-split-pane')!.classList
    expect(root().contains('is-page')).toBe(false)
    expect(root({ scroll: 'page' }).contains('is-page')).toBe(true)
  })

  it('nested: dragging the outer one leaves the inner one alone', async () => {
    const { container } = render({
      components: { TSplitPane },
      template: '<TSplitPane variant="gutter"><template #end><TSplitPane variant="gutter" orientation="horizontal" /></template></TSplitPane>',
    })
    const [outer, inner] = container.querySelectorAll('.t-split-pane')
    await fireEvent.pointerDown(outer.querySelector(':scope > [role="separator"]')!, { button: 0, pointerId: 1 })
    expect(outer.classList.contains('is-dragging')).toBe(true)
    expect(inner.classList.contains('is-dragging')).toBe(false)
    expect(inner.classList.contains('is-horizontal')).toBe(true)
  })
})
