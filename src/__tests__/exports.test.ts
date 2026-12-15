import { describe, expect, it } from 'vitest'
import * as lib from '../index'

describe('package entry', () => {
  it('exports every registered component by its name', () => {
    const exported = lib as unknown as Record<string, unknown>
    for (const [name, component] of Object.entries(lib.componentRegistry)) {
      expect(exported[name], name).toBe(component)
    }
  })

  it('exports the dialogs and copyText', () => {
    expect(lib.componentRegistry).toHaveProperty('TConfirmDialog')
    expect(lib.componentRegistry).toHaveProperty('TPromptDialog')
    expect(lib.copyText).toBeTypeOf('function')
  })
})
