import type { Element } from '../index'
import OptionsTableExample from './OptionsTableExample.vue'
import code from './OptionsTableExample.vue?raw'

export default {
  label: 'TTable',
  slug: 'table',
  icon: 'material-symbols-light:table-outline',
  components: [{ component: OptionsTableExample, code, label: 'Options' }],
} satisfies Element
