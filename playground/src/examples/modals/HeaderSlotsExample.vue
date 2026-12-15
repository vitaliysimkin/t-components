<script setup lang="ts">
import { ref } from 'vue'
import { TButton, TInfoTip, TModalBox } from '@vitaliysimkin/t-components'

const open = ref(false)
const step = ref(1)
</script>

<template>
  <TButton @click="open = true">
    Перевірка тікетів
  </TButton>
  <TModalBox
    v-if="open"
    is-active
    :label="`${step} / 3`"
    :config="{ id: 'check', blocking: false, minimizable: false }"
    close-label="Закрити"
    @close="open = false"
  >
    <template #title-extra>
      <TInfoTip text="Вікно не блокує сторінку" />
    </template>
    <template #header-actions>
      <TButton
        size="mini"
        mode="text"
        icon="system-uicons:arrow-left"
        aria-label="Назад"
        :disabled="step === 1"
        @click="step--"
      />
      <TButton
        size="mini"
        mode="text"
        icon="system-uicons:arrow-right"
        aria-label="Далі"
        :disabled="step === 3"
        @click="step++"
      />
    </template>
    <p style="margin: 0; padding: var(--t-space-4)">
      Тікет {{ step }}
    </p>
  </TModalBox>
</template>
