<script setup lang="ts">
// The bottom row of a list: the range on the left, ‹ Page N › on the right. TTable draws it as its footer.
import { computed } from 'vue'
import Button from './TButton.vue'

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
  previousLabel?: string
  nextLabel?: string
  pageLabel?: string
  ofText?: string
  ariaLabel?: string
}

const props = withDefaults(defineProps<TPagerProps>(), {
  total: undefined,
  count: undefined,
  previousLabel: 'Previous',
  nextLabel: 'Next',
  pageLabel: 'Page',
  ofText: 'of',
  ariaLabel: 'Pages',
})

const emit = defineEmits<{ 'update:offset': [value: number] }>()

defineSlots<{
  /** Left side; default: `from–to` (and `of total` when known). */
  range?: (scope: { from: number; to: number; total: number | undefined; page: number }) => unknown
}>()

const page = computed(() => Math.floor(props.offset / props.limit) + 1)
const from = computed(() => props.offset + 1)
const to = computed(() => props.offset + (props.count ?? Math.min(props.limit, (props.total ?? Infinity) - props.offset)))
const canPrevious = computed(() => !props.loading && props.offset > 0)
const canNext = computed(
  () => !props.loading && (props.total !== undefined ? props.offset + props.limit < props.total : props.hasMore)
)

function go(step: 1 | -1) {
  if (step > 0 ? canNext.value : canPrevious.value) emit('update:offset', Math.max(0, props.offset + step * props.limit))
}
</script>

<template>
  <div class="t-pager">
    <span class="t-pager__range t-table__range">
      <slot
        v-if="to >= from"
        name="range"
        :from="from"
        :to="to"
        :total="total"
        :page="page"
      >
        <b>{{ from }}–{{ to }}</b><template v-if="total !== undefined">{{ ` ${ofText} ${total}` }}</template>
      </slot>
    </span>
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
      <span class="t-pager__page t-table__page">{{ pageLabel }} {{ page }}</span>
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

.t-pager__page {
  min-width: var(--t-control-h-small);
  text-align: center;
  color: var(--t-color-text);
}
</style>
