// Log viewer extension for CodeMirror 6: log4net / NLog entry highlighting and search-match marks.
// Both layouts share one line shape: `date [thread] LEVEL user logger method - message`; thread/user/logger/method are optional.
// A line without a leading date continues the previous entry (stack trace etc.).
// Decorations are built only for `view.visibleRanges`; the search itself is in `logSearch.ts`.
import { type Extension, type Range, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state'
import { Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view'
import { matchIndexAt } from './logSearch'

/** `auto` — highlight when the first lines contain dated entries; log4net and NLog share one parser. */
export type LogFormat = 'auto' | 'log4net' | 'nlog' | 'none'

export interface LogSearchState {
  /** Matches as `from, to, from, to, …`, in the order of the text. */
  positions: Int32Array
  /** Number of the current match, from 0, highlighted brighter. */
  current: number
}

export const setLogFormat = StateEffect.define<LogFormat>()
export const setLogSearch = StateEffect.define<LogSearchState>()
/** Flash the lines from this document offset to the end (newly appended text). */
export const flashLogLines = StateEffect.define<number>()

const HEAD_RE = /^(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:[.,]\d{1,7})?)/
const THREAD_RE = /^ +(\[[^\]\n]{0,80}\])/
const LEVEL_RE = /^ +(TRACE|DEBUG|INFO|WARN|WARNING|ERROR|FATAL)\b/
const BRACKET_LEVEL_RE = /^\[(TRACE|DEBUG|INFO|WARN|WARNING|ERROR|FATAL)\]$/
const QUOTED_RE = /'[^'\n]{0,300}'|"[^"\n]{0,300}"/g
const DETECT_LINES = 200
const MAX_FLASH_LINES = 200

const mark = (cls: string) => Decoration.mark({ class: cls })
const D = {
  time: mark('lx-t'), thread: mark('lx-th'), user: mark('lx-u'), logger: mark('lx-lg'), method: mark('lx-m'), str: mark('lx-s'),
  cont: Decoration.line({ class: 'lx-cont' }),
  fresh: Decoration.line({ class: 'lx-new' }),
  hit: mark('lx-hit'), cur: mark('lx-hit lx-cur'),
}
const levelMarks = new Map<string, Decoration>()
function levelMark(level: string): Decoration {
  let d = levelMarks.get(level)
  if (!d) { d = mark(`lx-lv lx-lv-${level}`); levelMarks.set(level, d) }
  return d
}

/** Parses one entry line into sorted marks. Returns false when the line does not start with a date. */
export function parseLogLine(text: string, base: number, out: Range<Decoration>[]): boolean {
  const head = HEAD_RE.exec(text)
  if (!head) return false
  let pos = head[0].length
  out.push(D.time.range(base, base + pos))
  let level: string | null = null

  const th = THREAD_RE.exec(text.slice(pos))
  if (th) {
    const start = pos + th[0].length - th[1]!.length
    const bl = BRACKET_LEVEL_RE.exec(th[1]!)
    if (bl) level = bl[1]!
    out.push((bl ? levelMark(bl[1]!) : D.thread).range(base + start, base + start + th[1]!.length))
    pos += th[0].length
  }
  if (!level) {
    const lv = LEVEL_RE.exec(text.slice(pos))
    if (lv) {
      const start = pos + lv[0].length - lv[1]!.length
      level = lv[1]!
      out.push(levelMark(level).range(base + start, base + start + level.length))
      pos += lv[0].length
    }
  }

  let msgStart = pos
  const sep = text.indexOf(' - ', pos)
  if (level && sep > pos) {
    // Header between level and ` - `: last word — method, dotted word before it — logger, the rest — user.
    const words: { from: number; to: number; text: string }[] = []
    const wre = /\S+/g
    const headText = text.slice(pos, sep)
    let w: RegExpExecArray | null
    while ((w = wre.exec(headText)) !== null) words.push({ from: pos + w.index, to: pos + w.index + w[0].length, text: w[0] })
    if (words.length === 1) {
      out.push(D.logger.range(base + words[0]!.from, base + words[0]!.to))
    } else if (words.length > 1) {
      const method = words[words.length - 1]!
      const prev = words[words.length - 2]!
      const hasLogger = prev.text.includes('.')
      const userEnd = words.length - (hasLogger ? 2 : 1)
      if (userEnd > 0) out.push(D.user.range(base + words[0]!.from, base + words[userEnd - 1]!.to))
      if (hasLogger) out.push(D.logger.range(base + prev.from, base + prev.to))
      out.push(D.method.range(base + method.from, base + method.to))
    }
    msgStart = sep + 3
  }
  quoted(text, msgStart, base, out)
  return true
}

