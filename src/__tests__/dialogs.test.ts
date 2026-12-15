import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import TConfirmDialog from '../components/modal/TConfirmDialog.vue'
import TDialogBody from '../components/modal/TDialogBody.vue'
import TInputModalBox from '../components/modal/TInputModalBox.vue'
import TModalBoxHost from '../components/modal/TModalBoxHost.vue'
import TPromptDialog from '../components/modal/TPromptDialog.vue'
import { modalManager } from '../components/modal/useModalManager'

vi.stubGlobal('VisualViewport', class {})

afterEach(() => {
  modalManager.closeAllModals()
  document.body.innerHTML = ''
})

describe('TDialogBody', () => {
  const props = { submitText: 'Save', cancelText: 'Back' }

  it('emits submit and cancel; busy and submitDisabled stop the submit', async () => {
    const w = mount(TDialogBody, { props })
    await w.get('button[type=button]').trigger('click')
    expect(w.emitted('cancel')).toHaveLength(1)
    await w.trigger('submit')
    await w.setProps({ busy: true })
    await w.trigger('submit')
    expect(w.findAll('footer button[disabled]')).toHaveLength(2)
    await w.setProps({ busy: false, submitDisabled: true })
    await w.trigger('submit')
    expect(w.emitted('submit')).toHaveLength(1)
    expect(w.get('button[type=submit]').attributes('disabled')).toBeDefined()
  })

  it('the main button is accent, red only with danger; the error is a danger banner above the buttons', async () => {
    const w = mount(TDialogBody, { props: { ...props, error: 'Failed' }, slots: { default: '<i />' } })
    expect(w.get('button[type=submit]').attributes('variant')).toBe('accent')
    expect(w.get('.t-banner--danger').text()).toBe('Failed')
    expect(w.get('.t-dialog-body__error').element.nextElementSibling?.tagName).toBe('FOOTER')
    await w.setProps({ danger: true })
    expect(w.get('button[type=submit]').attributes('variant')).toBe('danger')
  })

  it('no texts: no buttons row; footer replaces it; a nested form does not submit', async () => {
    const w = mount(TDialogBody, { slots: { default: '<form class="in" />' } })
    expect(w.find('footer').exists()).toBe(false)
    await w.get('.in').trigger('submit')
    expect(w.emitted('submit')).toBeUndefined()
    expect(mount(TDialogBody, { props, slots: { footer: 'own' } }).get('footer').text()).toBe('own')
  })
})

it('one alert: compact, with the slot footer, without buttons', () => {
  const error = 'Failed'
  const all = [
    mount(TConfirmDialog, { props: { error } }),
    mount(TDialogBody, { props: { error }, slots: { footer: 'own' } }),
    mount(TDialogBody, { props: { error } }),
  ]
  for (const w of all) expect(w.findAll('[role=alert]').map((x) => x.text())).toEqual(['Failed'])
})

