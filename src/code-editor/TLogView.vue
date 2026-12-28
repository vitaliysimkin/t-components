<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { EditorView } from '@codemirror/view'
import TCodeEditor from '../components/TCodeEditor.vue'
import TInput from '../components/TInput.vue'
import TButton from '../components/TButton.vue'
import TToggleButton from '../components/TToggleButton.vue'
import TCheckbox from '../components/TCheckbox.vue'
import {
  logViewExtension, setLogFormat, setLogSearch, flashLogLines, type LogFormat, type LogSearchState,
} from './logView'
import { runSearch } from './logSearchRunner'
import { buildSearchRegExp, matchIndexAt, type LogSearchResult } from './logSearch'

export interface TLogViewProps {
  text: string
  format?: LogFormat
  /** CSS height, or `fill` — take the parent's full height */
  height?: string
  searchPlaceholder?: string
  searchLabel?: string
  caseLabel?: string
  regexLabel?: string
  wordLabel?: string
  prevLabel?: string
  nextLabel?: string
  onlyMatchesLabel?: string
  noMatchesText?: string
  countText?: string
  /** Shown when a search takes longer than two seconds and is ended */
  searchTimeoutText?: string
}

const props = withDefaults(defineProps<TLogViewProps>(), {
  format: 'auto',
  height: '400px',
  searchPlaceholder: 'Find (Ctrl+F)',
  searchLabel: 'Find in log',
  caseLabel: 'Match case',
  regexLabel: 'Regular expression',
  wordLabel: 'Whole word',
  prevLabel: 'Previous match (Shift+Enter)',
  nextLabel: 'Next match (Enter)',
  onlyMatchesLabel: 'Only matching lines',
  noMatchesText: 'No matches',
  countText: '{current} of {total}',
  searchTimeoutText: 'Search took too long',
})

const SEARCH_DEBOUNCE_MS = 200

const editor = ref<InstanceType<typeof TCodeEditor>>()
const searchWrap = ref<HTMLElement>()
const query = ref('')
const caseSensitive = ref(false)
const regexMode = ref(false)
const wholeWord = ref(false)
const onlyMatches = ref(false)
const searchError = ref<string | null>(null)
const activeRe = shallowRef<RegExp | null>(null)
const noMatches = (text: string): LogSearchResult => ({ text, positions: new Int32Array() })
const result = shallowRef(noMatches(props.text))
/** Number of the current match, from 0. */
const current = ref(0)
const shown = computed(() => result.value.text)
const matchCount = computed(() => result.value.positions.length / 2)

const view = () => editor.value?.view ?? null

const searchState = (): LogSearchState => ({ positions: result.value.positions, current: current.value })

const extension = logViewExtension({
  initialFormat: () => props.format,
  initialSearch: searchState,
})

let debounce: ReturnType<typeof setTimeout> | undefined
function applyQuery() {
  clearTimeout(debounce)
  debounce = undefined
  const { re, error } = buildSearchRegExp({ text: query.value, caseSensitive: caseSensitive.value, regex: regexMode.value, wholeWord: wholeWord.value })
  searchError.value = error
  activeRe.value = re
}
watch([query, caseSensitive, regexMode, wholeWord], () => {
  clearTimeout(debounce)
  debounce = setTimeout(applyQuery, SEARCH_DEBOUNCE_MS)
})

/** Ends the running search; null — none runs. */
const stopSearch = shallowRef<(() => void) | null>(null)
onBeforeUnmount(() => {
  clearTimeout(debounce)
  stopSearch.value?.()
})

watch([activeRe, onlyMatches], () => {
  stopSearch.value?.()
  result.value = noMatches(shown.value)
  search()
})
// New text does not end a running search: a log that grows faster than the search would never get a result.
watch(() => props.text, () => { if (!stopSearch.value) search() })

/** The text and its matches are shown together, when the search is done. */
function search() {
  const text = props.text
  stopSearch.value = activeRe.value && runSearch([text, activeRe.value, onlyMatches.value], (res) => {
    stopSearch.value = null
    if (res) {
      show(res)
      if (props.text !== text) search()
    } else {
      searchError.value = props.searchTimeoutText
      activeRe.value = null // its watcher shows the whole text
    }
  })
  if (!activeRe.value) show(noMatches(text))
}

async function show(res: LogSearchResult) {
  result.value = res
  // The first match from the top of the view, or the first of all.
  current.value = matchIndexAt(res.positions, view()?.viewport.from ?? 0) % matchCount.value || 0
  await nextTick()
  reveal()
}

// Appended text (old text is a prefix of the new): flash the new lines once the editor has the doc.
watch(shown, (next, prev) => {
  if (prev && next.length > prev.length && next.startsWith(prev)) view()?.dispatch({ effects: flashLogLines.of(prev.length) })
}, { flush: 'post' })

watch(() => props.format, (f) => view()?.dispatch({ effects: setLogFormat.of(f) }))

/** Pass the search state to the editor; select and scroll to the current match. */
function reveal() {
  const v = view()
  if (!v) return
  const effects = setLogSearch.of(searchState())
  const [anchor, head] = result.value.positions.subarray(current.value * 2)
  v.dispatch(head! <= v.state.doc.length
    ? { selection: { anchor: anchor!, head }, effects: [effects, EditorView.scrollIntoView(anchor!, { y: 'center' })] }
    : { effects })
}

