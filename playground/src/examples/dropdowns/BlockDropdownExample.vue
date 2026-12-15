<script setup lang="ts">
import { TButton, TDropdown, TMenu } from '@vitaliysimkin/t-components'

const items = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }]
</script>

<template>
  <div style="width: 100%">
    <TDropdown
      block
      card
      trigger="both"
      match-trigger-width
    >
      <template #trigger="{ triggerProps }">
        <TButton
          v-bind="triggerProps"
          label="Whole width"
        />
      </template>
      <TMenu :items="items" />
    </TDropdown>
  </div>
</template>
