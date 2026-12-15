<script setup lang="ts" generic="T = unknown">
import { computed, ref, watch } from 'vue'
import Dropdown from './TDropdown.vue'
import Icon from './TIcon.vue'
import ToggleButton from './TToggleButton.vue'
import Tree from './TTree.vue'
import { buildPathTree, countFiles, findPath, flyoutSections, folderKeys, splitMiddle, type TPathNode } from './path-tree'

export interface TFileTreeProps<T = unknown> {
  /** `/`-separated file paths */
  paths?: string[]
  /** Ready node tree instead of `paths` (used as is) */
  nodes?: TPathNode<T>[]
  /** Selected file key (v-model) */
  modelValue?: string | null
  /** Tree collapsed into a rail (v-model:collapsed) */
  collapsed?: boolean
  /** Keys of closed folders (v-model:closed); not set — the tree keeps them itself */
  closed?: string[]
  /** Hide the button that collapses the tree into a rail */
  hideRailToggle?: boolean
  /** Rail text when `modelValue` is set but is not a file of the tree */
  railLabel?: string
  label?: string
  rootLabel?: string
  rootFilesLabel?: string
  showTreeLabel?: string
  collapseLabel?: string
  /** Folder tooltip, `{count}` — number of files */
  filesText?: string
}

const props = withDefaults(defineProps<TFileTreeProps<T>>(), {
  paths: () => [],
  modelValue: null,
  collapsed: false,
  hideRailToggle: false,
  railLabel: '',
  label: 'Files',
  rootLabel: 'root',
  rootFilesLabel: 'Files in root',
  showTreeLabel: 'Show tree',
  collapseLabel: 'Collapse tree',
  filesText: '{count} files',
})

const emit = defineEmits<{
  'update:modelValue': [key: string]
  'update:collapsed': [collapsed: boolean]
  'update:closed': [keys: string[]]
  select: [node: TPathNode<T>]
}>()

const slots = defineSlots<{
  /** Header title (default: `label`) */
  title?: () => unknown
  /** Header buttons on the right */
  actions?: () => unknown
  /** Content above the tree */
  before?: () => unknown
  /** Content above the rail buttons */
  'rail-before'?: () => unknown
  /** Right part of a file row */
  meta?: (p: { node: TPathNode<T> }) => unknown
}>()

const nodes = computed<TPathNode<T>[]>(() => props.nodes ?? (buildPathTree(props.paths) as TPathNode<T>[]))
const ownClosed = ref<string[]>([])
const closed = computed(() => new Set(props.closed ?? ownClosed.value))

function setClosed(keys: string[]) {
  if (props.closed === undefined) ownClosed.value = keys
  emit('update:closed', keys)
}

const selPath = computed(() => (props.modelValue === null ? null : findPath(nodes.value, props.modelValue)))
const onPath = computed(() => new Set((selPath.value ?? []).slice(0, -1).map((n) => n.key)))
const selFile = computed(() => selPath.value?.[selPath.value.length - 1] ?? null)

interface Row { node: TPathNode<T>; level: number; guides: number[]; mid: [string, string] | null }

// Rows by key; `guides` — levels with a line next to the row (folders on the path to the selected file)
const rows = computed(() => {
  const out = new Map<string | number, Row>()
  const walk = (list: TPathNode<T>[], level: number, guides: number[]) => {
    for (const node of list) {
      out.set(node.key, { node, level, guides, mid: splitMiddle(node.label) })
      if (node.children && !closed.value.has(node.key)) walk(node.children, level + 1, onPath.value.has(node.key) ? [...guides, level] : guides)
    }
  }
  walk(nodes.value, 0, [])
  return out
})

// Selected a file in a closed folder — open its folders
watch(onPath, (keys) => {
  if ([...keys].some((k) => closed.value.has(k))) setClosed([...closed.value].filter((k) => !keys.has(k)))
}, { immediate: true })

function toggle(key: string) {
  const next = new Set(closed.value)
  if (!next.delete(key)) next.add(key)
  setClosed([...next])
}

const folders = computed(() => folderKeys(nodes.value))
const expanded = computed(() => folders.value.filter((key) => !closed.value.has(key)))

function setExpanded(keys: (string | number)[]) {
  const open = new Set(keys)
  setClosed([...new Set([...closed.value, ...folders.value])].filter((key) => !open.has(key)))
}

