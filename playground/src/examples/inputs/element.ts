import type { Element } from '../index'
import InputSlotsExample from './InputSlotsExample.vue'
import InputSlotsExampleCode from './InputSlotsExample.vue?raw'

export default {
  label: 'TInput',
  slug: 'input',
  icon: 'material-symbols-light:text-fields',
  components: [
    { component: InputSlotsExample, code: InputSlotsExampleCode, label: 'Buttons inside' },
  ],
} satisfies Element
