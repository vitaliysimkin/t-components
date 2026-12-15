<script setup lang="ts">
import { TButton, useDialog } from '@vitaliysimkin/t-components'

const { confirm } = useDialog()

const remove = () =>
  confirm({
    title: 'Видалити команду?',
    message: 'Видалити команду',
    subject: 'sales',
    details: 'Учасники втратять доступ до записів команди.',
    requireText: { value: 'sales' },
    requireLabel: 'Введіть {value}, щоб підтвердити',
    requireHint: 'Цю дію не можна скасувати.',
    confirmText: 'Видалити',
    cancelText: 'Скасувати',
  })
</script>

<template>
  <TButton
    variant="danger"
    @click="remove"
  >
    Видалити команду
  </TButton>
</template>
