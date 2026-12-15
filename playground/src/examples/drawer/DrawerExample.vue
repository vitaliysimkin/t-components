<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TDrawer, TFormField, TInput } from '@vitaliysimkin/t-components'

const open = ref(false)
const task = ref('')
</script>

<template>
  <TButton @click="open = true">
    Запуск агента
  </TButton>
  <TDrawer
    v-if="open"
    title="Запуск агента"
    subtitle="meeting-summary"
    :width="560"
    close-label="Закрити"
    @close="open = false"
  >
    <TFormField label="Завдання">
      <TInput v-model="task" />
    </TFormField>
    <template #footer>
      <TButton @click="open = false">
        Скасувати
      </TButton>
      <TButton
        variant="accent"
        @click="open = false"
      >
        Запустити
      </TButton>
    </template>
  </TDrawer>
</template>
