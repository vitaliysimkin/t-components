import { afterEach, describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { useNotifications } from '../composables/useNotifications'
import TNotifications from '../components/TNotifications.vue'

const n = useNotifications()
afterEach(() => n.clear())

describe('TNotifications', () => {
  it('danger and its synonym error are both drawn', () => {
    n.danger('a', 0)
    n.error('b', 0)
    render(TNotifications)
    expect(n.items.value.map(i => i.kind)).toEqual(['danger', 'error'])
    expect(document.querySelector('.t-notification--danger')!.textContent).toContain('a')
    expect(document.querySelector('.t-notification--error')!.textContent).toContain('b')
  })

  it('names the close button', async () => {
    n.info('a', 0)
    const { getByRole, rerender } = render(TNotifications)
    expect(getByRole('button', { name: 'Dismiss' })).not.toBeNull()
    await rerender({ dismissLabel: 'Закрити' })
    expect(getByRole('button', { name: 'Закрити' })).not.toBeNull()
  })
})
