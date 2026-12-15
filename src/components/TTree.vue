<script setup lang="ts" generic="T extends Record<string, unknown>">
import { computed, ref, useTemplateRef, watch, type FunctionalComponent } from 'vue'
import Checkbox from './TCheckbox.vue'
import Icon from './TIcon.vue'

// ─── Public types ────────────────────────────────────────────────────────────

export interface TTreeNodeSlotProps<N = Record<string, unknown>> {
  /** The internal tree node wrapper (contains `key`, `level`, `children`) */
  node: TTreeNode<N>
  /** The raw data item */
  data: N
  /** Whether this node is currently expanded */
  expanded: boolean
  /** Depth level starting at 0 */
  level: number
}

export interface TTreeRowSlotProps<N = Record<string, unknown>> extends TTreeNodeSlotProps<N> {
  /** With `selectable`: the box is checked (a parent: all its leaves are) */
  checked: boolean
  /** With `selectable`: some leaves of the parent are checked */
  indeterminate: boolean
}

export interface TTreeNode<N = Record<string, unknown>> {
  key: string | number
  data: N
  level: number
  children: TTreeNode<N>[]
  hasChildren: boolean
}

export interface TTreeProps<N = Record<string, unknown>> {
  /** Tree data array */
  data: N[]
  /** Key on each node object that holds the unique identifier */
  nodeKey: string
  /** Key on each node object that holds the children array (default: 'children') */
  childrenKey?: string
  /** Keys of nodes that should be expanded by default (uncontrolled mode) */
  defaultExpandedKeys?: (string | number)[]
  /** Controlled expanded keys — use with v-model:expandedKeys */
  expandedKeys?: (string | number)[]
  /** A check box on every row; the state of a parent comes from its children */
  selectable?: 'checkbox'
  /** Keys of the checked leaves — use with v-model:checkedKeys */
  checkedKeys?: (string | number)[]
  /** The check box of the node cannot be changed, also through its parent */
  isDisabled?: (node: TTreeNode<N>) => boolean
  expandLabel?: string
  collapseLabel?: string
}

// ─── Props / emits / slots ────────────────────────────────────────────────────

const props = withDefaults(defineProps<TTreeProps<T> & {
  /** Internal, for TFileTree: attributes of the row button of a node; the tree then draws no indent, arrow or look of its own */
  rowAttrs?: (key: string | number) => Record<string, unknown>
}>(), {
  childrenKey: 'children',
  defaultExpandedKeys: () => [],
  expandedKeys: undefined,
  selectable: undefined,
  checkedKeys: undefined,
  isDisabled: undefined,
  expandLabel: 'Expand',
  collapseLabel: 'Collapse',
  rowAttrs: undefined,
})

const emit = defineEmits<{
  'node-click': [data: T, node: TTreeNode<T>]
  'update:expandedKeys': [keys: (string | number)[]]
  'update:checkedKeys': [keys: (string | number)[]]
}>()

const slots = defineSlots<{
  node?: (props: TTreeNodeSlotProps<T>) => unknown
  /** End of the row: buttons, tags. A click here is not a click on the node */
  row?: (props: TTreeRowSlotProps<T>) => unknown
}>()

// ─── Expansion state ─────────────────────────────────────────────────────────

/** Uncontrolled internal state — only used when `expandedKeys` prop is absent */
const internalExpanded = ref<Set<string | number>>(
  new Set(props.defaultExpandedKeys),
)

const isControlled = computed(() => props.expandedKeys !== undefined)

const expandedSet = computed<Set<string | number>>(() => {
  if (isControlled.value) {
    return new Set(props.expandedKeys!)
  }
  return internalExpanded.value
})

// Sync internal state when switching from uncontrolled → controlled externally.
watch(
  () => props.expandedKeys,
  (next) => {
    if (next !== undefined) {
      internalExpanded.value = new Set(next)
    }
  },
)

function isExpanded(key: string | number): boolean {
  return expandedSet.value.has(key)
}

function toggleNode(key: string | number) {
  const next = new Set(expandedSet.value)
  if (next.has(key)) {
    next.delete(key)
  } else {
    next.add(key)
  }

  if (isControlled.value) {
    emit('update:expandedKeys', Array.from(next))
  } else {
    internalExpanded.value = next
    emit('update:expandedKeys', Array.from(next))
  }
}

// ─── Tree building ───────────────────────────────────────────────────────────

function buildNodes(items: T[], level: number): TTreeNode<T>[] {
  return items.map((item) => {
    const key = item[props.nodeKey] as string | number
    const rawChildren = (item[props.childrenKey!] as T[] | undefined) ?? []
    const children = buildNodes(rawChildren, level + 1)
    return {
      key,
      data: item,
      level,
      children,
      hasChildren: children.length > 0,
    }
  })
}

