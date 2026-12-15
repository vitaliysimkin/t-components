import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TBanner from '../components/TBanner.vue'

describe('TBanner', () => {
  it('is an info status with a dot and without buttons by default', () => {
    const { container, getByRole, queryByRole } = render(TBanner, { slots: { default: 'Text' } })
    expect(getByRole('status').classList).toContain('t-banner--info')
    expect(container.querySelector('.t-dot--info')).not.toBeNull()
    expect(queryByRole('button')).toBeNull()
  })

  it('is an alert with the danger tone', () => {
    const { container, getByRole } = render(TBanner, { props: { tone: 'danger' } })
    expect(getByRole('alert').classList).toContain('t-banner--danger')
    expect(container.querySelector('.t-dot--danger')).not.toBeNull()
  })

  it('draws the action slot and emits dismiss', async () => {
    const { getByRole, getByText, emitted } = render(TBanner, {
      props: { dismissible: true, dismissLabel: 'Закрити' },
      slots: { action: '<i>act</i>' },
    })
    expect(getByText('act')).not.toBeNull()
    await fireEvent.click(getByRole('button', { name: 'Закрити' }))
    expect(emitted('dismiss')).toHaveLength(1)
  })
})