describe('TConfirmDialog', () => {
  it('shows subject and details; requireText locks a red button until the text is typed', async () => {
    const onConfirm = vi.fn()
    const w = mount(TConfirmDialog, {
      props: { message: 'Delete?', subject: 'ui-1', details: 'All data', requireText: { value: 'ui-1' }, onConfirm },
    })
    expect(w.get('.t-confirm-dialog-message').text()).toMatch(/^Delete\?\s+—\s+ui-1$/)
    expect(w.text()).toContain('All data')
    expect(w.get('label').text()).toBe('Type ui-1 to confirm')
    const ok = w.get('button[type=submit]')
    expect(ok.attributes('variant')).toBe('danger')
    await w.trigger('submit')
    expect(onConfirm).not.toHaveBeenCalled()
    await w.get('input').setValue('ui-1')
    expect(ok.attributes('disabled')).toBeUndefined()
    await w.trigger('submit')
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('the main button is accent for success, red for danger', async () => {
    const w = mount(TConfirmDialog, { props: { variant: 'success' } })
    expect(w.get('button[type=submit]').attributes('variant')).toBe('accent')
    await w.setProps({ variant: 'danger' })
    expect(w.get('button[type=submit]').attributes('variant')).toBe('danger')
  })

  it('alertMode hides cancel', () => {
    expect(mount(TConfirmDialog, { props: { alertMode: true } }).findAll('button')).toHaveLength(1)
  })
})

it('TPromptDialog passes the typed value', async () => {
  const onConfirm = vi.fn()
  const w = mount(TPromptDialog, { props: { inputValue: 'a', onConfirm } })
  await w.get('input').setValue('b')
  await w.trigger('submit')
  expect(onConfirm).toHaveBeenCalledWith('b')
})

it.each(['switch', 'swtich'] as const)('TInputModalBox: type %s is a switch', async (type) => {
  const onSubmit = vi.fn()
  const w = mount(TInputModalBox, { props: { inputs: { code: 'on', label: 'On', type }, onSubmit } })
  expect(w.get('.t-form-field').text()).toBe('On')
  await w.get('input[type=checkbox]').setValue(true)
  await w.trigger('submit')
  expect(onSubmit).toHaveBeenCalledWith({ on: true })
})

it('openModal puts titleExtra and headerActions in the window header', async () => {
  const w = mount(TModalBoxHost, { props: { closeLabel: 'Закрити' }, attachTo: document.body })
  modalManager.openModal({ label: 'Win', titleExtra: () => h('i', 'extra'), headerActions: () => h('b', 'act') })
  await nextTick()
  expect(document.querySelector('.header-title i')?.textContent).toBe('extra')
  expect(document.querySelector('.header-actions b')?.textContent).toBe('act')
  expect(document.querySelector('.close-btn')?.getAttribute('aria-label')).toBe('Закрити')
  w.unmount()
})

describe('Enter in a field', () => {
  const enter = (el: Element) => {
    const e = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    el.dispatchEvent(e)
    return e.defaultPrevented ? 'kept' : 'submits'
  }
  const field = () => h('input')
  const own = () => h('form', [h('input')])

  it('does nothing in TInputModalBox and in contentComponent, as before', () => {
    const all = [
      mount(TInputModalBox, { props: { inputs: { code: 'a', label: 'A', type: 'text' } }, attachTo: document.body }),
      mount(TConfirmDialog, { props: { contentComponent: field }, attachTo: document.body }),
      mount(TPromptDialog, { props: { contentComponent: field }, attachTo: document.body }),
    ]
    expect(all.map((w) => enter(w.get('input').element))).toEqual(['kept', 'kept', 'kept'])
  })

  it('submits in TPromptDialog, requireText and a form of the content', () => {
    const all = [
      mount(TPromptDialog, { attachTo: document.body }),
      mount(TConfirmDialog, { props: { requireText: { value: 'x' } }, attachTo: document.body }),
      mount(TConfirmDialog, { props: { contentComponent: own }, attachTo: document.body }),
    ]
    expect(all.map((w) => enter(w.get('input').element))).toEqual(['submits', 'submits', 'submits'])
  })
})

describe('the bottom of TDialogBody in a scrolled window', () => {
  // Layout: window 0…300, content 0…500, buttons 50px high after it (`stuck`: where `sticky` put them).
  const open = (parent: string, stuck: number) => {
    document.body.innerHTML = `<div class="${parent}"><div><div><div id="at"></div></div></div></div>`
    const rect = (top: number, height: number) => () => ({ top, height, bottom: top + height }) as DOMRect
    const size = (el: Element, top: number, height: number) => {
      el.getBoundingClientRect = rect(top, height)
      Object.defineProperties(el, { offsetHeight: { value: height }, clientHeight: { value: height }, clientTop: { value: 0 } })
    }
    const box = document.querySelector(`.${parent}`)!
    const w = mount(TDialogBody, { props: { submitText: 'Save', error: 'Failed' }, attachTo: '#at' })
    const content = w.get<HTMLElement>('.t-dialog-body__content').element
    const bottom = w.get<HTMLElement>('.t-dialog-body__bottom').element
    size(box, 0, 300)
    size(content, 0, 500)
    size(bottom, stuck, 50)
    box.dispatchEvent(new Event('scroll'))
    return { shift: bottom.style.transform, clip: content.style.clipPath }
  }

  it.each(['modal-box-content', 't-drawer__body'])('%s: the content under the buttons is cut off', (parent) => {
    expect(open(parent, 250)).toEqual({ shift: '', clip: 'inset(-100vmax -100vmax 250px)' })
  })

  it('a wrapper that breaks `sticky`: the buttons are shifted into view', () => {
    expect(open('modal-box-content', 500)).toEqual({ shift: 'translateY(-250px)', clip: 'inset(-100vmax -100vmax 250px)' })
  })

  it('outside a window nothing is moved', () => {
    expect(open('page', 500)).toEqual({ shift: '', clip: '' })
  })
})
