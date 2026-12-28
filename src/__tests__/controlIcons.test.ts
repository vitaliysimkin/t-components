import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/vue'
import { iconLoaded } from '@iconify/vue'
import '../icons/ticon-set'
import TInput from '../components/TInput.vue'
import TSelect from '../components/TSelect.vue'
import TTree from '../components/TTree.vue'

// The optional `icons` entry is NOT imported here: the components must draw
// their own controls with the built-in `ticon:*` set alone.
const sources = import.meta.glob<string>(['../**/*.{vue,ts}', '!../__tests__/**', '!../icons/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
// A quoted `prefix:name` of a known icon set; other quoted pairs (events, CSS) do not match.
const ICON = /['"`]((?:ticon|system-uicons|material-symbols(?:-light)?|mdi|solar):[a-z0-9-]+)['"`]/g

describe('icons of the built-in controls', () => {
  it('every icon named in the sources is in the built-in set', () => {
    const names = Object.entries(sources).flatMap(([file, text]) =>
      [...text.matchAll(ICON)].map(match => ({ file, icon: match[1] })),
    )
    expect(names.length).toBeGreaterThan(40)
    expect(names.filter(x => !iconLoaded(x.icon))).toEqual([])
  })

  it('TInput draws its clear button', () => {
    const { container } = render(TInput, { props: { modelValue: 'a', clearable: true } })
    expect(container.querySelector('.t-input-icon--clear')!.getAttribute('data-icon')).toBe('ticon:close-thin')
  })

  it('TSelect draws its arrow, closed and open', async () => {
    const { container } = render(TSelect, { props: { options: ['a', 'b'] } })
    const arrow = () => container.querySelector('.t-input-icon--suffix')!.getAttribute('data-icon')
    expect(arrow()).toBe('ticon:chevron-down')
    await fireEvent.mouseDown(container.querySelector('.t-select__trigger')!)
    await fireEvent.click(container.querySelector('.t-select__trigger')!)
    expect(arrow()).toBe('ticon:chevron-up')
  })

  it('TTree draws its toggle', () => {
    const { container } = render(TTree, {
      props: { nodeKey: 'key', data: [{ key: 'a', label: 'A', children: [{ key: 'b', label: 'B' }] }] },
    })
    expect(container.querySelector('.t-tree__toggle-icon')!.getAttribute('data-icon')).toBe('ticon:chevron-down')
  })
})
