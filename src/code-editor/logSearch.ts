// Search of the log viewer. Every line is searched alone, so the count, the marks and the filter agree.
// No imports: the search needs neither Vue nor CodeMirror.

export interface LogSearchQuery {
  text: string
  caseSensitive: boolean
  regex: boolean
  wholeWord: boolean
}

export interface LogSearchResult {
  /** The text to show: the searched text, or only its lines with a match. */
  text: string
  /** Matches as `from, to, from, to, …` in the document of `text`, where every line break counts as one character. */
  positions: Int32Array
}

// Letters, digits and `_` of all alphabets, written as rough ranges: `\b` and `\w` know only ASCII,
// and `\p{L}` needs the flag `u`, which refuses or changes some typed expressions (`\-`).
const WORD = '[\\w\\xc0-\\u1fff\\u2c00-\\ud7ff]'

/** Search expression: null for an empty query; `error` for an invalid regular expression. */
export function buildSearchRegExp(q: LogSearchQuery): { re: RegExp | null; error: string | null } {
  if (!q.text) return { re: null, error: null }
  let source = q.regex ? q.text : q.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (q.wholeWord) source = `(?<!${WORD})(?:${source})(?!${WORD})`
  try {
    return { re: new RegExp(source, q.caseSensitive ? 'g' : 'gi'), error: null }
  } catch (e) {
    return { re: null, error: e instanceof Error ? e.message : String(e) }
  }
}

/**
 * Searches line by line with a global expression. Empty matches are not counted, but they keep the line
 * in the filter: `^(?!.*DEBUG)` shows the lines without DEBUG.
 * `runSearch` sends the source of this function to a worker, so it must use nothing from outside of itself.
 */
export function searchLines(text: string, re: RegExp, onlyMatches: boolean): LogSearchResult {
  const positions: number[] = []
  const kept: string[] = []
  let base = 0
  // The same line breaks as in a CodeMirror document.
  for (const line of text.split(/\r\n?|\n/)) {
    let found = false
    let m: RegExpExecArray | null
    re.lastIndex = 0
    while ((m = re.exec(line)) !== null) {
      found = true
      if (!m[0]) { re.lastIndex++; continue }
      positions.push(base + m.index, base + m.index + m[0].length)
    }
    if (onlyMatches) {
      if (!found) continue
      kept.push(line)
    }
    base += line.length + 1
  }
  return { text: onlyMatches ? kept.join('\n') : text, positions: Int32Array.from(positions) }
}

/** Number, from 0, of the first match that ends after `pos`; the number of matches when there is none. */
export function matchIndexAt(positions: Int32Array, pos: number): number {
  let lo = 0
  let hi = positions.length / 2
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (positions[mid * 2 + 1]! > pos) hi = mid
    else lo = mid + 1
  }
  return lo
}
