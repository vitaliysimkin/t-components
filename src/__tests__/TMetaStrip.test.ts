import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import TMetaStrip from '../components/TMetaStrip.vue'

describe('TMetaStrip', () => {
  it('renders each kind with separators between items', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)', component: { render: () => null } }] })
    const { container, getByText } = render(TMetaStrip, {
      props: {
        items: [
          { kind: 'tag', label: 'Open', tone: 'green' },
          { kind: 'text', label: 'Bug' },
          { kind: 'mono', label: 'T-42' },
          { kind: 'link', label: 'Parent', to: '/tickets/1' },
          { kind: 'time', value: '2026-11-30T10:00:00Z' }
        ]
      },
      global: { plugins: [router] }
    })
    expect(getByText('Open').classList).toContain('t-tag--green')
    expect(getByText('Bug').tagName).toBe('SPAN')
    expect(getByText('T-42').tagName).toBe('CODE')
    expect(getByText('Parent').getAttribute('href')).toBe('/tickets/1')
    expect(container.querySelector('time')?.getAttribute('datetime')).toBe('2026-11-30T10:00:00Z')
    expect(container.querySelectorAll('.t-meta-strip__sep')).toHaveLength(4)
  })

  it('formats the time with formatTime', () => {
    const { container } = render(TMetaStrip, {
      props: { items: [{ kind: 'time', value: '2026-11-30T10:00:00Z' }], formatTime: (v: string) => `at ${v.slice(0, 10)}` }
    })
    expect(container.querySelector('time')?.textContent).toBe('at 2026-11-30')
  })
})
