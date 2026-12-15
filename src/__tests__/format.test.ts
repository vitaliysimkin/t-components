import { describe, expect, it } from 'vitest'
import { formatValue } from '../components/format'

const en = { locale: 'en' }
const uk = { locale: 'uk' }
const plain = (s: string) => s.replace(/\s/g, ' ')

describe('formatValue', () => {
  it('shows no value as a dash in every kind', () => {
    for (const kind of ['number', 'money', 'bytes', 'duration'] as const) {
      expect([null, undefined, NaN].map((v) => formatValue(v, kind, en))).toEqual(['—', '—', '—'])
    }
  })

  it('number: the language of the user, digits', () => {
    expect(formatValue(12500, 'number', en)).toBe('12,500')
    expect(plain(formatValue(12500, 'number', uk))).toBe('12 500')
    expect(formatValue(-1.5, 'number', { ...en, digits: 2 })).toBe('-1.50')
    expect(formatValue(0, 'number', en)).toBe('0')
  })

  it.each([
    [0, '$0.00'], [0.5, '$0.50'], [0.123, '$0.123'], [0.00123, '$0.00123'], [0.0012, '$0.0012'], [0.9999, '$1.00'],
    [1.239, '$1.24'], [1234.5, '$1,234.50'], [-0.5, '-$0.50'], [-3, '-$3.00'],
  ])('money: %d is %s', (value, text) => {
    expect(formatValue(value, 'money', en)).toBe(text)
  })

  it('money: exact digits, language, no minus of a zero', () => {
    expect(formatValue(1.23456, 'money', { ...en, digits: 4 })).toBe('$1.2346')
    expect(formatValue(0.5, 'money', uk)).toBe('$0,50')
    expect(formatValue(-0.001, 'money', { ...en, digits: 2 })).toBe('$0.00')
  })

  it.each([
    [0, '0 B'], [1023, '1,023 B'], [1024, '1 KB'], [1536, '1.5 KB'], [1024 ** 2 - 1, '1 MB'], [1.5 * 1024 ** 3, '1.5 GB'],
    [2 * 1024 ** 4, '2 TB'], [2048 * 1024 ** 4, '2,048 TB'],
  ])('bytes: %d is %s', (value, text) => {
    expect(formatValue(value, 'bytes', en)).toBe(text)
  })

  it('bytes: units of the language', () => {
    expect(formatValue(1.5 * 1024 ** 3, 'bytes', uk)).toBe('1,5 ГБ')
    expect(formatValue(5, 'bytes', uk)).toBe('5 Б')
  })

  it.each([
    [0, '0:00'], [8.1, '0:08'], [123, '2:03'], [3599.6, '1:00:00'], [3723, '1:02:03'], [90000, '25:00:00'], [-65, '-1:05'],
  ])('duration: %d is %s', (value, text) => {
    expect(formatValue(value, 'duration', en)).toBe(text)
  })

  it('duration: parts of a second', () => {
    expect(formatValue(8.1, 'duration', { ...en, digits: 1 })).toBe('0:08.1')
    expect(formatValue(59.96, 'duration', { ...en, digits: 1 })).toBe('1:00.0')
    expect(formatValue(3723.25, 'duration', { ...en, digits: 1 })).toMatch(/^1:02:03\.[23]$/)
  })
})
