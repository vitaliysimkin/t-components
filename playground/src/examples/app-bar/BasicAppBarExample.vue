<script setup lang="ts">
import { TAppBar, TAvatar, TBreadcrumbs } from '@vitaliysimkin/t-components'

const crumbs = [
  { title: 'Projects', to: '#' },
  { title: 'A very long project name that is clipped by the default zone' },
]
</script>

<template>
  <div style="resize: horizontal; overflow: hidden; width: 100%; min-width: 280px;">
    <TAppBar>
      <template #start>
        <strong>Brand</strong>
      </template>
      <TBreadcrumbs
        :items="crumbs"
        label="Breadcrumbs"
      />
      <template #end>
        <TAvatar name="Jane Doe" />
      </template>
    </TAppBar>
  </div>
</template>
