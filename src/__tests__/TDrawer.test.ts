import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { modalManager } from '../components/modal/useModalManager'
import TDrawer from '../components/TDrawer.vue'

const open = () =>
  mount(TDrawer, {
    props: { title: 'Run', subtitle: 'agent', width: 560, closeLabel: 'Закрити' },
    slots: { default: '<input>', footer: '<button class="last">ok</button>' },
    attachTo: document.body,
  })
const key = (k: string, init = {}) =>
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }))

afterEach(() => modalManager.closeAllModals())

describe('TDrawer', () => {
  it('shows its parts and takes the focus; gives it back on close', () => {
    const before = document.body.appendChild(document.createElement('button'))
    before.focus()
    const w = open()
    const panel = w.get('.t-drawer')
    expect(document.activeElement).toBe(panel.element)
    expect(panel.attributes('style')).toContain('560px')
    expect(w.get('h2').text()).toBe('Run')
    expect(w.get('.t-drawer__subtitle').text()).toBe('agent')
    w.unmount()
    expect(document.activeElement).toBe(before)
    before.remove()
  })

  it('closes by the button, Escape and the backdrop, not by Escape under a modal', async () => {
    const w = open()
    await w.get('[aria-label="Закрити"]').trigger('click')
    key('Escape')
    await w.trigger('mousedown')
    await w.trigger('click')
    expect(w.emitted('close')).toHaveLength(3)
    modalManager.openModal({})
    key('Escape')
    expect(w.emitted('close')).toHaveLength(3)
    w.unmount()
  })

  it('a press inside that ends on the backdrop does not close; Tab stays inside', async () => {
    const w = open()
    await w.get('input').trigger('mousedown')
    await w.trigger('click')
    expect(w.emitted('close')).toBeUndefined()
    ;(w.get('.last').element as HTMLElement).focus()
    key('Tab')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Закрити')
    key('Tab', { shiftKey: true })
    expect(document.activeElement?.className).toBe('last')
    w.unmount()
  })
})
