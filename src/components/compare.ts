/** The one comparison for sorting: numbers and dates by value, the rest as text. Empty values (null, undefined, '') are last in both directions. */
export function compareValues(a: unknown, b: unknown, direction: 'asc' | 'desc' = 'asc'): number {
  const emptyA = a == null || a === ''
  const emptyB = b == null || b === ''
  if (emptyA || emptyB) return Number(emptyA) - Number(emptyB)
  const byValue = (typeof a === 'number' && typeof b === 'number') || (a instanceof Date && b instanceof Date)
  const order = byValue ? Number(a) - Number(b) : String(a).localeCompare(String(b))
  return direction === 'desc' ? -order : order
}
