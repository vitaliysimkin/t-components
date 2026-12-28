import { describe, it, expect } from 'vitest'
import { Text } from '@codemirror/state'
import { buildSearchRegExp, matchIndexAt, searchLines, type LogSearchQuery } from '../code-editor/logSearch'

const expression = (text: string, q: Partial<LogSearchQuery> = {}) =>
  buildSearchRegExp({ text, caseSensitive: false, regex: false, wholeWord: false, ...q })

function search(text: string, find: string, q: Partial<LogSearchQuery> = {}, onlyMatches = false) {
  const res = searchLines(text, expression(find, q).re!, onlyMatches)
  const doc = Text.of(res.text.split(/\r\n?|\n/))
  const found: string[] = []
  for (let i = 0; i < res.positions.length; i += 2) found.push(doc.sliceString(res.positions[i]!, res.positions[i + 1]!))
  return { text: res.text, found }
}

describe('logSearch', () => {
  it('fits ^ and $ to every line', () => {
    const text = 'ERROR a failed\nok\nERROR b failed'
    expect(search(text, '^ERROR', { regex: true })).toMatchObject({ found: ['ERROR', 'ERROR'] })
    expect(search(text, 'failed$', { regex: true }).found).toHaveLength(2)
    expect(search(text, '^ERROR', { regex: true }, true)).toMatchObject({ text: 'ERROR a failed\nERROR b failed', found: ['ERROR', 'ERROR'] })
  })

  it('does not match over a line break', () => {
    expect(search('a \n b', '\\s+', { regex: true }).found).toEqual([' ', ' '])
  })

  it('gives positions of the document with any line break', () => {
    expect(search('one\r\ntwo\rthree\r\nthree', 'three$', { regex: true }).found).toEqual(['three', 'three'])
  })

  it('gives positions of the filtered text', () => {
    expect(search('a\nERROR b\nc\nerr d', 'err', {}, true)).toMatchObject({ text: 'ERROR b\nerr d', found: ['ERR', 'err'] })
  })

  it('keeps lines with an empty match in the filter and does not count them', () => {
    expect(search('a\nDEBUG b\nc', '^(?!.*DEBUG)', { regex: true }, true)).toMatchObject({ text: 'a\nc', found: [] })
  })

  it.each([
    ['стався збій у черзі', 'збій', 1],
    ['збій', 'збій', 1],
    ['збійний збій', 'збій', 1],
    ['жabcж', 'abc', 0],
    ['start [12] end', '[12]', 1],
    ['an error: x', 'error:', 1],
    ['error error_1 errors', 'error', 1],
    ['a.b axb a.bc', 'a.b', 1],
    ['«слово», слово!', 'слово', 2],
  ])('whole word: %s / %s', (text, find, total) => {
    expect(search(text, find, { wholeWord: true }).found).toHaveLength(total)
  })

  it('whole word keeps the meaning of a typed expression', () => {
    expect(search('a-b а-б', '\\S\\-\\S', { regex: true, wholeWord: true }).found).toEqual(['a-b', 'а-б'])
    expect(search('foobar foo', 'foo|bar', { regex: true, wholeWord: true }).found).toEqual(['foo'])
  })

  it('reports an invalid expression', () => {
    expect(expression('(', { regex: true })).toMatchObject({ re: null, error: expect.any(String) })
    expect(expression('')).toEqual({ re: null, error: null })
  })

  it('finds the first match that ends after a position', () => {
    const p = Int32Array.of(0, 2, 5, 7, 9, 10)
    expect([0, 1, 2, 6, 7, 10].map((x) => matchIndexAt(p, x))).toEqual([0, 0, 1, 1, 2, 3])
    expect(matchIndexAt(new Int32Array(), 0)).toBe(0)
  })
})
