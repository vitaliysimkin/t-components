import type { Element } from '../index'
import HeaderSlotsExample from './HeaderSlotsExample.vue'
import code from './HeaderSlotsExample.vue?raw'

export default {
  label: 'ModalBox',
  slug: 'modal',
  icon: 'material-symbols-light:preview-outline',
  components: [{ component: HeaderSlotsExample, code, label: 'Header slots' }],
} satisfies Element
