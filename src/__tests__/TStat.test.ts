import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TStat from '../components/TStat.vue'

describe('TStat', () => {
  it('draws the value and the label, the trend only with its slot', () => {
    const { container, getByText } = render(TStat, { props: { label: 'Meetings', value: 12 } })
    expect(getByText('12').tagName).toBe('B')
    expect(getByText('Meetings')).not.toBeNull()
    expect(container.querySelector('.t-stat--default')).not.toBeNull()
    expect(container.querySelector('.t-stat__trend')).toBeNull()
  })

  it('takes the size and the trend slot', () => {
    const { container } = render(TStat, { props: { label: 'a', value: 'b', size: 'small' }, slots: { trend: '<i />' } })
    expect(container.querySelector('.t-stat--small .t-stat__trend i')).not.toBeNull()
  })
})
