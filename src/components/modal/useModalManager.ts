import { ref, computed, type Component } from 'vue'
import type { ModalBoxConfig, ModalInputConfig } from './types'
import TInputModalBox from './TInputModalBox.vue'

export interface ModalBoxInstance {
  id: string
  config: ModalBoxConfig
  label?: string
  icon?: string
  contentComponent?: Component
  componentProps?: Record<string, unknown>
  /** Content after the title in the window header */
  titleExtra?: Component
  /** Buttons before the window buttons in the header */
  headerActions?: Component
}

// Глобальний стан модальних вікон
const modalBoxes = ref<ModalBoxInstance[]>([])
// Активна модалка (для z-index управління)
const activeModalId = ref<string | null>(null)
// Мінімізовані модалки
const minimizedModals = ref<Set<string>>(new Set())

// Генерація унікального ID
const generateId = (): string => {
  return `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export function useModalManager() {
  // Computed values
  const modals = computed(() => modalBoxes.value)
  const modalCount = computed(() => modalBoxes.value.length)

  // Створення конфігурації модалки: позиція й розмір — з DEFAULT_MODAL_BOX_CONFIG, якщо не задані.
  const createModalConfig = (customConfig?: Partial<ModalBoxConfig>): ModalBoxConfig => {
    return {
      id: generateId(),
      ...customConfig
    }
  }

  const openInputModal = (config?: Partial<ModalBoxConfig> & {
    label?: string;
    icon?: string;
    inputs: Array<ModalInputConfig> | ModalInputConfig;
    onSubmit?: (values: Record<string, unknown>) => void;
    submitLabel?: string;
    cancelLabel?: string;
  }): string => {
    const { label, icon, inputs, onSubmit, submitLabel, cancelLabel, ...modalConfig } = config || { inputs: [] }
    
    const finalConfig = createModalConfig({
      blocking: true,
      blockingDismissible: true,
      resizable: false,
      minimizable: false,
      ...modalConfig
    })
    
    const modalId = finalConfig.id!
    
    const newModal: ModalBoxInstance = {
      id: modalId,
      config: finalConfig,
      label: label || 'Input',
      icon,
      contentComponent: TInputModalBox,
      componentProps: {
        inputs,
        submitLabel,
        cancelLabel,
        onSubmit: (values: Record<string, unknown>) => {
          onSubmit?.(values)
          closeModal(modalId)
        },
        onCancel: () => {
          closeModal(modalId)
        }
      }
    }

    modalBoxes.value.push(newModal)
    setActiveModal(modalId)
    return modalId
  }

  // Основні методи
  const openModal = (config?: Partial<ModalBoxConfig> & {
    label?: string;
    icon?: string;
    contentComponent?: Component;
    componentProps?: Record<string, unknown>;
    titleExtra?: Component;
    headerActions?: Component;
  }): string => {
    const { label, icon, contentComponent, componentProps, titleExtra, headerActions, ...modalConfig } = config || {}
    const finalConfig = createModalConfig(modalConfig)
    const newModal: ModalBoxInstance = {
      id: finalConfig.id!,
      config: finalConfig,
      label,
      icon,
      contentComponent,
      componentProps,
      titleExtra,
      headerActions
    }

    modalBoxes.value.push(newModal)
    // Робимо нову модалку активною
    setActiveModal(newModal.id)
    return newModal.id
  }

  const closeModal = (id: string): boolean => {
    const index = modalBoxes.value.findIndex(modal => modal.id === id)
    if (index !== -1) {
      modalBoxes.value.splice(index, 1)
      minimizedModals.value.delete(id)
      // Closing the active modal gives the activity back to the topmost one left (not minimized), so a modal opened
      // over another one returns to it: it stays on top and keeps its backdrop if it is blocking.
      if (activeModalId.value === id) {
        const back = [...modalBoxes.value].reverse().find(m => !minimizedModals.value.has(m.id))
        activeModalId.value = back?.id ?? null
      }
      return true
    }
    return false
  }

  const closeAllModals = (): number => {
    const count = modalBoxes.value.length
    modalBoxes.value = []
    activeModalId.value = null
    minimizedModals.value.clear()
    return count
  }

  // Z-index управління
  const setActiveModal = (id: string): void => {
    activeModalId.value = id
  }

  const isModalActive = (id: string): boolean => {
    return activeModalId.value === id
  }

  // Мінімізація модалок
  const toggleMinimize = (id: string): void => {
    if (minimizedModals.value.has(id)) {
      // Максимізуємо: видаляємо з мінімізованих і робимо активною
      minimizedModals.value.delete(id)
      setActiveModal(id)
    } else {
      // Мінімізуємо: додаємо до мінімізованих
      minimizedModals.value.add(id)
      // Якщо мінімізуємо активну модалку, очищаємо активність
      if (activeModalId.value === id) {
        activeModalId.value = null
      }
    }
  }

  const isModalMinimized = (id: string): boolean => {
    return minimizedModals.value.has(id)
  }

  return {
    // Стан
    modals,
    modalCount,
    activeModalId: computed(() => activeModalId.value),
    
    // Методи
    openModal,
    openInputModal,
    closeModal,
    closeAllModals,
    setActiveModal,
    isModalActive,
    toggleMinimize,
    isModalMinimized
  }
}

// Глобальний екземпляр
// PURE: a bundle that does not use it leaves it out, with the dialogs it imports.
export const modalManager = /* @__PURE__ */ useModalManager()
