import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { fireEvent, render } from '@testing-library/vue'
import TTree from '../components/TTree.vue'

interface FileNode {
  id: string
  name: string
  children?: FileNode[]
}

const data: FileNode[] = [
  {
    id: 'root',
    name: 'root',
    children: [
      {
        id: 'src',
        name: 'src',
        children: [
          { id: 'index.ts', name: 'index.ts' },
          { id: 'main.ts',  name: 'main.ts' },
        ],
      },
      { id: 'readme', name: 'README.md' },
    ],
  },
]

describe('TTree', () => {
  it('renders only root nodes initially (collapsed)', () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id' },
    })
    // Only the root node should be visible since nothing is expanded
    const nodes = wrapper.findAll('.t-tree__node')
    expect(nodes).toHaveLength(1)
    expect(nodes[0].text()).toContain('root')
  })

  it('expands root node from defaultExpandedKeys', () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: ['root'] },
    })
    // root + src + readme should be visible (src is not expanded, so its children are hidden)
    const nodes = wrapper.findAll('.t-tree__node')
    expect(nodes).toHaveLength(3)
  })

  it('expands nested nodes from defaultExpandedKeys', () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: ['root', 'src'] },
    })
    // root + src + index.ts + main.ts + readme
    const nodes = wrapper.findAll('.t-tree__node')
    expect(nodes).toHaveLength(5)
  })

  it('toggles expansion when clicking the toggle button', async () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: [] },
    })
    expect(wrapper.findAll('.t-tree__node')).toHaveLength(1)

    const toggle = wrapper.find('.t-tree__toggle')
    await toggle.trigger('click')

    expect(wrapper.findAll('.t-tree__node')).toHaveLength(3)
  })

  it('collapses an expanded node when toggle is clicked again', async () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: ['root'] },
    })
    expect(wrapper.findAll('.t-tree__node')).toHaveLength(3)

    const toggle = wrapper.find('.t-tree__toggle')
    await toggle.trigger('click')

    expect(wrapper.findAll('.t-tree__node')).toHaveLength(1)
  })

  it('emits update:expandedKeys when toggling', async () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: [] },
    })
    await wrapper.find('.t-tree__toggle').trigger('click')
    const emitted = wrapper.emitted('update:expandedKeys')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toContain('root')
  })

  it('emits node-click when a node row is clicked', async () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: [] },
    })
    await wrapper.find('.t-tree__node').trigger('click')
    const emitted = wrapper.emitted('node-click')
    expect(emitted).toBeTruthy()
    expect((emitted![0][0] as FileNode).id).toBe('root')
  })

  it('supports controlled expandedKeys (v-model)', async () => {
    let keys: (string | number)[] = []
    const wrapper = mount(TTree, {
      props: {
        data,
        nodeKey: 'id',
        expandedKeys: keys,
        'onUpdate:expandedKeys': (newKeys: (string | number)[]) => {
          keys = newKeys
          wrapper.setProps({ expandedKeys: newKeys })
        },
      },
    })
    expect(wrapper.findAll('.t-tree__node')).toHaveLength(1)

    await wrapper.find('.t-tree__toggle').trigger('click')
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.t-tree__node')).toHaveLength(3)
  })

  it('uses custom childrenKey', () => {
    interface ItemNode { key: string; label: string; items?: ItemNode[] }
    const itemData: ItemNode[] = [
      {
        key: 'a',
        label: 'A',
        items: [
          { key: 'b', label: 'B' },
        ],
      },
    ]
    const wrapper = mount(TTree, {
      props: {
        data: itemData as unknown as Record<string, unknown>[],
        nodeKey: 'key',
        childrenKey: 'items',
        defaultExpandedKeys: ['a'],
      },
    })
    const nodes = wrapper.findAll('.t-tree__node')
    expect(nodes).toHaveLength(2)
  })

  it('renders the node scoped slot', () => {
    const wrapper = mount(TTree, {
      props: { data, nodeKey: 'id', defaultExpandedKeys: [] },
      slots: {
        node: `<template #node="{ data }"><span class="custom-label">{{ data.name }}</span></template>`,
      },
    })
    expect(wrapper.find('.custom-label').text()).toBe('root')
  })

  it('leaf nodes have no toggle button', () => {
    const leafData: FileNode[] = [{ id: 'leaf', name: 'leaf.ts' }]
    const wrapper = mount(TTree, {
      props: { data: leafData, nodeKey: 'id' },
    })
    expect(wrapper.find('.t-tree__toggle').exists()).toBe(false)
    expect(wrapper.find('.t-tree__toggle-placeholder').exists()).toBe(true)
  })
})

describe('TTree keyboard', () => {
  it('arrows, Home and End move the focus, Left and Right close and open', async () => {
    const { getAllByRole } = render(TTree, { props: { data, nodeKey: 'id' } })
    const rows = () => getAllByRole('treeitem')
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key })
    const at = () => rows().indexOf(document.activeElement!)
    expect(rows()[0]!.tabIndex).toBe(0)
    rows()[0]!.focus()
    await press('ArrowRight')
    expect(rows()).toHaveLength(3)
    expect(at()).toBe(0)
    await press('ArrowRight')
    expect(at()).toBe(1)
    await press('ArrowRight')
    await press('End')
    expect(at()).toBe(4)
    expect(rows().map((r) => r.tabIndex)).toEqual([-1, -1, -1, -1, 0])
    await press('ArrowUp')
    await press('ArrowLeft')
    expect(at()).toBe(1)
    await press('ArrowLeft')
    expect(rows()).toHaveLength(3)
    await press('ArrowDown')
    expect(at()).toBe(2)
    await press('ArrowLeft')
    expect(at()).toBe(0)
    await press('End')
    await press('Home')
    expect(at()).toBe(0)
  })

  it('Space and Enter are a click on the node', async () => {
    const { getByRole, emitted } = render(TTree, { props: { data, nodeKey: 'id' } })
    await fireEvent.keyDown(getByRole('treeitem'), { key: ' ' })
    await fireEvent.keyDown(getByRole('treeitem'), { key: 'Enter' })
    expect(emitted()['node-click']).toHaveLength(2)
  })
})

