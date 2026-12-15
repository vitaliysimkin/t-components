export type TValueKind = 'number' | 'money' | 'bytes' | 'duration'

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']
const UNITS_CYRILLIC = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ']

/**
 * One text for a number, the same everywhere; no value is "—".
 * - `money`: US dollars, at least 2 decimals, under $1 up to 3 significant digits ($0.50, $0.123, $0.00123)
 * - `bytes`: 1.5 GB, up to TB
 * - `duration`: seconds as 1:02:03, under an hour 2:03
 *
 * `digits`: the exact number of decimals. `locale`: the language of the user (default: of the browser).
 */
export function formatValue(value: number | null | undefined, kind: TValueKind, options: { locale?: string; digits?: number } = {}): string {
  if (value == null || !Number.isFinite(value)) return '—'
  const { locale, digits } = options
  const num = (n: number, min = 0, max = 3, pad = 1) => new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits ?? min,
    maximumFractionDigits: digits ?? max,
    minimumIntegerDigits: pad,
  }).format(n)
  if (kind === 'number') return num(value)

  const abs = Math.abs(value)
  // A value that rounds to zero has no minus.
  const sign = (max: number) => (value < 0 && Number(abs.toFixed(digits ?? max)) > 0 ? '-' : '')

  if (kind === 'money') {
    const max = abs > 0 && abs < 1 ? Math.min(20, 2 - Math.floor(Math.log10(abs))) : 2
    return `${sign(max)}$${num(abs, 2, max)}`
  }

  if (kind === 'bytes') {
    let n = abs
    let i = 0
    // 1023.96 KB would read 1,024 KB: the rounded number picks the unit.
    while (i < UNITS.length - 1 && Number(n.toFixed(digits ?? (i ? 1 : 0))) >= 1024) {
      n /= 1024
      i++
    }
    const lang = new Intl.NumberFormat(locale).resolvedOptions().locale
    return `${sign(i ? 1 : 0)}${num(n, 0, i ? 1 : 0)} ${(/^(uk|ru|kk)\b/.test(lang) ? UNITS_CYRILLIC : UNITS)[i]}`
  }

  const total = Number(abs.toFixed(digits ?? 0))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = num(Number((total % 60).toFixed(digits ?? 0)), 0, 0, 2)
  return `${sign(0)}${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${s}`
}
