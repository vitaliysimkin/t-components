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
    await w.setProps({ busy: false, submitDisabled: true })
    await w.trigger('submit')
    expect(w.emitted('submit')).toHaveLength(1)
    expect(w.get('button[type=submit]').attributes('disabled')).toBeDefined()
  })

  it('the main button is accent, red only with danger; the error is after the content', async () => {
    const w = mount(TDialogBody, { props: { ...props, error: 'Failed' }, slots: { default: '<i />' } })
    expect(w.get('button[type=submit]').attributes('variant')).toBe('accent')
    expect(w.get('.t-dialog-body__content').element.lastElementChild!.textContent).toContain('Failed')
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