// TTree keeps the order, the keys and the ARIA of the rows; their look is here.
const treeNodes = computed(() => nodes.value as unknown as Record<string, unknown>[])
function rowAttrs(key: string | number) {
  const { node, level } = rows.value.get(key)!
  const dir = !!node.children
  return {
    type: 'button',
    class: ['t-file-tree__row', dir ? undefined : node.class, { 'is-dir': dir, 'is-path': onPath.value.has(node.key), 'is-selected': node.key === props.modelValue }],
    style: { paddingLeft: indent(level) },
    title: dir ? `${node.label} · ${props.filesText.replace('{count}', String(countFiles(node)))}` : node.title ?? node.key,
    'aria-expanded': dir ? !closed.value.has(node.key) : undefined,
    'aria-selected': dir ? undefined : node.key === props.modelValue,
  }
}

function onRowClick(key: string | number) {
  const { node } = rows.value.get(key)!
  if (node.children) toggle(node.key)
  else pick(node)
}

function pick(node: TPathNode<T>) {
  emit('update:modelValue', node.key)
  emit('select', node)
}

const indent = (level: number) => `calc(var(--t-space-2) + ${level} * var(--t-space-3))`

const railDirs = computed(() => nodes.value.filter((n) => n.children))
const rootFiles = computed(() => nodes.value.filter((n) => !n.children))
const railPath = computed(() => (selPath.value ?? []).slice(0, -1).map((n) => n.label).join(' / '))
</script>

<template>
  <nav
    class="t-file-tree"
    :class="{ 'is-collapsed': collapsed }"
    :aria-label="label"
  >
    <div class="t-file-tree__head">
      <ToggleButton
        v-if="!hideRailToggle"
        :model-value="collapsed"
        :on="{ icon: 'ticon:side-panel', label: showTreeLabel }"
        :off="{ icon: 'ticon:side-panel', label: collapseLabel }"
        icon-only
        size="mini"
        @update:model-value="emit('update:collapsed', $event)"
      />
      <template v-if="!collapsed">
        <span class="t-file-tree__title"><slot name="title">{{ label }}</slot></span>
        <slot name="actions" />
      </template>
    </div>

    <slot
      v-if="!collapsed"
      name="before"
    />
    <Tree
      v-if="!collapsed"
      class="t-file-tree__tree"
      :data="treeNodes"
      node-key="key"
      :expanded-keys="expanded"
      :row-attrs="rowAttrs"
      @update:expanded-keys="setExpanded"
      @node-click="(_, n) => onRowClick(n.key)"
    >
      <template #node="{ node: { key } }">
        <template
          v-for="r in [rows.get(key)!]"
          :key="r.node.key"
        >
          <i
            v-for="g in r.guides"
            :key="g"
            class="t-file-tree__guide"
            :style="{ left: `calc(${indent(g)} + var(--t-space-2) - 1px)` }"
          />
          <Icon
            v-if="r.node.children"
            class="t-file-tree__icon"
            icon="ticon:folder"
          />
          <span
            v-if="r.mid"
            class="t-file-tree__name is-mid"
          ><span>{{ r.mid[0] }}</span>{{ r.mid[1] }}</span>
          <span
            v-else
            class="t-file-tree__name"
          >{{ r.node.label }}</span>
          <span
            v-if="closed.has(r.node.key) && onPath.has(r.node.key) && selFile"
            class="t-file-tree__hint"
          >› {{ selFile.label }}</span>
          <span
            v-if="!r.node.children && slots.meta"
            class="t-file-tree__meta"
          ><slot
            name="meta"
            :node="r.node"
          /></span>
        </template>
      </template>
    </Tree>

    <div
      v-else
      class="t-file-tree__rail"
    >
      <slot name="rail-before" />
      <Dropdown
        v-for="d in [...(rootFiles.length ? [null] : []), ...railDirs]"
        :key="d?.key ?? ''"
        trigger="both"
        placement="bottom-start"
        card
      >
        <template #trigger="{ triggerProps }">
          <button
            type="button"
            class="t-file-tree__rail-btn"
            :class="{ 'is-path': d ? onPath.has(d.key) : selPath?.length === 1 }"
            :title="d?.label ?? rootFilesLabel"
            :aria-label="d?.label ?? rootFilesLabel"
            v-bind="triggerProps"
          >
            <Icon :icon="d ? 'ticon:folder' : 'ticon:file'" />
            <i>{{ d ? countFiles(d) : rootFiles.length }}</i>
          </button>
        </template>
        <div class="t-file-tree__fly">
          <template
            v-for="s in d ? flyoutSections(d) : [{ path: rootLabel, files: rootFiles }]"
            :key="s.path"
          >
            <div class="t-file-tree__fly-head">
              {{ s.path }}
            </div>
            <button
              v-for="n in s.files"
              :key="n.key"
              type="button"
              class="t-file-tree__row"
              :class="[n.class, { 'is-selected': n.key === modelValue }]"
              :title="n.title ?? n.key"
              @click="pick(n)"
            >
              <span class="t-file-tree__name">{{ n.label }}</span>
              <span
                v-if="slots.meta"
                class="t-file-tree__meta"
              ><slot
                name="meta"
                :node="n"
              /></span>
            </button>
          </template>
        </div>
      </Dropdown>
      <div
        v-if="selFile"
        class="t-file-tree__vpath"
        :title="selFile.key"
      >
        <b>{{ selFile.label }}</b> <span>{{ railPath }}</span>
      </div>
      <div
        v-else-if="modelValue !== null && railLabel"
        class="t-file-tree__vpath"
      >
        <b>{{ railLabel }}</b>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.t-file-tree {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.t-file-tree__head {
  display: flex;
  align-items: center;
  gap: var(--t-space-2);
  padding: var(--t-space-1);
}

.t-file-tree__title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.is-collapsed .t-file-tree__head {
  justify-content: center;
}

/* TTree sets its own text; the rows take the one around the tree, as before. */
.t-file-tree__tree.t-file-tree__tree {
  display: block;
  color: inherit;
  font: inherit;
}

:deep(.t-file-tree__row) {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--t-space-1);
  width: 100%;
  min-height: var(--t-control-h-mini);
  padding: 0 var(--t-space-2);
  border: 0;
  border-radius: var(--t-radius-small);
  background: none;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

:deep(.t-file-tree__row:hover) {
  background: var(--t-color-hover);
}

:deep(.t-file-tree__row.is-selected) {
  color: var(--t-color-accent);
  font-weight: var(--t-font-weight-semibold);
  background: var(--t-color-accent-plain-bg);
}

:deep(.t-file-tree__row.is-path) .t-file-tree__name {
  color: var(--t-color-accent);
  font-weight: var(--t-font-weight-medium);
}

.t-file-tree__icon {
  flex: none;
  color: var(--t-color-accent);
}

.t-file-tree__name {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.t-file-tree__name.is-mid {
  display: flex;
}

.t-file-tree__name.is-mid > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.t-file-tree__meta {
  display: inline-flex;
  align-items: center;
  gap: var(--t-space-1);
  flex: none;
  margin-left: auto;
  padding-left: var(--t-space-2);
}

.t-file-tree__hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: var(--t-font-size-mini);
  color: var(--t-color-accent);
}

.t-file-tree__guide {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--t-color-accent);
}

