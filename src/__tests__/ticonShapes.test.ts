import { describe, expect, it, vi } from 'vitest'
import { getIcon } from '@iconify/vue'
import { icons as systemUicons } from '@iconify-json/system-uicons'
import '../icons/ticon-set'

vi.unmock('@iconify/vue')

const shape = (body: string) => body.match(/<circle[^>]*>| d="[^"]*"/g)

describe('built-in line glyphs', () => {
  it.each([
    ['chevron-up', 'chevron-up'],
    ['chevron-down', 'chevron-down'],
    ['close-thin', 'close'],
    ['plus', 'plus'],
    ['search', 'search'],
    ['scale-contract', 'scale-contract'],
    ['scale-extend', 'scale-extend'],
  ])('ticon:%s looks like system-uicons:%s', (name, original) => {
    const icon = getIcon(`ticon:${name}`)!
    expect([icon.width, icon.height]).toEqual([systemUicons.width, systemUicons.width])
    expect(shape(icon.body)).toEqual(shape(systemUicons.icons[original]!.body))
  })
})
