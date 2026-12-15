<script setup lang="ts">
import { TEmpty } from '@vitaliysimkin/t-components'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; width: 100%;">
    <TEmpty
      title="Could not load the meetings"
      description="The server does not answer"
      tone="danger"
      retry
    />
    <TEmpty
      title="Could not load"
      tone="danger"
      compact
      retry
    />
    <TEmpty
      description="No tasks"
      compact
    />
    <TEmpty
      description="No participants"
      inline
    />
    <TEmpty
      description="Could not load the list"
      tone="danger"
      inline
      retry
    />
  </div>
</template>
