import type { Element } from '../index'
import ErrorDataTableExample from './ErrorDataTableExample.vue'
import errorCode from './ErrorDataTableExample.vue?raw'
import OptionsTableExample from './OptionsTableExample.vue'
import code from './OptionsTableExample.vue?raw'

export default {
  label: 'TTable',
  slug: 'table',
  icon: 'material-symbols-light:table-outline',
  components: [
    { component: OptionsTableExample, code, label: 'Options' },
    { component: ErrorDataTableExample, code: errorCode, label: 'TDataTable: error and retry' },
  ],
} satisfies Element
