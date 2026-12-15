import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/vue'
import TFileTree from '../components/TFileTree.vue'
import TPathCrumbs from '../components/TPathCrumbs.vue'
import { buildPathTree, folderKeys, mergeChains, splitMiddle, type TPathNode } from '../components/path-tree'

const paths = ['logs/2026/09/Common.log', 'logs/2026/09/Error.log', 'src/a.ts', 'README.md']

describe('path-tree', () => {
  it('builds a tree: folders first, single-folder chains merged', () => {
    const [logs, src, readme] = buildPathTree(paths)
    expect(logs).toMatchObject({ key: 'logs/2026/09', label: 'logs/2026/09' })
    expect(logs!.children!.map((n) => n.key)).toEqual(['logs/2026/09/Common.log', 'logs/2026/09/Error.log'])
    expect(src).toMatchObject({ key: 'src', children: [{ key: 'src/a.ts', label: 'a.ts' }] })
    expect(readme).toEqual({ key: 'README.md', label: 'README.md' })
  })

  it('mergeChains joins single-folder chains with a custom separator; folderKeys lists folders', () => {
    const nodes = mergeChains([{ key: 'a', label: 'a', children: [{ key: 'a/b', label: 'b', children: [{ key: 'f', label: 'f' }] }] }], ' / ')
    expect(nodes).toEqual([{ key: 'a/b', label: 'a / b', children: [{ key: 'f', label: 'f' }] }])
    expect(folderKeys(buildPathTree(paths))).toEqual(['logs/2026/09', 'src'])
  })

  it('splitMiddle keeps short labels and splits long ones', () => {
    expect(splitMiddle('Common.log')).toBeNull()
    expect(splitMiddle('very-long-file-name-2026-09-26.log')).toEqual(['very-long-file-name-2', '026-09-26.log'])
    expect(splitMiddle('Application/Instances/Production/09')).toEqual(['Application/Instances/Production/', '09'])
  })
})

describe('TPathCrumbs', () => {
  it('shows folders and the bold file name', () => {
    const { container, getByText } = render(TPathCrumbs, { props: { path: 'logs/09/Common.log' }, slots: { default: '2 KB' } })
    expect(container.querySelector('b')!.textContent).toBe('Common.log')
    expect(getByText('logs')).toBeTruthy()
    expect(container.textContent).toContain('2 KB')
  })
})

describe('TFileTree', () => {
  it('selecting a file emits its path', async () => {
    const { getByText, emitted } = render(TFileTree, { props: { paths } })
    await fireEvent.click(getByText('Error.log'))
    expect(emitted()['update:modelValue']).toEqual([['logs/2026/09/Error.log']])
  })

  it('collapses into a rail with folder buttons', async () => {
    const { getByRole, emitted, rerender, queryByRole } = render(TFileTree, { props: { paths, modelValue: 'src/a.ts' } })
    await fireEvent.click(getByRole('button', { name: 'Collapse tree' }))
    expect(emitted()['update:collapsed']).toEqual([[true]])
    await rerender({ collapsed: true })
    expect(queryByRole('tree')).toBeNull()
    expect(getByRole('button', { name: 'Show tree' })).toBeTruthy()
    expect(getByRole('button', { name: 'src' }).classList).toContain('is-path')
    expect(getByRole('button', { name: 'Files in root' })).toBeTruthy()
  })
})

describe('TFileTree with nodes', () => {
  const nodes: TPathNode<{ size: number }>[] = [
    { key: 'd', label: 'logs', children: [{ key: 'f1', label: 'Common.log', item: { size: 2 }, title: 'Common · 2 KB', class: 'is-new' }] },
    { key: 'f2', label: 'web.config', item: { size: 1 } },
  ]

  it('renders nodes as is, emits select with the node, meta slot on file rows', async () => {
    const { getByText, emitted, container } = render(TFileTree, {
      props: { nodes },
      slots: { meta: '<template #meta="{ node }">{{ node.item.size }} KB</template>' },
    })
    const row = getByText('Common.log').closest('button')!
    expect(row.title).toBe('Common · 2 KB')
    expect(row.classList).toContain('is-new')
    expect(row.querySelector('.t-file-tree__meta')!.textContent).toBe('2 KB')
    expect(container.querySelectorAll('.t-file-tree__meta')).toHaveLength(2)
    await fireEvent.click(row)
    expect(emitted()['update:modelValue']).toEqual([['f1']])
    expect(emitted().select).toEqual([[nodes[0]!.children![0]]])
  })

  it('closed folders: uncontrolled by default, controlled with v-model:closed', async () => {
    const own = render(TFileTree, { props: { nodes } })
    await fireEvent.click(own.getByText('logs'))
    expect(own.emitted()['update:closed']).toEqual([[['d']]])
    expect(own.queryByText('Common.log')).toBeNull()

    const ctl = render(TFileTree, { props: { nodes, closed: [] } })
    await fireEvent.click(ctl.getAllByText('logs')[1]!)
    expect(ctl.emitted()['update:closed']).toEqual([[['d']]])
    expect(ctl.getByText('Common.log')).toBeTruthy()
    await ctl.rerender({ closed: ['d'] })
    expect(ctl.queryByText('Common.log')).toBeNull()
  })

  it('opens closed folders of the selected file', () => {
    const { emitted } = render(TFileTree, { props: { nodes, closed: ['d'], modelValue: 'f1' } })
    expect(emitted()['update:closed']).toEqual([[[]]])
  })

  it('header slots, before slots, hidden rail toggle and railLabel', async () => {
    const { getByText, queryByRole, rerender, container } = render(TFileTree, {
      props: { nodes, hideRailToggle: true, modelValue: 'all', railLabel: 'Whole change' },
      slots: { title: 'My files', actions: '<button>All</button>', before: 'Overview', 'rail-before': 'Rail top' },
    })
    expect(getByText('My files')).toBeTruthy()
    expect(getByText('All')).toBeTruthy()
    expect(getByText('Overview')).toBeTruthy()
    expect(queryByRole('button', { name: 'Collapse tree' })).toBeNull()
    await rerender({ collapsed: true })
    expect(getByText('Rail top')).toBeTruthy()
    expect(container.querySelector('.t-file-tree__vpath')!.textContent).toBe('Whole change')
  })
})

describe('TFileTree rows through TTree', () => {
  it('the keyboard moves between the rows and closes a folder', async () => {
    const { getAllByRole, emitted } = render(TFileTree, { props: { paths, modelValue: 'src/a.ts' } })
    const rows = getAllByRole('treeitem')
    expect(rows.map((r) => [r.tagName, r.getAttribute('aria-level'), r.getAttribute('aria-selected')])).toContainEqual(['BUTTON', '2', 'true'])
    rows[0]!.focus()
    await fireEvent.keyDown(rows[0]!, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rows[1])
    await fireEvent.keyDown(rows[1]!, { key: 'ArrowLeft' })
    await fireEvent.keyDown(rows[0]!, { key: 'ArrowLeft' })
    expect(emitted()['update:closed']).toEqual([[['logs/2026/09']]])
    expect(getAllByRole('treeitem')).toHaveLength(4)
  })
})
