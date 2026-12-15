<script setup lang="ts">
import { computed } from 'vue'

/** KPI tiles over wide blocks (a dashboard), a grid of cards, list cards, table rows or form fields. */
export type TSkeletonShape = 'blocks' | 'grid' | 'list' | 'table' | 'form'

export interface TSkeletonProps {
  shape?: TSkeletonShape
  /** Number of blocks, cards, rows or fields. */
  count?: number
  /** Accessible name, for example "Loading…". */
  label?: string
}

const props = withDefaults(defineProps<TSkeletonProps>(), {
  shape: 'blocks',
})

const COUNT: Record<TSkeletonShape, number> = { blocks: 3, grid: 6, list: 6, table: 8, form: 4 }
const n = computed(() => props.count || COUNT[props.shape])

// Widths of the text bars, so the rows do not look stamped.
const WIDTHS = ['62%', '48%', '71%', '55%', '66%', '44%', '58%', '69%']
const width = (i: number) => ({ width: WIDTHS[(i - 1) % WIDTHS.length] })
</script>

<template>
  <div
    class="t-skeleton"
    :class="`t-skeleton--${shape}`"
    role="status"
    aria-busy="true"
    :aria-label="label || undefined"
  >
    <template v-if="shape === 'blocks'">
      <div class="t-skeleton__strip">
        <div
          v-for="i in 5"
          :key="i"
          class="t-skeleton__island t-skeleton__stat"
        >
          <i class="t-skeleton__bar t-skeleton__num" />
          <i
            class="t-skeleton__bar"
            style="width: 50%"
          />
        </div>
      </div>
      <div
        v-for="i in n"
        :key="i"
        class="t-skeleton__island"
      >
        <i class="t-skeleton__bar t-skeleton__head" />
        <i class="t-skeleton__bar t-skeleton__area" />
      </div>
    </template>
    <template v-else-if="shape === 'grid'">
      <div
        v-for="i in n"
        :key="i"
        class="t-skeleton__island t-skeleton__tile"
      >
        <i
          class="t-skeleton__bar t-skeleton__head"
          style="width: 45%"
        />
        <i
          class="t-skeleton__bar"
          style="width: 80%"
        />
        <i
          class="t-skeleton__bar"
          :style="width(i)"
        />
        <i
          class="t-skeleton__bar"
          style="width: 40%"
        />
      </div>
    </template>
    <template v-else-if="shape === 'list'">
      <div
        v-for="i in n"
        :key="i"
        class="t-skeleton__island t-skeleton__card"
      >
        <i
          class="t-skeleton__bar"
          :style="width(i)"
        />
        <i
          class="t-skeleton__bar t-skeleton__meta"
          style="width: 35%"
        />
      </div>
    </template>
    <template v-else-if="shape === 'table'">
      <div
        v-for="i in n"
        :key="i"
        class="t-skeleton__row"
      >
        <i
          class="t-skeleton__bar"
          :style="width(i)"
        />
        <i
          class="t-skeleton__bar"
          style="width: 18%"
        />
        <i
          class="t-skeleton__bar"
          style="width: 12%"
        />
      </div>
    </template>
    <template v-else>
      <div
        v-for="i in n"
        :key="i"
        class="t-skeleton__field"
      >
        <i
          class="t-skeleton__bar"
          style="width: 20%"
        />
        <i class="t-skeleton__bar t-skeleton__input" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.t-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-3);
}

/* Zero duration at reduced/off: no pulse. */
.t-skeleton__bar {
  display: block;
  width: 60%;
  height: 12px;
  border-radius: var(--t-radius-small);
  background: color-mix(in srgb, var(--t-color-text) 9%, transparent);
  animation: t-skeleton-pulse calc(1.2s * var(--t-motion-scale) * var(--t-motion-move)) ease-in-out infinite;
}

@keyframes t-skeleton-pulse {
  50% { opacity: 0.45; }
}

.t-skeleton__island {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
  padding: var(--t-space-3);
  border-radius: var(--t-radius-large);
  background: var(--t-sheet-bg, var(--t-color-app-bg));
  -webkit-backdrop-filter: var(--t-panel-filter, var(--t-glass-filter));
  backdrop-filter: var(--t-panel-filter, var(--t-glass-filter));
}

.t-skeleton__strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--t-space-3);
}

.t-skeleton__num { width: 40%; height: 26px; }
.t-skeleton__head { width: 30%; height: 16px; }
.t-skeleton__area { width: 100%; height: 220px; border-radius: var(--t-radius-medium); }
.t-skeleton__meta { height: 10px; }

.t-skeleton--grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
}

.t-skeleton__tile {
  gap: var(--t-space-3);
  min-height: 160px;
}

.t-skeleton--list { gap: var(--t-space-2); }
.t-skeleton__card { padding: 12px 14px; }

.t-skeleton--table { gap: 0; }

.t-skeleton__row {
  display: flex;
  align-items: center;
  gap: var(--t-space-5);
  padding: var(--t-space-3) var(--t-space-2);
  border-bottom: 1px solid var(--t-color-border);
}

.t-skeleton__row > .t-skeleton__bar { flex: none; }
.t-skeleton__row > .t-skeleton__bar:first-child { flex-shrink: 1; }
.t-skeleton__row > .t-skeleton__bar:nth-child(2) { margin-left: auto; }

.t-skeleton__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.t-skeleton__input {
  width: 100%;
  height: 34px;
  border-radius: var(--t-radius-default);
}
</style>
