<script setup lang="ts">
// The bottom row of a list: the range on the left (with `limits` a button that opens the choice of the rows per page), the pages on
// the right: ‹ 1 2 3 … 49 › with a known `total`, else ‹ Page N ›. TTable draws it as its footer.
import { computed, type FunctionalComponent } from 'vue'
import Button from './TButton.vue'
import TDropdown from './TDropdown.vue'
import TMenu from './TMenu.vue'

export interface TPagerProps {
  /** Index of the first row of the page (`v-model:offset`). */
  offset: number
  /** Rows per page. */
  limit: number
  /** Total row count, when known; it disables Next on the last page. */
  total?: number
  /** Without `total`: whether a next page exists. */
  hasMore?: boolean
  /** Rows on this page, when there may be fewer than `limit` and `total` is unknown. */
  count?: number
  loading?: boolean
  /** The choices of the rows per page (`v-model:limit`). */
  limits?: number[]
  previousLabel?: string
  nextLabel?: string
  pageLabel?: string
  ofText?: string
  ariaLabel?: string
}

const props = withDefaults(defineProps<TPagerProps>(), {
  total: undefined,
  count: undefined,
  limits: undefined,
  previousLabel: 'Previous',
  nextLabel: 'Next',
  pageLabel: 'Page',
  ofText: 'of',
  ariaLabel: 'Pages',
})

const emit = defineEmits<{ 'update:offset': [value: number]; 'update:limit': [value: number] }>()

defineSlots<{
  /** Left side; default: `from–to` (and `of total` when known). */
  range?: (scope: { from: number; to: number; total: number | undefined; page: number }) => unknown
}>()

/** Without `limits` the range is plain text: only the trigger is drawn. */
const Passthrough: FunctionalComponent = (_, { slots }) => slots.trigger?.({ triggerProps: {} })
Passthrough.inheritAttrs = false

const page = computed(() => Math.floor(props.offset / props.limit) + 1)
const from = computed(() => props.offset + 1)
const to = computed(() => props.offset + (props.count ?? Math.min(props.limit, (props.total ?? Infinity) - props.offset)))
const canPrevious = computed(() => !props.loading && props.offset > 0)
const canNext = computed(
  () => !props.loading && (props.total !== undefined ? props.offset + props.limit < props.total : props.hasMore)
)

const pages = computed(() => (props.total === undefined ? undefined : Math.max(1, Math.ceil(props.total / props.limit))))
/** The first, the last and the pages around the current one; `null` = a gap. */
const numbers = computed(() => {
  const last = pages.value ?? 1
  const start = Math.max(2, Math.min(page.value - 1, last - 4))
  const end = Math.min(last - 1, Math.max(page.value + 1, 5))
  const out: (number | null)[] = [1]
  if (start > 2) out.push(start === 3 ? 2 : null)
  for (let n = start; n <= end; n++) out.push(n)
  if (end < last - 1) out.push(end === last - 2 ? last - 1 : null)
  if (last > 1) out.push(last)
  return out
})
const limitItems = computed(() => (props.limits ?? []).map((n) => ({ id: String(n), label: String(n), selected: n === props.limit })))

function go(step: 1 | -1) {
  if (step > 0 ? canNext.value : canPrevious.value) emit('update:offset', Math.max(0, props.offset + step * props.limit))
}
</script>

<template>
  <div class="t-pager">
    <component
      :is="limits?.length ? TDropdown : Passthrough"
      card
    >
      <template #trigger="{ triggerProps }">
        <component
          :is="limits?.length ? 'button' : 'span'"
          v-bind="triggerProps"
          :type="limits?.length ? 'button' : undefined"
          class="t-pager__range t-table__range"
        >
          <slot
            v-if="to >= from"
            name="range"
            :from="from"
            :to="to"
            :total="total"
            :page="page"
          >
            <b>{{ from }}–{{ to }}</b>{{ total === undefined ? '' : ` ${ofText} ${total}` }}
          </slot>
        </component>
      </template>
      <TMenu
        :items="limitItems"
        selectable
        @select="emit('update:limit', Number($event.id))"
      />
    </component>
    <nav
      class="t-pager__nav t-table__pager"
      :aria-label="ariaLabel"
    >
      <Button
        type="button"
        mode="ghost"
        size="small"
        icon="ticon:chevron-left"
        class="t-table__pager-btn"
        data-action="previous"
        :disabled="!canPrevious"
        :aria-label="previousLabel"
        :title="previousLabel"
        @click="go(-1)"
      />
      <span
        v-if="pages === undefined"
        class="t-pager__page t-table__page"
      >{{ pageLabel }} {{ page }}</span>
      <template
        v-for="(n, i) in numbers"
        v-else
        :key="n ?? `gap-${i}`"
      >
        <button
          v-if="n"
          type="button"
          class="t-pager__number"
          :class="{ 'is-active': n === page }"
          :aria-current="n === page ? 'page' : undefined"
          :aria-label="`${pageLabel} ${n}`"
          :disabled="loading"
          @click="n !== page && emit('update:offset', (n - 1) * limit)"
        >
          {{ n }}
        </button>
        <span v-else>…</span>
      </template>
      <Button
        type="button"
        mode="ghost"
        size="small"
        icon="ticon:chevron-right"
        class="t-table__pager-btn"
        data-action="next"
        :disabled="!canNext"
        :aria-label="nextLabel"
        :title="nextLabel"
        @click="go(1)"
      />
    </nav>
  </div>
</template>

<style scoped>
/* The sizes follow the --t-table-pager-* tokens of the tables. */
.t-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--t-space-3);
  min-height: var(--t-table-pager-h, var(--t-control-h-default));
  color: var(--t-color-text-muted);
  font-family: var(--t-font-ui);
  font-size: var(--t-table-pager-font, var(--t-font-size-small));
  font-variant-numeric: tabular-nums;
  box-sizing: border-box;
}

.t-pager__range b {
  color: var(--t-color-text);
  font-weight: var(--t-font-weight-medium);
}

.t-pager__nav {
  display: flex;
  align-items: center;
  gap: var(--t-space-1);
}

button.t-pager__range,
.t-pager__number {
  height: var(--t-control-h-small);
  border: 0;
  border-radius: var(--t-radius-small);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

button.t-pager__range {
  margin-left: calc(-1 * var(--t-space-2));
  padding: 0 var(--t-space-2);
}

.t-pager__number {
  min-width: var(--t-control-h-small);
  padding: 0 var(--t-space-1);
}

button.t-pager__range:hover,
.t-pager__number:hover {
  background: var(--t-color-hover);
  color: var(--t-color-text);
}

button.t-pager__range:focus-visible,
.t-pager__number:focus-visible {
  outline: 2px solid var(--t-color-focus-ring);
}

.t-pager__number.is-active {
  background: var(--t-color-accent-plain-bg);
  color: var(--t-color-accent);
  font-weight: var(--t-font-weight-medium);
}

.t-pager__page {
  min-width: var(--t-control-h-small);
  text-align: center;
  color: var(--t-color-text);
}
</style>