function go(delta: number) {
  if (debounce) applyQuery()
  const n = matchCount.value
  if (!n) return
  current.value = (current.value + delta + n) % n
  reveal()
}

function onSearchKey(ev: KeyboardEvent) {
  if (ev.key !== 'Enter') return
  ev.preventDefault()
  go(ev.shiftKey ? -1 : 1)
}

function focusSearch() {
  const input = searchWrap.value?.querySelector('input')
  input?.focus()
  input?.select()
}

function onKey(ev: KeyboardEvent) {
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'f') {
    ev.preventDefault()
    ev.stopPropagation() // the editor has its own search panel on this key
    focusSearch()
  }
}

const countLabel = computed(() => {
  if (!activeRe.value) return ''
  if (!matchCount.value) return stopSearch.value ? '' : props.noMatchesText
  return props.countText.replace('{current}', String(current.value + 1)).replace('{total}', String(matchCount.value))
})
</script>

<template>
  <div
    class="t-log-view"
    :class="{ 't-log-view--fill': height === 'fill' }"
    @keydown.capture="onKey"
  >
    <div
      class="t-log-view__search"
      role="search"
    >
      <span
        ref="searchWrap"
        class="t-log-view__query"
        @keydown="onSearchKey"
      >
        <TInput
          v-model="query"
          size="small"
          :placeholder="searchPlaceholder"
          :aria-label="searchLabel"
          clearable
        />
      </span>
      <TToggleButton
        v-model="caseSensitive"
        :on="{ label: caseLabel }"
        :off="{ label: caseLabel }"
        icon-only
        size="small"
        look="surface"
        accent
      >
        Aa
      </TToggleButton>
      <TToggleButton
        v-model="regexMode"
        :on="{ label: regexLabel }"
        :off="{ label: regexLabel }"
        icon-only
        size="small"
        look="surface"
        accent
      >
        .*
      </TToggleButton>
      <TToggleButton
        v-model="wholeWord"
        :on="{ label: wordLabel }"
        :off="{ label: wordLabel }"
        icon-only
        size="small"
        look="surface"
        accent
      >
        ab
      </TToggleButton>
      <TButton
        type="button"
        mode="ghost"
        size="small"
        icon="ticon:arrow-up"
        :title="prevLabel"
        :aria-label="prevLabel"
        :disabled="!matchCount"
        @click="go(-1)"
      />
      <TButton
        type="button"
        mode="ghost"
        size="small"
        icon="ticon:arrow-down"
        :title="nextLabel"
        :aria-label="nextLabel"
        :disabled="!matchCount"
        @click="go(1)"
      />
      <span class="t-log-view__count">{{ countLabel }}</span>
      <TCheckbox
        v-model="onlyMatches"
        class="t-log-view__only"
        size="small"
        :label="onlyMatchesLabel"
      />
    </div>
    <p
      v-if="searchError"
      class="t-log-view__error"
    >
      {{ searchError }}
    </p>
    <TCodeEditor
      ref="editor"
      class="t-log-view__editor"
      :model-value="shown"
      language="text"
      :custom-language-extension="extension"
      readonly
      :height="height"
    />
  </div>
</template>

<style scoped>
.t-log-view {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-1);
}

.t-log-view--fill {
  height: 100%;
  min-height: 0;
}

.t-log-view__search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-1);
}

.t-log-view__query {
  width: 280px;
  max-width: 100%;
}

.t-log-view__count {
  font-size: var(--t-font-size-mini);
  color: var(--t-color-text-muted);
  white-space: nowrap;
}

.t-log-view__only {
  margin-left: auto;
}

.t-log-view__error {
  margin: 0;
  font-size: var(--t-font-size-mini);
  color: var(--t-color-danger);
}

.t-log-view__editor :deep(.lx-t),
.t-log-view__editor :deep(.lx-u) { color: var(--t-color-text-muted); }
.t-log-view__editor :deep(.lx-th) { color: var(--t-color-text-muted); opacity: .8; }
.t-log-view__editor :deep(.lx-lv) { font-weight: 600; color: var(--t-color-accent); }
.t-log-view__editor :deep(.lx-lv-WARN),
.t-log-view__editor :deep(.lx-lv-WARNING) { color: var(--t-color-warning); }
.t-log-view__editor :deep(.lx-lv-ERROR),
.t-log-view__editor :deep(.lx-lv-FATAL) { color: var(--t-color-danger); }
.t-log-view__editor :deep(.lx-lv-DEBUG),
.t-log-view__editor :deep(.lx-lv-TRACE) { color: var(--t-color-text-muted); }
.t-log-view__editor :deep(.lx-lg) { color: var(--t-color-tag-blue); }
.t-log-view__editor :deep(.lx-m) { color: var(--t-color-tag-teal); }
.t-log-view__editor :deep(.lx-s) { color: var(--t-color-tag-orange); }
.t-log-view__editor :deep(.cm-line.lx-cont) { color: var(--t-color-text-muted); box-shadow: inset 2px 0 0 var(--t-color-border-strong); }
.t-log-view__editor :deep(.lx-hit) { background: var(--t-color-tag-yellow-bg); border-radius: var(--t-radius-mini); }
.t-log-view__editor :deep(.lx-hit.lx-cur) { background: var(--t-color-warning-plain-bg); outline: 1px solid var(--t-color-warning); }
</style>
