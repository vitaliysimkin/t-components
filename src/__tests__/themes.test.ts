import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { T_DEFAULT_THEME, T_THEMES } from '../themes'

const css = readFileSync('src/styles/theme.css', 'utf8')
const palette = readFileSync('src/styles/colors.css', 'utf8')

describe('colour sets', () => {
  it('the ids are unique', () => {
    expect(new Set(T_THEMES.map((t) => t.id)).size).toBe(T_THEMES.length)
  })

  it('every set has its light and dark block', () => {
    for (const { id } of T_THEMES)
      for (const mode of ['light', 'dark'])
        expect(css, id).toMatch(new RegExp(`html\\.${mode}\\[data-t-theme="${id}"\\] \\{`))
  })

  it('classic is a set with the green accent, studio stays the default', () => {
    const classic = T_THEMES.find((t) => t.id === 'classic')!
    expect(palette).toContain(`--t-green-5: ${classic.light.accent};`)
    expect(palette).toContain(`--t-green-4: ${classic.dark.accent};`)
    expect(css).toMatch(/html\.light\[data-t-theme="classic"\] \{[^}]*--t-color-accent: var\(--t-green-5\)/)
    expect(css).toMatch(/html\.dark\[data-t-theme="classic"\] \{[^}]*--t-color-accent: var\(--t-green-4\)/)
    expect(T_DEFAULT_THEME).toBe('studio')
  })
})
