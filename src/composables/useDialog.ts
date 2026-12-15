import { watchEffect, type Component } from 'vue'
import { modalManager } from '../components/modal/useModalManager'
import TConfirmDialog, { type TConfirmRequireText } from '../components/modal/TConfirmDialog.vue'
import TPromptDialog from '../components/modal/TPromptDialog.vue'

// ─── Public types ────────────────────────────────────────────────────────────

export type DialogVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface DialogBaseOpts {
  /** Dialog window title (shown in the modal header bar) */
  title?: string
  /** Body message text (ignored when contentComponent is provided) */
  message?: string
  /** Label for the confirm/OK button */
  confirmText?: string
  /** Semantic colour for the icon and confirm button */
  variant?: DialogVariant
  /** Render a custom component as the dialog body */
  contentComponent?: Component
  /** Props forwarded to contentComponent */
  componentProps?: Record<string, unknown>
}

export interface ConfirmOpts extends DialogBaseOpts {
  /** Label for the cancel button */
  cancelText?: string
  /** What the action is about: shown after the message */
  subject?: string
  /** Small text under the message */
  details?: string
  /** The confirm button works only after this text is typed */
  requireText?: TConfirmRequireText
  /** Label of the field of `requireText`; `{value}` is the text to type */
  requireLabel?: string
  /** Hint under the field of `requireText` */
  requireHint?: string
}

export type AlertOpts = DialogBaseOpts

export interface PromptOpts extends DialogBaseOpts {
  /** Label for the cancel button */
  cancelText?: string
  /** Pre-filled input value */
  inputValue?: string
  /** Placeholder text for the input field */
  placeholder?: string
  /** Label rendered above the input field */
  inputLabel?: string
}

// ─── Composable ──────────────────────────────────────────────────────────────

/**
 * `useDialog()` — Promise-based dialog API built on `modalManager`.
 *
 * @example
 * ```ts
 * const { confirm, alert, prompt } = useDialog()
 *
 * const ok = await confirm({ title: 'Delete?', message: 'This cannot be undone.', variant: 'danger' })
 * if (ok) { ... }
 *
 * await alert({ title: 'Done', message: 'Operation succeeded.', variant: 'success' })
 *
 * const name = await prompt({ title: 'Rename', inputLabel: 'New name', placeholder: 'Enter name…' })
 * if (name !== null) { ... }
 * ```
 */
export function useDialog() {
  /**
   * Opens a confirmation dialog with Confirm / Cancel buttons.
   * Resolves `true` when confirmed, `false` when cancelled (or Escape / backdrop-click).
   */
  function confirm(opts: ConfirmOpts = {}): Promise<boolean> {
    return _open(TConfirmDialog, 'Confirm', false, () => true, {
      ..._common(opts),
      cancelText: opts.cancelText ?? 'Cancel',
      subject: opts.subject,
      details: opts.details,
      requireText: opts.requireText,
      requireLabel: opts.requireLabel,
      requireHint: opts.requireHint,
      alertMode: false,
    })
  }

  /**
   * Opens an informational alert dialog with a single OK button.
   * Resolves when the user clicks OK, Escape, or the backdrop.
   */
  function alert(opts: AlertOpts = {}): Promise<void> {
    return _open<void>(TConfirmDialog, 'Alert', undefined, () => undefined, { ..._common(opts), alertMode: true })
  }

  /**
   * Opens a prompt dialog with a text input field.
   * Resolves to the entered string when confirmed, or `null` on cancel / Escape / backdrop.
   */
  function prompt(opts: PromptOpts = {}): Promise<string | null> {
    return _open<string | null>(TPromptDialog, 'Prompt', null, (value) => value ?? '', {
      ..._common(opts),
      cancelText: opts.cancelText ?? 'Cancel',
      inputValue: opts.inputValue ?? '',
      placeholder: opts.placeholder,
      inputLabel: opts.inputLabel,
    })
  }

  return { confirm, alert, prompt }
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Props that all three dialogs share, with their defaults. */
const _common = (opts: DialogBaseOpts) => ({
  title: opts.title,
  message: opts.message,
  confirmText: opts.confirmText ?? 'OK',
  variant: opts.variant ?? 'neutral',
  contentComponent: opts.contentComponent ?? null,
  componentProps: opts.componentProps ?? {},
})

/**
 * Opens `component` in a blocking window without chrome. Resolves once: `confirmed(value)` on confirm,
 * `cancelled` on cancel, Escape, backdrop-click or any other close of the window.
 */
function _open<T>(
  component: Component,
  fallbackLabel: string,
  cancelled: T,
  confirmed: (value?: string) => T,
  componentProps: Record<string, unknown> & { title?: string },
): Promise<T> {
  return new Promise<T>(resolve => {
    // A promise settles once, so the later calls (the window removed after a confirm) change nothing.
    const close = (value: T) => {
      resolve(value)
      modalManager.closeModal(modalId)
    }
    const modalId = modalManager.openModal({
      label: componentProps.title ?? fallbackLabel,
      contentComponent: component,
      componentProps: {
        ...componentProps,
        onConfirm: (value?: string) => close(confirmed(value)),
        onCancel: () => close(cancelled),
      },
      blocking: true,
      blockingDismissible: true,
      resizable: false,
      minimizable: false,
      draggable: false,
      closable: false,
      size: { width: 400, height: 'min-content' },
    })
    _watchModalRemoval(modalId, () => resolve(cancelled))
  })
}

/**
 * Watches the reactive modal list; fires `callback` once when the modal with
 * the given `id` is no longer present.  This handles external close events
 * (Escape key / backdrop-click processed by TModalBoxHost) that bypass the
 * dialog's own onCancel/onConfirm callbacks.
 *
 * Uses `watchEffect` so it reacts to the same reactive source (`modalManager.modals`)
 * as the rest of the system.  The stop handle is called after firing so the
 * watcher is cleaned up and cannot leak.
 */
function _watchModalRemoval(id: string, callback: () => void): void {
  const stop = watchEffect(() => {
    const still = modalManager.modals.value.some(m => m.id === id)
    if (!still) {
      stop()
      callback()
    }
  })
}
