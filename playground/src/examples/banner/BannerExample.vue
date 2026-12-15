<script setup lang="ts">
import { ref } from 'vue'
import { TBanner, TButton } from '@vitaliysimkin/t-components'

const open = ref(true)
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TBanner>The person was merged with another one.</TBanner>
    <TBanner tone="success">
      Saved.
    </TBanner>
    <TBanner tone="warning">
      The queue grows.
      <template #action>
        <TButton
          size="small"
          label="Open"
        />
      </template>
    </TBanner>
    <TBanner
      v-if="open"
      tone="danger"
      dismissible
      @dismiss="open = false"
    >
      Could not save.
    </TBanner>
  </div>
</template>
