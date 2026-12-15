<template>
  <div class="example-row">
    <TToggleButton
      v-model="live"
      :on="{ icon: 'system-uicons:signal-full', label: 'Live', hint: 'Pause' }"
      :off="{ icon: 'system-uicons:pause-circle', label: 'Paused', hint: 'Show live' }"
      look="surface"
      size="small"
      accent
    >
      <span v-if="!live">· 3</span>
    </TToggleButton>
    <TToggleButton
      v-model="shown"
      :on="{ icon: 'system-uicons:eye', label: 'Shown', hint: 'Hide' }"
      :off="{ icon: 'system-uicons:eye-no', label: 'Hidden', hint: 'Show' }"
    />
    <TToggleButton
      v-model="filter"
      :on="{ icon: 'system-uicons:filter', label: 'Filter', hint: 'Hide the filters' }"
      :off="{ icon: 'system-uicons:filter', label: 'Filter', hint: 'Show the filters' }"
      look="surface"
      accent
    />
    <TToggleButton
      v-model="full"
      :on="{ icon: 'system-uicons:scale-contract', label: 'Full screen', hint: 'Restore the size' }"
      :off="{ icon: 'system-uicons:scale-extend', label: 'Normal size', hint: 'Full screen' }"
      icon-only
      accent
    />
    <TToggleButton
      v-model="full"
      :on="{ label: 'On' }"
      :off="{ label: 'Off' }"
      look="surface"
      disabled
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { TToggleButton } from '@vitaliysimkin/t-components'

const live = ref(true)
const shown = ref(false)
const filter = ref(true)
const full = ref(false)
</script>

<style scoped>
.example-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--t-space-3);
}
</style>
