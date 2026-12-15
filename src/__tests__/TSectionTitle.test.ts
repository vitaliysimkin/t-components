import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import TSectionTitle from '../components/TSectionTitle.vue'

describe('TSectionTitle', () => {
  it.each([['block', 'H2'], ['part', 'H3'], ['label', 'DIV']] as const)('level %s is %s by default', (level, tag) => {
    const { container, getByText } = render(TSectionTitle, { props: { level }, slots: { default: 'Title' } })
    expect(getByText('Title').tagName).toBe(tag)
    expect(container.querySelector(`.t-section-title--${level}`)).not.toBeNull()
    expect(container.querySelector('.t-section-title__actions')).toBeNull()
  })

  it('takes the tag and the actions slot', () => {
    const { getByRole, getByText } = render(TSectionTitle, { props: { tag: 'h4' }, slots: { default: 'Title', actions: '<i>act</i>' } })
    expect(getByRole('heading', { level: 4 }).textContent).toBe('Title')
    expect(getByText('act').parentElement!.classList).toContain('t-section-title__actions')
  })
})