describe('TTree check boxes', () => {
  const all = ['root', 'src']
  const mountBoxes = (props: Record<string, unknown> = {}) =>
    render(TTree, { props: { data, nodeKey: 'id', selectable: 'checkbox', defaultExpandedKeys: all, ...props } })
  const states = (rows: HTMLElement[]) => rows.map((r) => r.getAttribute('aria-checked'))

  it('the state of a parent comes from its children', async () => {
    const { getAllByRole, emitted, rerender } = mountBoxes({ checkedKeys: ['main.ts'] })
    expect(states(getAllByRole('treeitem'))).toEqual(['mixed', 'mixed', 'false', 'true', 'false'])
    await rerender({ checkedKeys: ['main.ts', 'index.ts'] })
    expect(states(getAllByRole('treeitem'))).toEqual(['mixed', 'true', 'true', 'true', 'false'])
    await fireEvent.click(getAllByRole('treeitem')[0]!)
    expect(emitted()['update:checkedKeys']).toEqual([[['main.ts', 'index.ts', 'readme']]])
  })

  it('keeps the state itself without checkedKeys; Space and the box toggle', async () => {
    const { getAllByRole, container } = mountBoxes()
    await fireEvent.keyDown(getAllByRole('treeitem')[1]!, { key: ' ' })
    expect(states(getAllByRole('treeitem'))).toEqual(['mixed', 'true', 'true', 'true', 'false'])
    await fireEvent.click(container.querySelectorAll('.t-tree__check')[1]!)
    expect(states(getAllByRole('treeitem'))).toEqual(['false', 'false', 'false', 'false', 'false'])
    await fireEvent.click(container.querySelectorAll('input')[4]!)
    expect(states(getAllByRole('treeitem'))).toEqual(['mixed', 'false', 'false', 'false', 'true'])
  })

  it('keys outside the data stay; a disabled node is not changed through its parent', async () => {
    const { getAllByRole, emitted } = mountBoxes({ checkedKeys: ['hidden'], isDisabled: (n: { key: string }) => n.key === 'main.ts' })
    const rows = getAllByRole('treeitem')
    expect(rows[3]!.getAttribute('aria-disabled')).toBe('true')
    await fireEvent.click(rows[3]!)
    expect(emitted()['update:checkedKeys']).toBeUndefined()
    await fireEvent.click(rows[1]!)
    expect(emitted()['update:checkedKeys']).toEqual([[['hidden', 'index.ts']]])
  })

  it('without selectable there are no boxes', () => {
    const { container, getAllByRole } = render(TTree, { props: { data, nodeKey: 'id' } })
    expect(container.querySelector('input')).toBeNull()
    expect(getAllByRole('treeitem')[0]!.hasAttribute('aria-checked')).toBe(false)
  })
})

describe('TTree row slot and words', () => {
  it('the row slot gets the state; a click in it is not a click on the node', async () => {
    const { getAllByText, emitted } = render(TTree, {
      props: { data, nodeKey: 'id', selectable: 'checkbox', checkedKeys: ['readme'], defaultExpandedKeys: ['root'] },
      slots: { row: '<template #row="p"><button>{{ p.data.name }} {{ p.level }} {{ p.checked }} {{ p.indeterminate }}</button></template>' },
    })
    expect(getAllByText(/ /, { selector: 'button' }).map((b) => b.textContent)).toEqual(['root 0 false true', 'src 1 false false', 'README.md 1 true false'])
    await fireEvent.click(getAllByText(/ /, { selector: 'button' })[2]!)
    expect(emitted()['node-click']).toBeUndefined()
    expect(emitted()['update:checkedKeys']).toBeUndefined()
  })

  it('words of the arrow', async () => {
    const { getByRole } = render(TTree, { props: { data, nodeKey: 'id', expandLabel: 'Розгорнути', collapseLabel: 'Згорнути' } })
    await fireEvent.click(getByRole('button', { name: 'Розгорнути' }))
    expect(getByRole('button', { name: 'Згорнути' })).toBeTruthy()
  })

  it('shows a JSON value: the root is collapsed, the fields are nodes of any depth', async () => {
    const json = [{ id: '$', text: 'JSON', children: [{ id: '$.a', text: 'a', children: [{ id: '$.a.0', text: '0: 1' }] }, { id: '$.b', text: 'b: null' }] }]
    const { getAllByRole, getByRole } = render(TTree, {
      props: { data: json, nodeKey: 'id' },
      slots: { node: '<template #node="{ data }">{{ data.text }}</template>' },
    })
    expect(getAllByRole('treeitem').map((r) => r.textContent!.trim())).toEqual(['JSON'])
    await fireEvent.click(getByRole('button', { name: 'Expand' }))
    await fireEvent.click(getByRole('button', { name: 'Expand' }))
    expect(getAllByRole('treeitem').map((r) => r.textContent!.trim())).toEqual(['JSON', 'a', '0: 1', 'b: null'])
  })
})
