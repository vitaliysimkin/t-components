<script setup lang="ts">
import { ref } from 'vue'
import { TDialogBody, TFormField, TInput, TModalBox, TSwitch, TButton } from '@vitaliysimkin/t-components'

const open = ref(false)
const name = ref('')
const failed = ref(false)
</script>

<template>
  <TButton @click="open = true">
    Нова компанія
  </TButton>
  <TSwitch
    v-model="failed"
    label="Помилка"
  />
  <TModalBox
    v-if="open"
    is-active
    label="Нова компанія"
    :config="{ id: 'company', blocking: true, minimizable: false }"
    @close="open = false"
  >
    <TDialogBody
      size="small"
      submit-text="Створити"
      cancel-text="Скасувати"
      :submit-disabled="!name.trim()"
      :error="failed ? 'Не вдалося зберегти' : undefined"
      @submit="open = false"
      @cancel="open = false"
    >
      <TFormField label="Назва">
        <TInput v-model="name" />
      </TFormField>
    </TDialogBody>
  </TModalBox>
</template>
