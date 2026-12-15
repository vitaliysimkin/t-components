import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TTabs from '../components/TTabs.vue'

const tabs = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', disabled: true }, { value: 'c', label: 'C' }]

describe('TTabs', () => {
  it('segmented: the selected tab is marked; arrows select and skip disabled tabs', async () => {
    const { getByRole, emitted } = render(TTabs, { props: { modelValue: 'a', tabs, variant: 'segmented' } })
    const a = getByRole('tab', { name: 'A' })
    expect(a.classList.contains('is-active')).toBe(true)
    expect(a.getAttribute('aria-selected')).toBe('true')
    await fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(emitted('update:modelValue')).toEqual([['c']])
  })
})
