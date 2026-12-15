import type { Element } from '../index'
import StepsExample from './StepsExample.vue'
import code from './StepsExample.vue?raw'

export default {
  label: 'TSteps',
  slug: 'steps',
  icon: 'material-symbols-light:checklist',
  components: [{ component: StepsExample, code, label: 'Pills, list, dots' }],
} satisfies Element
