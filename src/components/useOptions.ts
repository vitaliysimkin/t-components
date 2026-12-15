// Internal: the rows, the server search and the keyboard of the option list (TSelect, TFilterPill).
import { h, onScopeDispose, ref, shallowRef, watch, type Ref } from 'vue'
import TAvatar from './TAvatar.vue'
import TDot from './TDot.vue'
import TIcon from './TIcon.vue'
import type { TOption, TTone } from './types'

export type OptionValue = string | number

export interface OptionRow {
  value: OptionValue | null
  label: string
  option: TOption | null
  selected: boolean
  disabled: boolean
  /** A line under the row. */
  line?: boolean
  icon?: string
  dot?: TTone
  avatar?: string
  avatarColor?: string
}

export function optionRow(option: TOption, value: OptionValue, label: string, selected: boolean, iconKey = 'icon'): OptionRow {
  const text = (key: string) => {
    const v = typeof option === 'object' ? option[key] : undefined
    return v == null ? undefined : String(v)
  }
  return {
    value, label, option, selected,
    disabled: typeof option === 'object' && option.disabled === true,
    icon: text(iconKey),
    dot: text('dot') as TTone | undefined,
    avatar: text('avatar'),
    avatarColor: text('avatarColor'),
  }
}

type Mark = Pick<OptionRow, 'label' | 'icon' | 'dot' | 'avatar' | 'avatarColor'>

/** The face of the person, the dot of the state or the icon before the label. PURE: left out of a bundle without the lists. */
export const OptionMark = /* @__PURE__ */ Object.assign(({ row }: { row: Mark }) => {
  if (row.avatar !== undefined || row.avatarColor) {
    return h(TAvatar, { size: 'small', name: row.label, src: row.avatar || undefined, color: row.avatarColor })
  }
  if (row.dot) return h(TDot, { tone: row.dot })
  return row.icon ? h(TIcon, { icon: row.icon, class: 't-select__icon' }) : null
}, { props: ['row'] })

/** The text of several chosen values: the labels, from three on their number. */
export const summaryText = (labels: string[], summary: (count: number) => string) =>
  labels.length > 2 ? summary(labels.length) : labels.join(', ')

/** The search text and the records it loads: a delay, and only the last answer counts. */
export function useOptionSearch<T extends TOption>(o: {
  load: () => ((query: string) => Promise<T[]>) | undefined
  debounce: () => number
  valueOf: (option: T) => OptionValue
  onError?: (error: unknown) => void
}) {
  const query = ref('')
  const found = shallowRef<T[]>([])
  const loading = ref(false)
  // Every record seen so far: a chosen one keeps its label when the next answer is without it.
  const known = shallowRef(new Map<OptionValue, T>())
  let seq = 0
  let last: string | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  async function run(text: string) {
    const load = o.load()
    if (!load) return
    const my = ++seq
    loading.value = true
    try {
      const list = (await load(text)) || []
      if (my !== seq) return
      known.value = new Map([...known.value, ...list.map(x => [o.valueOf(x), x] as const)])
      found.value = list
      last = text
    } catch (error) {
      console.error('Error loading options:', error)
      if (my !== seq) return
      found.value = []
      o.onError?.(error)
    } finally {
      if (my === seq) loading.value = false
    }
  }
  watch(query, (text) => {
    if (!o.load()) return
    clearTimeout(timer)
    timer = setTimeout(() => void run(text), o.debounce())
  })
  onScopeDispose(() => clearTimeout(timer))

  return {
    query, found, loading, known,
    /** Loads for the present text unless it is already loaded. */
    ensure: () => { if (last !== query.value) void run(query.value) },
  }
}

/** The active row: the arrows skip the disabled ones. */
export function useActiveRow(rows: Ref<OptionRow[]>) {
  const active = ref(0)
  watch(rows, (list) => {
    if (active.value >= list.length) active.value = Math.max(0, list.length - 1)
  })
  return {
    active,
    step(by: 1 | -1) {
      let i = active.value + by
      while (rows.value[i]?.disabled) i += by
      if (rows.value[i]) active.value = i
    },
    current: () => {
      const row = rows.value[active.value]
      return row?.disabled ? undefined : row
    },
  }
}
