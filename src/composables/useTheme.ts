import { ref, watch } from 'vue'
import { readStorage, writeStorage } from './storage'

export type Theme = 'light' | 'dark' | 'auto'

const KEY = 'theme'

// Other applications of the same origin may use the key too, so an unknown value counts as `auto`.
const saved = readStorage(KEY)

export const currentTheme = ref<Theme>(['light', 'dark'].includes(saved as string) ? (saved as Theme) : 'auto')

function getIsDark(theme: Theme): boolean {
  if (theme === 'auto') {
    return typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  }
  return theme === 'dark'
}

export function applyTheme(theme: Theme) {
  const dark = getIsDark(theme)
  document.documentElement.classList.remove('dark', 'light')
  document.documentElement.classList.add(dark ? 'dark' : 'light')
}

// Initialize on first load
if (typeof window !== 'undefined') {
  applyTheme(currentTheme.value)

  watch(currentTheme, (theme) => {
    applyTheme(theme)
    writeStorage(KEY, theme)
  })

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (currentTheme.value === 'auto') applyTheme('auto')
  })
}

export function useTheme() {
  return { currentTheme, applyTheme }
}
