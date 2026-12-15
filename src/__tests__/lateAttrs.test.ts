import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { h, nextTick, ref, type Component } from 'vue'
import TCheckbox from '../components/TCheckbox.vue'
import TCodeEditor from '../components/TCodeEditor.vue'
import TDiffEditor from '../components/TDiffEditor.vue'
import TFormField from '../components/TFormField.vue'
import TInput from '../components/TInput.vue'
import TRadioGroup from '../components/TRadioGroup.vue'
import TScheduleSentence from '../components/TScheduleSentence.vue'
import TSwitch from '../components/TSwitch.vue'
import TTextarea from '../components/TTextarea.vue'

const text = { modelValue: '' }
// The class goes to the root; the other attributes to the root, to the control, or to both.
const FIELDS: [string, Component, object, 'root' | 'control' | 'both'][] = [
  ['TInput', TInput, text, 'both'],
  ['TTextarea', TTextarea, text, 'control'],
  ['TSwitch', TSwitch, { modelValue: false }, 'control'],
  ['TCheckbox', TCheckbox, { modelValue: false }, 'control'],
  ['TRadioGroup', TRadioGroup, { modelValue: null, options: [] }, 'root'],
  ['TFormField', TFormField, {}, 'root'],
  ['TCodeEditor', TCodeEditor, text, 'root'],
  ['TDiffEditor', TDiffEditor, { modelValue: '', original: '' }, 'root'],
  ['TScheduleSentence', TScheduleSentence, { modelValue: null }, 'root'],
]

describe('attributes that come after the field is created', () => {
  it.each(FIELDS)('%s', async (_, field, props, place) => {
    const late = ref({})
    const { container } = render(() => h(field, { ...props, ...late.value }))
    const root = container.firstElementChild!
    const targets = [...(place === 'control' ? [] : [root]), ...(place === 'root' ? [] : [container.querySelector('input, textarea')!])]
    late.value = { class: 'late', 'data-t-dirty': '' }
    await nextTick()
    expect(root.classList.contains('late')).toBe(true)
    for (const el of targets) expect(el.hasAttribute('data-t-dirty')).toBe(true)
    late.value = {}
    await nextTick()
    expect(root.classList.contains('late')).toBe(false)
    for (const el of targets) expect(el.hasAttribute('data-t-dirty')).toBe(false)
  })
})