const rootNodes = computed<TTreeNode<T>[]>(() => buildNodes(props.data, 0))

// ─── Flat visible list (avoids deep recursion in template) ───────────────────

function flatten(nodes: TTreeNode<T>[]): TTreeNode<T>[] {
  const result: TTreeNode<T>[] = []
  for (const node of nodes) {
    result.push(node)
    if (node.hasChildren && isExpanded(node.key)) {
      result.push(...flatten(node.children))
    }
  }
  return result
}

const visibleNodes = computed(() => flatten(rootNodes.value))

// ─── Check boxes ─────────────────────────────────────────────────────────────

interface CheckState { checked: boolean; indeterminate: boolean; disabled: boolean; /** Enabled leaves below, or the leaf itself */ leaves: TTreeNode<T>[] }
const NO_CHECK = { checked: false, indeterminate: false, disabled: true }

const ownChecked = ref<(string | number)[]>([])
const checkedSet = computed(() => new Set(props.checkedKeys ?? ownChecked.value))

const checkStates = computed(() => {
  const out = new Map<string | number, CheckState>()
  const walk = (node: TTreeNode<T>): CheckState => {
    const disabled = props.isDisabled?.(node) ?? false
    let state: CheckState
    if (node.hasChildren) {
      const below = node.children.map(walk)
      const checked = below.every((s) => s.checked)
      const leaves = below.flatMap((s) => s.leaves)
      state = {
        checked,
        indeterminate: !checked && below.some((s) => s.checked || s.indeterminate),
        disabled: disabled || !leaves.length,
        leaves: disabled ? [] : leaves,
      }
    } else {
      state = { checked: checkedSet.value.has(node.key), indeterminate: false, disabled, leaves: disabled ? [] : [node] }
    }
    out.set(node.key, state)
    return state
  }
  if (props.selectable) rootNodes.value.forEach(walk)
  return out
})

const checkOf = (key: string | number) => checkStates.value.get(key) ?? NO_CHECK

function toggleCheck(node: TTreeNode<T>) {
  const state = checkStates.value.get(node.key)
  if (!state || state.disabled) return
  const next = new Set(checkedSet.value)
  const check = !state.leaves.every((leaf) => next.has(leaf.key))
  for (const leaf of state.leaves) {
    if (check) next.add(leaf.key)
    else next.delete(leaf.key)
  }
  ownChecked.value = [...next]
  emit('update:checkedKeys', [...next])
}

// ─── Handlers ────────────────────────────────────────────────────────────────

const bare = computed(() => !!props.rowAttrs)
const SlotOnly: FunctionalComponent = (_, { slots: own }) => own.default?.()
const root = useTemplateRef<HTMLElement>('root')

// One row is in the tab order; the arrows move between the rows.
const activeKey = ref<string | number>()
const tabKey = computed(() => (visibleNodes.value.find((n) => n.key === activeKey.value) ?? visibleNodes.value[0])?.key)

function onNodeClick(node: TTreeNode<T>, event?: Event) {
  const target = event?.target as Element | undefined
  if (target?.closest('.t-tree__check, .t-tree__row')) return
  // A click on the text checks the box, a click on a link or a button in it does not.
  if (props.selectable && !target?.closest('a, button, input, select, textarea, label')) toggleCheck(node)
  emit('node-click', node.data, node)
}

function onKeydown(event: KeyboardEvent, node: TTreeNode<T>, index: number) {
  if (event.ctrlKey || event.altKey || event.metaKey) return
  const onRow = event.target === event.currentTarget
  // A click leaves the focus on the arrow of the row; the keys of the slots are their own.
  if (!onRow && !(event.target as Element).closest('.t-tree__toggle')) return
  const list = visibleNodes.value
  const open = node.hasChildren && isExpanded(node.key)
  let to = index
  switch (event.key) {
    case 'ArrowDown': to = Math.min(index + 1, list.length - 1); break
    case 'ArrowUp': to = Math.max(index - 1, 0); break
    case 'Home': to = 0; break
    case 'End': to = list.length - 1; break
    case 'ArrowRight':
      if (open) to = index + 1
      else if (node.hasChildren) toggleNode(node.key)
      break
    case 'ArrowLeft':
      if (open) toggleNode(node.key)
      else while (to > 0 && list[to]!.level >= node.level && node.level > 0) to--
      break
    case ' ':
    case 'Enter':
      if (!onRow || bare.value) return // a button does it itself
      if (event.key === ' ' && props.selectable) toggleCheck(node)
      else onNodeClick(node)
      break
    default: return
  }
  event.preventDefault()
  ;(root.value?.children[to] as HTMLElement | undefined)?.focus()
}

function onToggleClick(event: MouseEvent, node: TTreeNode<T>) {
  event.stopPropagation()
  toggleNode(node.key)
}
</script>

