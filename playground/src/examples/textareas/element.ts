import type { Element } from '../index'
import FramelessTextareaExample from './FramelessTextareaExample.vue'
import FramelessTextareaExampleCode from './FramelessTextareaExample.vue?raw'

export default {
  label: 'TTextarea',
  slug: 'textarea',
  icon: 'material-symbols-light:description-outline',
  components: [
    { component: FramelessTextareaExample, code: FramelessTextareaExampleCode, label: 'Frameless' },
  ],
} satisfies Element
