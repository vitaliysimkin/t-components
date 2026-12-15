import type { Element } from '../index'
import FormatDateInputExample from './FormatDateInputExample.vue'
import FormatDateInputExampleCode from './FormatDateInputExample.vue?raw'

export default {
  label: 'TDateInput',
  slug: 'date-input',
  icon: 'material-symbols-light:calendar-today-outline',
  components: [{ component: FormatDateInputExample, code: FormatDateInputExampleCode, label: 'Own date format' }],
} satisfies Element