<template>
  <div
    ref="root"
    class="t-tree"
    role="tree"
    :aria-multiselectable="selectable ? true : undefined"
  >
    <component
      :is="bare ? 'button' : 'div'"
      v-for="(node, index) in visibleNodes"
      :key="node.key"
      :class="bare ? undefined : ['t-tree__node', `level-${node.level}`, { 'has-children': node.hasChildren, 'is-expanded': isExpanded(node.key) }]"
      :style="bare ? undefined : { '--t-tree-node-indent': `${node.level * 1.25}rem` }"
      role="treeitem"
      :tabindex="node.key === tabKey ? 0 : -1"
      :aria-expanded="node.hasChildren ? isExpanded(node.key) : undefined"
      :aria-level="node.level + 1"
      :aria-checked="selectable ? (checkOf(node.key).indeterminate ? 'mixed' : checkOf(node.key).checked) : undefined"
      :aria-disabled="selectable && checkOf(node.key).disabled ? true : undefined"
      v-bind="rowAttrs?.(node.key)"
      @click="onNodeClick(node, $event)"
      @focusin="activeKey = node.key"
      @keydown="onKeydown($event, node, index)"
    >
      <template v-if="!bare">
        <span class="t-tree__indent" />

        <button
          v-if="node.hasChildren"
          type="button"
          class="t-tree__toggle"
          :aria-label="isExpanded(node.key) ? collapseLabel : expandLabel"
          tabindex="-1"
          @click="onToggleClick($event, node)"
        >
          <Icon
            :icon="isExpanded(node.key) ? 'system-uicons:chevron-up' : 'system-uicons:chevron-down'"
            class="t-tree__toggle-icon"
            aria-hidden="true"
          />
        </button>
        <span
          v-else
          class="t-tree__toggle-placeholder"
        />

        <!-- The pointer goes through the box to the span: the browser must not flip a box whose state may stay mixed. -->
        <span
          v-if="selectable"
          class="t-tree__check"
          @click.self="toggleCheck(node)"
        >
          <Checkbox
            size="small"
            :model-value="checkOf(node.key).checked"
            :indeterminate="checkOf(node.key).indeterminate"
            :disabled="checkOf(node.key).disabled"
            tabindex="-1"
            aria-hidden="true"
            @update:model-value="toggleCheck(node)"
          />
        </span>
      </template>

      <component
        :is="bare ? SlotOnly : 'span'"
        :class="bare ? undefined : 't-tree__content'"
      >
        <slot
          name="node"
          :node="node"
          :data="node.data"
          :expanded="isExpanded(node.key)"
          :level="node.level"
        >
          <span class="t-tree__default-label">{{ node.key }}</span>
        </slot>
      </component>

      <span
        v-if="slots.row"
        class="t-tree__row"
      >
        <slot
          name="row"
          :node="node"
          :data="node.data"
          :expanded="isExpanded(node.key)"
          :level="node.level"
          :checked="checkOf(node.key).checked"
          :indeterminate="checkOf(node.key).indeterminate"
        />
      </span>
    </component>
  </div>
</template>

<style scoped>
.t-tree {
  display: flex;
  flex-direction: column;
  color: var(--t-color-text);
  font-family: var(--t-font-ui);
  font-size: var(--t-font-size-default);
}

.t-tree__node {
  display: flex;
  align-items: center;
  gap: var(--t-space-1);
  padding: var(--t-space-1) var(--t-space-2);
  padding-left: calc(var(--t-tree-node-indent, 0rem) + var(--t-space-2));
  min-height: var(--t-control-h-small);
  cursor: pointer;
  border-radius: var(--t-radius-default);
  transition: background-color 120ms ease;
  user-select: none;
}

.t-tree__node:hover {
  background: color-mix(in srgb, var(--t-color-text) 5%, transparent);
}

.t-tree__node:focus-visible {
  outline: 2px solid var(--t-color-accent);
  outline-offset: -2px;
}

.t-tree__indent {
  flex-shrink: 0;
}

.t-tree__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: var(--t-radius-small);
  cursor: pointer;
  color: var(--t-color-text-muted);
  transition: color 120ms ease, background-color 120ms ease;
}

.t-tree__toggle:hover {
  color: var(--t-color-text);
  background: color-mix(in srgb, var(--t-color-text) 8%, transparent);
}

.t-tree__toggle-placeholder {
  display: inline-flex;
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
}

.t-tree__toggle-icon {
  font-size: 1em;
}

.t-tree__content {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.t-tree__default-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.t-tree__check {
  display: inline-flex;
  flex: none;
  padding: var(--t-space-1);
}

.t-tree__check > * {
  pointer-events: none;
}

.t-tree__row {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: var(--t-space-1);
  margin-left: auto;
  cursor: default;
}
</style>
