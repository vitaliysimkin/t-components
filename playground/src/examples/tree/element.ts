import type { Element } from '../index'
import CheckboxTreeExample from './CheckboxTreeExample.vue'
import checkboxTreeExampleCode from './CheckboxTreeExample.vue?raw'
import JsonTreeExample from './JsonTreeExample.vue'
import jsonTreeExampleCode from './JsonTreeExample.vue?raw'

export default {
  label: 'TTree',
  slug: 'tree',
  icon: 'material-symbols-light:account-tree-outline',
  components: [
    { component: CheckboxTreeExample, code: checkboxTreeExampleCode, label: 'Check Boxes and Row Slot' },
    { component: JsonTreeExample, code: jsonTreeExampleCode, label: 'JSON Value' },
  ],
} satisfies Element
