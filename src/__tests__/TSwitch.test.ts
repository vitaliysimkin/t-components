import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TSwitch from '../components/TSwitch.vue'

describe('TSwitch', () => {
  it('block: full width with the label on the side of labelPosition', () => {
    const { container } = render(TSwitch, { props: { modelValue: true, label: 'On', block: true, labelPosition: 'left' } })
    const root = container.firstElementChild!
    expect(root.classList.contains('is-block')).toBe(true)
    expect(root.firstElementChild!.textContent).toBe('On')
  })
})
