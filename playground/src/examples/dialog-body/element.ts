import type { Element } from '../index'
import DialogBodyExample from './DialogBodyExample.vue'
import code from './DialogBodyExample.vue?raw'

export default {
  label: 'TDialogBody',
  slug: 'dialog-body',
  icon: 'material-symbols-light:preview-outline',
  components: [{ component: DialogBodyExample, code, label: 'Форма у вікні' }],
} satisfies Element
