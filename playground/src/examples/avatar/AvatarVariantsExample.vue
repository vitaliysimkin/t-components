<script setup lang="ts">
import { TAvatar, TAvatarGroup } from '@vitaliysimkin/t-components'

const people = [
  { name: 'Ann Lee', color: '#8a5fbf' },
  { name: 'Bob Ray', color: '#2f8f6b' },
  { name: 'Cat Moe', color: '#c0693a' },
  { name: 'Dan Poe', color: '#3a7bc0' },
]
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
    <TAvatar
      v-for="size in [16, 'mini', 24, 'default', 'large', 52, 'xlarge'] as const"
      :key="size"
      name="Ann Lee"
      :size="size"
      color="#8a5fbf"
    />
    <TAvatar
      name="Unknown"
      tone="unknown"
    />
    <TAvatar
      name="Sales"
      icon="ticon:folder"
    />
    <TAvatarGroup :items="people" />
    <TAvatarGroup
      :items="people"
      :max="2"
      size="large"
    />
  </div>
</template>
