import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { Extension } from '@codemirror/state'
import { useTheme } from '../composables/useTheme'

/** The dark theme of the editors (TCodeEditor, TDiffEditor): whether it is on now, and its CodeMirror extension. */
export function useEditorTheme() {
  const { currentTheme } = useTheme()
  const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null
  const systemDark = ref(media?.matches ?? false)
  const onChange = (e: MediaQueryListEvent) => {
    systemDark.value = e.matches
  }
  onMounted(() => media?.addEventListener('change', onChange))
  onUnmounted(() => media?.removeEventListener('change', onChange))

  const isDark = computed(() => currentTheme.value === 'dark' || (currentTheme.value === 'auto' && systemDark.value))

  async function loadThemeExtension(): Promise<Extension> {
    if (!isDark.value) return []
    return (await import('@codemirror/theme-one-dark')).oneDark
  }

  return { isDark, loadThemeExtension }
}
