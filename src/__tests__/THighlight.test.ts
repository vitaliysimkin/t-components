import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/vue'
import THighlight from '../components/THighlight.vue'

const marks = (text: string, words: string | string[]) => {
  const { container } = render(THighlight, { props: { text, words } })
  expect(container.textContent).toBe(text)
  return [...container.querySelectorAll('mark')].map((m) => m.textContent)
}

describe('THighlight', () => {
  it('marks every word in any case, the longest first', () => {
    expect(marks('Звіт про звітність, звіт', ['звіт', 'звітність'])).toEqual(['Звіт', 'звітність', 'звіт'])
  })

  it('a string is one phrase', () => {
    expect(marks('one two, two one', 'one two')).toEqual(['one two'])
  })

  it('special characters are plain text', () => {
    expect(marks('cost (a+b)* is $5.0, not 5x0', ['(a+b)*', '5.0'])).toEqual(['(a+b)*', '5.0'])
  })

  it('no words: plain text', () => {
    expect(marks('text', '')).toEqual([])
    expect(marks('a b', [' ', ''])).toEqual([])
  })

  it('HTML stays text', () => {
    const { container } = render(THighlight, { props: { text: '<img src=x> <b>b</b>', words: 'img' } })
    expect(container.querySelector('img, b')).toBeNull()
  })
})
