import type { Element } from '../index'
import MeterExample from './MeterExample.vue'
import code from './MeterExample.vue?raw'

export default {
  label: 'TMeter',
  slug: 'meter',
  icon: 'material-symbols-light:linear-scale',
  components: [{ component: MeterExample, code, label: 'Value and parts' }],
} satisfies Element
