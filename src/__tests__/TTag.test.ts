import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TTag from '../components/TTag.vue'

const tag = (props = {}) => render(TTag, { props: { label: 'x', ...props } }).container.querySelector('.t-tag')!

describe('TTag', () => {
  it('keeps the old variants and sizes', () => {
    expect([...tag().classList]).toEqual(['t-tag', 't-tag--gray', 't-tag--medium'])
    expect([...tag({ variant: 'teal', size: 'large' }).classList]).toEqual(['t-tag', 't-tag--teal', 't-tag--large'])
  })

  it.each([
    ['neutral', 'gray'], ['accent', 'accent'], ['info', 'blue'], ['success', 'green'], ['warning', 'yellow'], ['danger', 'red'],
  ])('tone %s wins over variant', (tone, cls) => {
    const list = tag({ tone, variant: 'teal' }).classList
    expect(list).toContain(`t-tag--${cls}`)
    expect(list).not.toContain('t-tag--teal')
  })

  it('draws the dot of the tone; pulse alone draws a blinking dot', () => {
    expect(tag().querySelector('.t-dot')).toBeNull()
    expect(tag({ tone: 'success', dot: true }).querySelector('.t-dot')!.classList).toContain('t-dot--success')
    const live = tag({ tone: 'danger', pulse: true }).querySelector('.t-dot')!
    expect(live.classList).toContain('t-dot--danger')
    expect(live.classList).toContain('t-dot--pulse')
  })

  it('takes size mini, the dashed outline and overlay', () => {
    expect([...tag({ size: 'mini', outline: 'dashed', overlay: true }).classList])
      .toEqual(expect.arrayContaining(['t-tag--mini', 't-tag--dashed', 't-tag--overlay']))
  })

  it('names the remove button and emits remove', async () => {
    const { getByRole, rerender, emitted } = render(TTag, { props: { label: 'x', removable: true } })
    expect(getByRole('button').getAttribute('aria-label')).toBe('Remove tag')
    await rerender({ removeLabel: 'Прибрати' })
    expect(getByRole('button').getAttribute('aria-label')).toBe('Прибрати')
    await fireEvent.click(getByRole('button'))
    expect(emitted('remove')).toHaveLength(1)
  })
})
