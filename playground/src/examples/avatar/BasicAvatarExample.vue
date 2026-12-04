<script setup lang="ts">
import { TAvatar } from '@vitaliysimkin/t-components'
</script>

<template>
  <div class="examples">
    <TAvatar
      name="Ann Lee"
      size="small"
    />
    <TAvatar name="admin" />
    <TAvatar
      name="John Smith"
      size="large"
      alt="John Smith"
    />
    <TAvatar
      src="https://invalid.example/missing.png"
      name="Broken Image"
    />
    <TAvatar />
  </div>
</template>

<style scoped>
.examples {
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1rem;
}
</style>
