import type { Element } from '../index'
import FormatExample from './FormatExample.vue'
import code from './FormatExample.vue?raw'

export default {
  label: 'formatValue',
  slug: 'format',
  icon: 'system-uicons:calculator',
  components: [{ component: FormatExample, code, label: 'formatValue' }],
} satisfies Element
