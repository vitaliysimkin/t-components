<script setup lang="ts">
import { TStat } from '@vitaliysimkin/t-components'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 24px;">
    <TStat
      label="Meetings"
      value="128"
    />
    <TStat
      label="Cost"
      value="$0.123"
    />
    <TStat
      label="Requests"
      :value="42"
      size="small"
    >
      <template #trend>
        <svg
          viewBox="0 0 40 16"
          width="40"
          height="16"
          aria-hidden="true"
        >
          <polyline
            points="0,14 10,8 20,10 30,4 40,2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          />
        </svg>
      </template>
    </TStat>
  </div>
</template>
