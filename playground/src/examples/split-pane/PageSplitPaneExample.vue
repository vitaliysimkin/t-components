<script setup lang="ts">
import { ref } from 'vue'
import { TSplitPane } from '@vitaliysimkin/t-components'

const variants = ['flat', 'hidden'] as const
const share = ref({ flat: 0.6, hidden: 0.4 })
</script>

<template>
  <div class="demo">
    <template
      v-for="variant in variants"
      :key="variant"
    >
      <code>variant="{{ variant }}" · {{ Math.round(share[variant] * 100) }}%</code>
      <TSplitPane
        v-model="share[variant]"
        unit="ratio"
        scroll="page"
        :variant="variant"
        :min="280"
        :min-end="280"
        :default-size="0.6"
      >
        <template #start>
          <div class="pane pane--long">
            Частка ширини; сторінка прокручується цілком, ручка лишається у вікні.
          </div>
        </template>
        <template #end>
          <div class="pane">
            Друга панель
          </div>
        </template>
      </TSplitPane>
    </template>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
  width: 100%;
}

.pane {
  padding: var(--t-space-3);
  border-radius: var(--t-radius-default);
  background: var(--t-color-surface-2);
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-small);
}

.pane--long {
  height: 1200px;
  box-sizing: border-box;
}
</style>
