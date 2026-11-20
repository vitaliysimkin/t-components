/** Node of a file tree: a folder has `children`, a file does not. */
export interface TPathNode<T = unknown> {
  /** Unique in the tree. Built from paths — file: the original path; folder: the path prefix */
  key: string
  label: string
  children?: TPathNode<T>[]
  /** File data for slots and the `select` event */
  item?: T
  /** Row tooltip of a file (default: `key`) */
  title?: string
  /** Extra class of a file row */
  class?: string
}

/** Build a tree from `/`-separated paths: folders first, single-folder chains merged into one `a/b` row. */
export function buildPathTree(paths: string[]): TPathNode[] {
  const root: TPathNode[] = []
  for (const path of paths) {
    const parts = path.split('/').filter(Boolean)
    let list = root
    parts.forEach((label, i) => {
      const file = i === parts.length - 1
      const key = file ? path : parts.slice(0, i + 1).join('/')
      let node = list.find((n) => n.key === key)
      if (!node) {
        node = file ? { key, label } : { key, label, children: [] }
        list.push(node)
      }
      if (node.children) list = node.children
    })
  }
  return dirsFirst(mergeChains(root))
}

function dirsFirst<T>(nodes: TPathNode<T>[]): TPathNode<T>[] {
  return nodes
    .map((n) => (n.children ? { ...n, children: dirsFirst(n.children) } : n))
    .sort((a, b) => Number(!a.children) - Number(!b.children))
}

/** A folder that holds only one folder and no files becomes one `a{sep}b` row with the key of the deepest folder. */
export function mergeChains<T>(nodes: TPathNode<T>[], sep = '/'): TPathNode<T>[] {
  return nodes.map((n) => {
    if (!n.children) return n
    let cur = n
    let label = n.label
    while (cur.children?.length === 1 && cur.children[0]!.children) {
      cur = cur.children[0]!
      label += `${sep}${cur.label}`
    }
    return { ...cur, label, children: mergeChains(cur.children ?? [], sep) }
  })
}

/** Long label → [head, tail]: the head is ellipsized, the tail (extension, date, last folder) stays visible. Short → null. */
export function splitMiddle(label: string, tail = 13): [string, string] | null {
  if (label.length <= tail + 8) return null
  const slash = label.lastIndexOf('/')
  if (slash > 0 && label.length - slash - 1 <= 20) return [label.slice(0, slash + 1), label.slice(slash + 1)]
  return [label.slice(0, -tail), label.slice(-tail)]
}

/** Nodes from the root down to the node with `key` (inclusive), or null. */
export function findPath<T>(nodes: TPathNode<T>[], key: string): TPathNode<T>[] | null {
  for (const n of nodes) {
    if (n.key === key) return [n]
    const sub = n.children && findPath(n.children, key)
    if (sub) return [n, ...sub]
  }
  return null
}

export function countFiles<T>(n: TPathNode<T>): number {
  return n.children ? n.children.reduce((s, c) => s + countFiles(c), 0) : 1
}

/** Keys of all folders of the tree. */
export function folderKeys<T>(nodes: TPathNode<T>[]): string[] {
  const out: string[] = []
  const walk = (list: TPathNode<T>[]) => {
    for (const n of list) if (n.children) { out.push(n.key); walk(n.children) }
  }
  walk(nodes)
  return out
}

/** Files of a folder for a dropdown: one section per folder (path from `dir`), the folder's own files first. */
export function flyoutSections<T>(dir: TPathNode<T>): { path: string; files: TPathNode<T>[] }[] {
  const out: { path: string; files: TPathNode<T>[] }[] = []
  const walk = (n: TPathNode<T>, path: string) => {
    const files = (n.children ?? []).filter((c) => !c.children)
    if (files.length) out.push({ path, files })
    for (const c of n.children ?? []) if (c.children) walk(c, `${path} / ${c.label}`)
  }
  walk(dir, dir.label)
  return out
}