function quoted(text: string, from: number, base: number, out: Range<Decoration>[]) {
  QUOTED_RE.lastIndex = from
  let q: RegExpExecArray | null
  while ((q = QUOTED_RE.exec(text)) !== null) out.push(D.str.range(base + q.index, base + q.index + q[0].length))
}

function detect(view: EditorView): boolean {
  const doc = view.state.doc
  const n = Math.min(doc.lines, DETECT_LINES)
  for (let i = 1; i <= n; i++) if (HEAD_RE.test(doc.line(i).text)) return true
  return false
}

function buildSyntax(view: EditorView, enabled: boolean): DecorationSet {
  if (!enabled) return Decoration.none
  const builder = new RangeSetBuilder<Decoration>()
  const doc = view.state.doc
  const marks: Range<Decoration>[] = []
  let pos = 0
  for (const { from, to } of view.visibleRanges) {
    // A long line can be in several visible ranges; it is handled once.
    for (pos = Math.max(pos, from); pos <= to;) {
      const line = doc.lineAt(pos)
      marks.length = 0
      if (!parseLogLine(line.text, line.from, marks) && line.length > 0) {
        builder.add(line.from, line.from, D.cont)
        quoted(line.text, 0, line.from, marks)
      }
      for (const m of marks) builder.add(m.from, m.to, m.value)
      pos = line.to + 1
    }
  }
  return builder.finish()
}

function buildHits(view: EditorView, { positions, current }: LogSearchState): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  let i = 0
  for (const { from, to } of view.visibleRanges) {
    // A match over two visible ranges is marked once: the number never goes back.
    i = Math.max(i, matchIndexAt(positions, from))
    for (; positions[i * 2]! < to; i++) builder.add(positions[i * 2]!, positions[i * 2 + 1]!, i === current ? D.cur : D.hit)
  }
  return builder.finish()
}

/**
 * Log viewer extension. `initial*` seed the state fields when the editor is created;
 * later changes go through `setLogFormat` / `setLogSearch` effects.
 */
export function logViewExtension(opts: {
  initialFormat: () => LogFormat
  initialSearch: () => LogSearchState
}): Extension {
  const formatField = StateField.define<LogFormat>({
    create: opts.initialFormat,
    update: (v, tr) => tr.effects.reduce((acc, e) => (e.is(setLogFormat) ? e.value : acc), v),
  })
  const searchField = StateField.define<LogSearchState>({
    create: opts.initialSearch,
    // The component sends the matches right after the new text; until then there are none.
    update: (v, tr) => tr.effects.reduce((acc, e) => (e.is(setLogSearch) ? e.value : acc), tr.docChanged ? { positions: new Int32Array(), current: 0 } : v),
  })

  // Any later document change drops the flash; the CSS animation has played by then.
  const flashField = StateField.define<DecorationSet>({
    create: () => Decoration.none,
    update(v, tr) {
      if (tr.docChanged) v = Decoration.none
      for (const e of tr.effects) {
        if (!e.is(flashLogLines)) continue
        const doc = tr.state.doc
        const last = doc.lines
        const first = Math.max(doc.lineAt(Math.min(e.value, doc.length)).number, last - MAX_FLASH_LINES + 1)
        const b = new RangeSetBuilder<Decoration>()
        for (let n = first; n <= last; n++) b.add(doc.line(n).from, doc.line(n).from, D.fresh)
        v = b.finish()
      }
      return v
    },
    provide: (f) => EditorView.decorations.from(f),
  })

  const syntax = ViewPlugin.fromClass(class {
    decorations: DecorationSet
    detected: boolean
    constructor(view: EditorView) {
      this.detected = detect(view)
      this.decorations = buildSyntax(view, this.enabled(view))
    }
    enabled(view: EditorView): boolean {
      const f = view.state.field(formatField)
      return f === 'auto' ? this.detected : f !== 'none'
    }
    update(u: ViewUpdate) {
      if (u.docChanged) this.detected = detect(u.view)
      if (u.docChanged || u.viewportChanged || u.startState.field(formatField) !== u.state.field(formatField)) {
        this.decorations = buildSyntax(u.view, this.enabled(u.view))
      }
    }
  }, { decorations: (p) => p.decorations })

  const hits = ViewPlugin.fromClass(class {
    decorations: DecorationSet
    constructor(view: EditorView) { this.decorations = buildHits(view, view.state.field(searchField)) }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged || u.startState.field(searchField) !== u.state.field(searchField)) {
        this.decorations = buildHits(u.view, u.state.field(searchField))
      }
    }
  }, { decorations: (p) => p.decorations })

  return [formatField, searchField, flashField, syntax, hits]
}
