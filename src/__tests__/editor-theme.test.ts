import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { currentTheme } from '../composables/useTheme'
import { useEditorTheme } from '../components/editor-theme'

let fire: ((e: { matches: boolean }) => void) | null = null

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: (_: string, f: typeof fire) => { fire = f },
    removeEventListener: () => { fire = null },
  }))
})
afterEach(() => {
  currentTheme.value = 'auto'
  vi.unstubAllGlobals()
})

// The one watcher of TCodeEditor and TDiffEditor.
describe('useEditorTheme', () => {
  it('follows the system in auto and the theme of the app otherwise', async () => {
    currentTheme.value = 'auto'
    let theme!: ReturnType<typeof useEditorTheme>
    const wrapper = mount(defineComponent({ setup: () => { theme = useEditorTheme(); return () => null } }))
    expect(theme.isDark.value).toBe(false)
    expect(await theme.loadThemeExtension()).toEqual([])
    fire!({ matches: true })
    expect(theme.isDark.value).toBe(true)
    currentTheme.value = 'light'
    await nextTick()
    expect(theme.isDark.value).toBe(false)
    currentTheme.value = 'dark'
    fire!({ matches: false })
    expect(theme.isDark.value).toBe(true)
    wrapper.unmount()
    expect(fire).toBeNull()
  })
})
