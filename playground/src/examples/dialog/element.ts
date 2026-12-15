import type { Element } from '../index'
import RequireTextExample from './RequireTextExample.vue'
import code from './RequireTextExample.vue?raw'

export default {
  label: 'useDialog',
  slug: 'dialog',
  icon: 'material-symbols-light:preview-outline',
  components: [{ component: RequireTextExample, code, label: 'Confirm with requireText' }],
} satisfies Element
