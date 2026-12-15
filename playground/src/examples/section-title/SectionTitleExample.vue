<script setup lang="ts">
import { TButton, TSectionTitle } from '@vitaliysimkin/t-components'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TSectionTitle>
      Block
      <template #actions>
        <TButton
          size="small"
          label="Action"
        />
      </template>
    </TSectionTitle>
    <TSectionTitle level="part">
      Part
    </TSectionTitle>
    <TSectionTitle level="label">
      Label
    </TSectionTitle>
  </div>
</template>
