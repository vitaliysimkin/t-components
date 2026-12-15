<script setup lang="ts">
import { ref } from 'vue'
import { TCheckbox, TSelect, TTag } from '@vitaliysimkin/t-components'

const RIGHTS = ['Read meetings', 'Record meetings', 'Read people']
const rights = ref(['Read meetings', 'Read people'])
const set = (right: string, on: boolean) => {
  rights.value = on ? [...rights.value, right] : rights.value.filter(x => x !== right)
}
</script>

<template>
  <div class="box">
    <TSelect placeholder="No rights">
      <template
        v-if="rights.length"
        #value
      >
        <TTag
          v-for="right in rights"
          :key="right"
          size="small"
        >
          {{ right }}
        </TTag>
      </template>
      <template #panel>
        <div class="panel">
          <TCheckbox
            v-for="right in RIGHTS"
            :key="right"
            :label="right"
            :model-value="rights.includes(right)"
            @update:model-value="set(right, !!$event)"
          />
        </div>
      </template>
    </TSelect>
  </div>
</template>

<style scoped>
.box {
  max-width: 320px;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
  padding: var(--t-space-3);
}
</style>
