import { describe, expect, it } from 'vitest'
import { compareValues } from '../components/compare'

const sort = (list: unknown[], direction?: 'asc' | 'desc') => [...list].sort((a, b) => compareValues(a, b, direction))

describe('compareValues', () => {
  it('numbers and dates by value, text by locale, mixed as text', () => {
    expect(sort([10, 9, 1])).toEqual([1, 9, 10])
    const [a, b] = [new Date(2026, 0, 2), new Date(2026, 0, 10)]
    expect(sort([b, a])).toEqual([a, b])
    expect(sort(['b', 'a'])).toEqual(['a', 'b'])
    expect(sort(['b', 2, 'a'])).toEqual([2, 'a', 'b'])
  })

  it('empty values are last in both directions', () => {
    expect(sort([null, 2, '', 1])).toEqual([1, 2, null, ''])
    expect(sort([null, 1, 2], 'desc')).toEqual([2, 1, null])
    expect(compareValues(null, undefined)).toBe(0)
  })
})
