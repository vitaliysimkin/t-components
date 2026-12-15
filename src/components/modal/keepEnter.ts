/**
 * Internal: Enter in a field does not send the form of the dialog. For content that had no such behaviour before the
 * dialogs became forms; a form inside the content keeps its own Enter.
 */
export function keepEnter(e: KeyboardEvent): void {
  const el = e.target
  if (
    e.key === 'Enter' && el instanceof HTMLInputElement && !['submit', 'button', 'reset', 'image', 'file'].includes(el.type) &&
    el.closest('form')?.classList.contains('t-dialog-body')
  ) e.preventDefault()
}
