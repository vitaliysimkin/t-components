import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TAvatarGroup from '../components/TAvatarGroup.vue'

const items = ['Ann Lee', 'Bob Ray', 'Cat Moe', 'Dan Poe', 'Eve Roe'].map(name => ({ name }))
const texts = (c: Element) => [...c.querySelectorAll('.t-avatar')].map(a => a.textContent?.trim())

describe('TAvatarGroup', () => {
  it('shows three avatars and the rest as +N', () => {
    const { container, getByRole } = render(TAvatarGroup, { props: { items } })
    expect(texts(container)).toEqual(['AL', 'BR', 'CM', '+2'])
    expect(getByRole('img').getAttribute('aria-label')).toBe('Ann Lee, Bob Ray, Cat Moe, Dan Poe, Eve Roe')
    expect(container.querySelector('.t-avatar-group__rest')!.getAttribute('title')).toBe('Dan Poe, Eve Roe')
  })

  it('takes max and size, and has no +N when everyone fits', async () => {
    const { container, rerender } = render(TAvatarGroup, { props: { items, max: 4, size: 24 } })
    expect(texts(container)).toEqual(['AL', 'BR', 'CM', 'DP', '+1'])
    expect(container.querySelector<HTMLElement>('.t-avatar')!.style.getPropertyValue('--t-avatar-size')).toBe('24px')
    await rerender({ max: 5 })
    expect(texts(container)).toHaveLength(5)
  })
})
