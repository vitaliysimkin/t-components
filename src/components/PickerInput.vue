<script setup lang="ts">
/**
 * Internal: the text field with a dropdown panel shared by TDateInput, TTimeInput and TDateTimeInput.
 * The owner turns the text into a value on `commit` and puts the picker into the slot.
 */
import { ref, watch } from 'vue'
import TInput from './TInput.vue'
import TDropdown from './TDropdown.vue'

const props = defineProps<{
  icon: string
  editable: boolean
  placeholder: string
  /** Commit the text when the panel closes, not on a blur while it is open. */
  commitOnClose?: boolean
}>()
const emit = defineEmits<{ opening: []; commit: [] }>()
const text = defineModel<string>('text', { required: true })
/** The user is typing: the owner must not replace the text. */
const editing = defineModel<boolean>('editing', { required: true })

const dropdownRef = ref<InstanceType<typeof TDropdown> | null>(null)
const isOpen = ref(false)

function open() {
  emit('opening')
  dropdownRef.value?.open()
}

function close() {
  dropdownRef.value?.close()
}

function onTriggerClick() {
  if (props.editable) return
  if (isOpen.value) close()
  else open()
}

function onFocus() {
  if (!props.editable) return
  editing.value = true
  open()
}

function onBlur() {
  if (!props.editable) return
  editing.value = false
  if (!props.commitOnClose || !isOpen.value) emit('commit')
}

watch(isOpen, (value) => {
  if (!value && props.commitOnClose) emit('commit')
})

defineExpose({ close })
</script>

<template>
  <TDropdown
    ref="dropdownRef"
    v-model:is-open="isOpen"
    :close-on-panel-click="false"
    style="display: block; width: 100%;"
  >
    <template #trigger>
      <div
        class="t-picker-input__trigger"
        @click="onTriggerClick"
      >
        <TInput
          v-model="text"
          :placeholder="placeholder"
          :suffix-icon="icon"
          :readonly="!editable"
          @focus="onFocus"
          @blur="onBlur"
          @keyup.enter="emit('commit')"
        />
      </div>
    </template>

    <div class="t-picker-input__panel">
      <slot />
    </div>
  </TDropdown>
</template>

<style scoped>
.t-picker-input__trigger {
  width: 100%;
}

.t-picker-input__panel {
  background: var(--t-color-bg);
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-default);
  box-shadow: var(--t-shadow-2);
}
</style>
