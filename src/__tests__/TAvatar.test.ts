import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TAvatar from '../components/TAvatar.vue'

const text = (c: Element) => c.querySelector('.t-avatar')?.textContent?.trim()

describe('TAvatar', () => {
  it('takes the first letters of two words', () => {
    const { container } = render(TAvatar, { props: { name: 'john smith-doe' } })
    expect(text(container)).toBe('JS')
  })

  it('takes the first two letters of one word', () => {
    const { container } = render(TAvatar, { props: { name: 'admin' } })
    expect(text(container)).toBe('AD')
  })

  it('shows ? without a name', () => {
    const { container } = render(TAvatar)
    expect(text(container)).toBe('?')
  })

  it('shows initials when the image fails and retries a new src', async () => {
    const { container, rerender } = render(TAvatar, { props: { src: 'a.png', name: 'Ann Lee' } })
    await fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(text(container)).toBe('AL')
    await rerender({ src: 'b.png', name: 'Ann Lee' })
    expect(container.querySelector('img')?.getAttribute('src')).toBe('b.png')
  })

  it('is aria-hidden by default', () => {
    const { container } = render(TAvatar, { props: { name: 'A' } })
    const el = container.querySelector('.t-avatar')!
    expect(el.getAttribute('aria-hidden')).toBe('true')
    expect(el.getAttribute('role')).toBeNull()
  })

  it('is an img with a label when alt is set', () => {
    const { container } = render(TAvatar, { props: { name: 'A', alt: 'Ann' } })
    const el = container.querySelector('.t-avatar')!
    expect(el.getAttribute('role')).toBe('img')
    expect(el.getAttribute('aria-label')).toBe('Ann')
    expect(el.getAttribute('aria-hidden')).toBeNull()
  })

  it('applies the size class', () => {
    const { container } = render(TAvatar, { props: { size: 'large' } })
    expect(container.querySelector('.t-avatar--large')).not.toBeNull()
  })
})
