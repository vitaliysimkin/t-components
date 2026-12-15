import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import { h } from 'vue'
import TEmpty from '../components/TEmpty.vue'
// Register the optional system-uicons set so the custom-icon test below can
// resolve `system-uicons:search` (components auto-register only `ticon:*`).
import '../icons/index'

describe('TEmpty', () => {
  it('renders description prop', () => {
    const { getByText } = render(TEmpty, { props: { description: 'Nothing here yet' } })
    expect(getByText('Nothing here yet')).not.toBeNull()
  })

  it('does not render description element when prop is absent', () => {
    const { container } = render(TEmpty)
    expect(container.querySelector('.t-empty__description')).toBeNull()
  })

  it('renders the default icon when no icon prop is provided', () => {
    const { container } = render(TEmpty)
    const iconEl = container.querySelector('[data-icon]')
    expect(iconEl).not.toBeNull()
    // TEmpty's default icon is `ticon:inbox`, part of the library's curated
    // `ticon:*` set which is bundled offline. So it passes straight through
    // via TIcon (it is NOT the `ticon:missing` fallback).
    expect(iconEl?.getAttribute('data-icon')).toBe('ticon:inbox')
  })

  it('renders a custom icon via icon prop', () => {
    const { container } = render(TEmpty, { props: { icon: 'system-uicons:search' } })
    const iconEl = container.querySelector('[data-icon]')
    expect(iconEl?.getAttribute('data-icon')).toBe('system-uicons:search')
  })

  it('renders default slot content below description', () => {
    const { container } = render({
      setup() {
        return () =>
          h(TEmpty, { description: 'Empty' }, {
            default: () => h('button', 'Reload'),
          })
      },
    })
    const content = container.querySelector('.t-empty__content')
    expect(content).not.toBeNull()
    expect(content?.querySelector('button')?.textContent).toBe('Reload')
  })

  it('does not render content wrapper when default slot is absent', () => {
    const { container } = render(TEmpty, { props: { description: 'No data' } })
    expect(container.querySelector('.t-empty__content')).toBeNull()
  })

  it('renders custom icon via icon slot (overrides icon prop)', () => {
    const { container } = render({
      setup() {
        return () =>
          h(TEmpty, {}, {
            icon: () => h('span', { class: 'custom-icon' }, '★'),
          })
      },
    })
    // Custom slot content is rendered inside .t-empty__icon
    expect(container.querySelector('.custom-icon')).not.toBeNull()
    // The default <Icon> component should NOT be rendered when slot is filled
    expect(container.querySelector('[data-icon]')).toBeNull()
  })

  it('shows the title and the icon of the tone; danger is an alert', () => {
    const { container, getByRole, getByText } = render(TEmpty, { props: { title: 'Failed', tone: 'danger' } })
    expect(getByRole('alert').classList).toContain('t-empty--danger')
    expect(getByText('Failed').classList).toContain('t-empty__title')
    expect(container.querySelector('[data-icon]')?.getAttribute('data-icon')).toBe('ticon:error')
  })

  it('emits retry', async () => {
    const { getByRole, emitted, rerender } = render(TEmpty, { props: { retry: true } })
    await fireEvent.click(getByRole('button', { name: 'Retry' }))
    expect(emitted('retry')).toHaveLength(1)
    await rerender({ retryLabel: 'Повторити' })
    expect(getByRole('button', { name: 'Повторити' })).not.toBeNull()
  })

  it('inline has no icon by itself; compact keeps it', async () => {
    const { container, rerender } = render(TEmpty, { props: { description: 'None', inline: true } })
    expect(container.querySelector('.t-empty--inline')).not.toBeNull()
    expect(container.querySelector('.t-empty__icon')).toBeNull()
    await rerender({ inline: false, compact: true })
    expect(container.querySelector('.t-empty--compact .t-empty__icon')).not.toBeNull()
  })
})
