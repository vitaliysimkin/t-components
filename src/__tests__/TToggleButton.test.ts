import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TToggleButton from '../components/TToggleButton.vue'

const on = { icon: 'ticon:check', label: 'Live', hint: 'Pause' }
const off = { icon: 'ticon:close', label: 'Paused', hint: 'Show live' }

describe('TToggleButton', () => {
  it('shows the word of the state, the hint says what the click does; the other word only keeps the width', async () => {
    const { getByRole, emitted, rerender } = render(TToggleButton, { props: { modelValue: true, on, off } })
    const btn = getByRole('button', { name: 'Live' })
    expect(btn.title).toBe('Pause')
    expect(btn.type).toBe('button')
    expect(btn.hasAttribute('aria-pressed')).toBe(false)
    expect(btn.querySelector('[aria-hidden="true"].is-hidden')!.textContent).toBe('Paused')
    await fireEvent.click(btn)
    expect(emitted('update:modelValue')).toEqual([[false]])
    await rerender({ modelValue: false })
    expect(getByRole('button', { name: 'Paused' }).title).toBe('Show live')
  })

  it('same word in both states: aria-pressed tells them apart', async () => {
    const { getByRole, rerender } = render(TToggleButton, { props: { on, off: { ...off, label: 'Live' } } })
    expect(getByRole('button').getAttribute('aria-pressed')).toBe('false')
    await rerender({ modelValue: true })
    expect(getByRole('button').getAttribute('aria-pressed')).toBe('true')
    expect(getByRole('button').textContent!.trim()).toBe('Live')
  })

  it('iconOnly: the word is the accessible name; the slot stays', () => {
    const { getByRole } = render(TToggleButton, { props: { on, off, iconOnly: true }, slots: { default: '4' } })
    expect(getByRole('button', { name: 'Paused' }).textContent!.trim()).toBe('4')
  })

  it('look and accent', async () => {
    const { getByRole, rerender } = render(TToggleButton, { props: { on, off, accent: true } })
    const btn = getByRole('button')
    expect([btn.getAttribute('mode'), btn.getAttribute('variant')]).toEqual(['ghost', 'neutral'])
    await rerender({ modelValue: true, look: 'surface' })
    expect([btn.getAttribute('mode'), btn.getAttribute('variant')]).toEqual(['plain', 'accent'])
  })

  it('disabled: a click changes nothing', async () => {
    const { getByRole, emitted } = render(TToggleButton, { props: { on, off, disabled: true } })
    await fireEvent.click(getByRole('button'))
    expect(emitted('update:modelValue')).toBeUndefined()
  })
})
