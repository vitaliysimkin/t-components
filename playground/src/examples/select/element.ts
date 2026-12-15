import type { Element } from '../index'
import SelectMultipleExample from './SelectMultipleExample.vue'
import SelectMultipleExampleCode from './SelectMultipleExample.vue?raw'
import SelectPanelExample from './SelectPanelExample.vue'
import SelectPanelExampleCode from './SelectPanelExample.vue?raw'

export default {
  label: 'TSelect',
  slug: 'select',
  icon: 'material-symbols-light:list-alt-outline',
  components: [
    { component: SelectMultipleExample, code: SelectMultipleExampleCode, label: 'Several values' },
    { component: SelectPanelExample, code: SelectPanelExampleCode, label: 'Own content in the panel' },
  ],
} satisfies Element
