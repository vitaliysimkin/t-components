import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).replaceAll('\\', '/'))

const sources = files('src')
  .filter((path) => /\.(css|ts|vue)$/.test(path) && !path.includes('/__tests__/'))
  .map((path) => readFileSync(path, 'utf8'))

describe('assets', () => {
  it('every file in src/assets is used by the sources', () => {
    const assets = files('src/assets')
    expect(assets.length).toBeGreaterThan(0)
    const unused = assets.filter((path) => !sources.some((text) => text.includes(path.replace('src/', ''))))
    expect(unused).toEqual([])
  })
})
