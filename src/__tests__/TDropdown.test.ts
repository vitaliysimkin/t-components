import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { h, nextTick } from 'vue'
import TDropdown from '../components/TDropdown.vue'
import TMenu from '../components/TMenu.vue'

const renderOpen = async (card?: boolean) => {
  const { getByText } = render(TDropdown, {
    props: { card },
    slots: {
      trigger: ({ triggerProps }: { triggerProps: Record<string, unknown> }) => h('button', triggerProps, 'Open'),
      default: () => 'Panel',
    },
  })
  getByText('Open').click()
  await nextTick()
  return document.body.querySelector('.t-dropdown-panel') as HTMLElement
}

describe('TDropdown', () => {
  it('card: panel gets the card look', async () => {
    expect((await renderOpen(true)).classList.contains('is-card')).toBe(true)
  })

  it('without card the panel stays plain', async () => {
    expect((await renderOpen()).classList.contains('is-card')).toBe(false)
  })

  it('block: the trigger takes the whole width', () => {
    const { container } = render(TDropdown, { props: { block: true } })
    expect(container.querySelector('.t-dropdown')!.classList.contains('is-block')).toBe(true)
  })

  it('Escape closes one dropdown at a time and reaches the window only when none is open', async () => {
    const outside = vi.fn()
    window.addEventListener('keydown', outside)
    const trigger = (name: string) => ({ triggerProps }: { triggerProps: Record<string, unknown> }) => h('button', triggerProps, name)
    const { getByText, queryByText } = render(TDropdown, {
      props: { closeOnPanelClick: false },
      slots: {
        trigger: trigger('Outer'),
        default: () => h(TDropdown, null, { trigger: trigger('Inner'), default: () => h('button', 'Deep') }),
      },
    })
    await fireEvent.click(getByText('Outer'))
    await fireEvent.click(getByText('Inner'))
    getByText('Deep').focus()
    await fireEvent.keyDown(getByText('Deep'), { key: 'Escape' })
    expect(queryByText('Deep')).toBeNull()
    expect(document.activeElement).toBe(getByText('Inner'))
    await fireEvent.keyDown(getByText('Inner'), { key: 'Escape' })
    expect(queryByText('Inner')).toBeNull()
    expect(outside).not.toHaveBeenCalled()
    await fireEvent.keyDown(getByText('Outer'), { key: 'Escape' })
    expect(outside).toHaveBeenCalledTimes(1)
    window.removeEventListener('keydown', outside)
  })

  it('Escape gives the focus back to the trigger after a click on plain content', async () => {
    const { getByText } = render(TDropdown, {
      slots: {
        trigger: ({ triggerProps }: { triggerProps: Record<string, unknown> }) => h('button', triggerProps, 'Open'),
        default: () => 'Panel',
      },
    })
    await fireEvent.click(getByText('Open'))
    await fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(document.activeElement).toBe(getByText('Open'))
  })

  it('Escape stays inside when the content closes the dropdown itself', async () => {
    const outside = vi.fn()
    window.addEventListener('keydown', outside)
    const { getByText, queryByText } = render(TDropdown, {
      slots: {
        trigger: ({ triggerProps, isOpen }: { triggerProps: { onClick: () => void }, isOpen: boolean }) =>
          h('button', { ...triggerProps, onKeydown: () => isOpen && triggerProps.onClick() }, 'Open'),
        default: () => 'Panel',
      },
    })
    await fireEvent.click(getByText('Open'))
    await fireEvent.keyDown(getByText('Open'), { key: 'Escape' })
    expect(queryByText('Panel')).toBeNull()
    expect(outside).not.toHaveBeenCalled()
    window.removeEventListener('keydown', outside)
  })

  it('arrows on the trigger go into the open TMenu', async () => {
    const { getByText } = render(TDropdown, {
      slots: {
        trigger: ({ triggerProps }: { triggerProps: Record<string, unknown> }) => h('button', triggerProps, 'Open'),
        default: () => h(TMenu, { items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }),
      },
    })
    await fireEvent.click(getByText('Open'))
    await fireEvent.keyDown(getByText('Open'), { key: 'ArrowDown' })
    expect((document.activeElement as HTMLElement).dataset.id).toBe('a')
  })
})
