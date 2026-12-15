import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TSkeleton, { type TSkeletonShape } from '../components/TSkeleton.vue'

describe('TSkeleton', () => {
  it.each<[TSkeletonShape, string, number]>([
    ['blocks', 'island', 3 + 5], ['grid', 'tile', 6], ['list', 'card', 6], ['table', 'row', 8], ['form', 'field', 4],
  ])('draws %s with its default count as a busy status', (shape, part, count) => {
    const { container, getByRole } = render(TSkeleton, { props: { shape, label: 'Loading…' } })
    const el = getByRole('status')
    expect([...el.classList]).toEqual(['t-skeleton', `t-skeleton--${shape}`])
    expect(el.getAttribute('aria-busy')).toBe('true')
    expect(el.getAttribute('aria-label')).toBe('Loading…')
    expect(container.querySelectorAll(`.t-skeleton__${part}`)).toHaveLength(count)
  })

  it('takes the count', () => {
    const { container } = render(TSkeleton, { props: { shape: 'list', count: 2 } })
    expect(container.querySelectorAll('.t-skeleton__card')).toHaveLength(2)
  })
})
