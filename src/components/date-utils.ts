/**
 * Validate that numeric Y/M/D parts correspond to a real calendar date.
 *
 * JS `Date` silently rolls over invalid values (e.g. Feb 31 → Mar 2 or 3).
 * This helper constructs the date and then checks that the parts round-trip
 * back unchanged — rejecting impossible dates like 31.02.2024 or 29.02.2023.
 *
 * @param y  four-digit year
 * @param mo 1-based month (1 = January, 12 = December)
 * @param d  1-based day of month
 */
export function isRealDate(y: number, mo: number, d: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(mo) || !Number.isInteger(d)) return false
  if (mo < 1 || mo > 12) return false
  if (d < 1 || d > 31) return false
  const date = new Date(y, mo - 1, d)
  return (
    date.getFullYear() === y &&
    date.getMonth() === mo - 1 &&
    date.getDate() === d
  )
}

export const pad2 = (n: number): string => String(n).padStart(2, '0')

/** `DD.MM.YYYY`: the mask of the date fields. */
export const dayText = (d: Date): string =>
  `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`

/** `HH:mm`: the mask of the time fields. */
export const timeText = (h: number, m: number): string => `${pad2(h)}:${pad2(m)}`

export function parseDay(text: string): Date | null {
  const m = text.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/)
  if (!m) return null
  const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3])
  return isRealDate(y, mo, d) ? new Date(y, mo - 1, d) : null
}

export function parseTime(text: string): { hour: number; minute: number } | null {
  const m = text.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const hour = Number(m[1]), minute = Number(m[2])
  return hour > 23 || minute > 59 ? null : { hour, minute }
}

export function snapMinute(minute: number, step: number): number {
  const snapped = Math.round(minute / step) * step
  return snapped >= 60 ? 0 : snapped
}
