<script setup lang="ts">
import { TSplitPane } from '@vitaliysimkin/t-components'
</script>

<template>
  <TSplitPane
    class="frame"
    variant="gutter"
    :default-size="160"
    :min="80"
    :min-end="160"
  >
    <template #start>
      <div class="pane">
        Список
      </div>
    </template>
    <template #end>
      <TSplitPane
        class="fill"
        variant="gutter"
        orientation="horizontal"
        :default-size="140"
        :min="60"
        :min-end="60"
      >
        <template #start>
          <TSplitPane
            class="fill"
            variant="gutter"
            :default-size="140"
            :min="60"
            :min-end="60"
          >
            <template #start>
              <div class="pane">
                Перегляд
              </div>
            </template>
            <template #end>
              <div class="pane">
                Питання
              </div>
            </template>
          </TSplitPane>
        </template>
        <template #end>
          <div class="pane">
            Термінал
          </div>
        </template>
      </TSplitPane>
    </template>
  </TSplitPane>
</template>

<style scoped>
.frame {
  width: 100%;
  height: 280px;
}

.fill {
  height: 100%;
}

.pane {
  padding: var(--t-space-3);
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-small);
}
</style>