.t-file-tree__rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--t-space-1);
  flex: 1 1 auto;
  min-height: 0;
}

.t-file-tree__rail-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--t-control-h-default);
  height: var(--t-control-h-default);
  border: 0;
  border-radius: var(--t-radius-default);
  background: none;
  color: var(--t-color-accent);
  font-size: var(--t-font-size-xlarge);
  cursor: pointer;
}

.t-file-tree__rail-btn:hover {
  background: var(--t-color-hover);
}

.t-file-tree__rail-btn.is-path {
  box-shadow: inset 0 0 0 1px var(--t-color-accent);
  background: var(--t-color-accent-plain-bg);
}

.t-file-tree__rail-btn > i {
  position: absolute;
  right: 0;
  bottom: 0;
  padding: 0 var(--t-space-1);
  border-radius: var(--t-radius-pill);
  font-size: var(--t-font-size-mini);
  line-height: var(--t-line-height-tight);
  font-style: normal;
  background: var(--t-color-surface-2);
  color: var(--t-color-text-muted);
}

.t-file-tree__vpath {
  flex: 1 1 auto;
  min-height: 0;
  margin-top: var(--t-space-2);
  padding-top: var(--t-space-2);
  border-top: 1px solid var(--t-color-border);
  writing-mode: vertical-rl;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: var(--t-font-size-mini);
}

.t-file-tree__vpath b {
  color: var(--t-color-accent);
}

.t-file-tree__vpath span {
  font-family: var(--t-font-mono);
  color: var(--t-color-text-muted);
}

.t-file-tree__fly {
  width: 16rem;
  max-height: 20rem;
  overflow: auto;
  padding: var(--t-space-1);
  font-size: var(--t-font-size-small);
}

.t-file-tree__fly-head {
  padding: var(--t-space-1) var(--t-space-2);
  font-size: var(--t-font-size-mini);
  color: var(--t-color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.t-file-tree__fly-head:not(:first-child) {
  margin-top: var(--t-space-1);
  border-top: 1px solid var(--t-color-border);
}
</style>
