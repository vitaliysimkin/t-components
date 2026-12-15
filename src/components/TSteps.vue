<script setup lang="ts">
export type TStepState = 'pending' | 'active' | 'done' | 'failed' | 'skipped'

export interface TStep {
  key: string
  label: string
  state: TStepState
  note?: string
  time?: string
}

export interface TStepsProps {
  steps: TStep[]
  variant?: 'pills' | 'list' | 'dots'
  /** Words of the states for screen readers. */
  stateLabels?: Partial<Record<TStepState, string>>
}

withDefaults(defineProps<TStepsProps>(), {
  variant: 'pills',
})

const MARK: Record<TStepState, string> = { pending: '', active: '', done: '✓', failed: '✕', skipped: '–' }
const STATE: Record<TStepState, string> = {
  pending: 'Pending',
  active: 'In progress',
  done: 'Done',
  failed: 'Failed',
  skipped: 'Skipped',
}
const hint = (s: TStep) => [s.label, s.note, s.time].filter(Boolean).join(' · ')
</script>

<template>
  <ol
    class="t-steps"
    :class="`t-steps--${variant}`"
  >
    <li
      v-for="step in steps"
      :key="step.key"
      class="t-steps__step"
      :class="`t-steps__step--${step.state}`"
      :aria-current="step.state === 'active' ? 'step' : undefined"
      :title="variant === 'list' ? undefined : hint(step)"
    >
      <span
        class="t-steps__mark"
        aria-hidden="true"
      >{{ variant === 'dots' ? '' : MARK[step.state] }}</span>
      <span :class="variant === 'dots' ? 't-steps__hidden' : 't-steps__label'">{{ step.label }}</span>
      <span class="t-steps__hidden">, {{ stateLabels?.[step.state] ?? STATE[step.state] }}</span>
      <template v-if="variant === 'list'">
        <small
          v-if="step.note"
          class="t-steps__note"
        >{{ step.note }}</small>
        <small
          v-if="step.time"
          class="t-steps__time"
        >{{ step.time }}</small>
      </template>
    </li>
  </ol>
</template>

<style scoped>
.t-steps {
  display: flex;
  flex-wrap: wrap;
  gap: var(--t-space-2);
  margin: 0;
  padding: 0;
  font-size: var(--t-font-size-small);
  list-style: none;
}

.t-steps__step {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--t-space-1);
  color: var(--t-color-text-muted);
}

.t-steps__mark {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 14px;
  height: 14px;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 9px;
  line-height: 1;
}

.t-steps__step--active {
  color: var(--t-color-text);
  font-weight: var(--t-font-weight-medium);
}

.t-steps__step--failed { color: var(--t-color-danger); }
.t-steps__step--done .t-steps__mark { color: var(--t-color-success); }
.t-steps__step--active .t-steps__mark { border: 4px solid var(--t-color-accent); }
.t-steps__step--skipped .t-steps__label { text-decoration: line-through; }

.t-steps__note,
.t-steps__time {
  font-size: var(--t-font-size-mini);
  font-weight: var(--t-font-weight-regular);
  color: var(--t-color-text-muted);
}

.t-steps__time {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}

.t-steps__hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.t-steps--pills .t-steps__step {
  padding: 2px var(--t-space-2) 2px var(--t-space-1);
  border-radius: var(--t-radius-pill);
  background: var(--t-color-hover);
}

.t-steps--pills .t-steps__step--active { background: var(--t-color-accent-plain-bg); }

.t-steps--list {
  flex-direction: column;
  gap: var(--t-space-1);
}

/* Dots: filled = passed, large = current, square = failed, ring = not run. */
.t-steps--dots {
  align-items: center;
  gap: var(--t-space-1);
}

.t-steps--dots .t-steps__mark { width: 8px; height: 8px; }
.t-steps--dots .t-steps__step--done .t-steps__mark { border-color: transparent; background: var(--t-color-success) border-box; }
.t-steps--dots .t-steps__step--active .t-steps__mark { width: 10px; height: 10px; border: 0; background: var(--t-color-accent); }
.t-steps--dots .t-steps__step--failed .t-steps__mark { border: 0; border-radius: 2px; background: var(--t-color-danger); }
.t-steps--dots .t-steps__step--skipped .t-steps__mark { border-style: dashed; }
</style>
