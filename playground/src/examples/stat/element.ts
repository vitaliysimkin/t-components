import type { Element } from '../index'
import StatExample from './StatExample.vue'
import code from './StatExample.vue?raw'

export default {
  label: 'TStat',
  slug: 'stat',
  icon: 'material-symbols-light:123',
  components: [{ component: StatExample, code, label: 'Sizes and trend' }],
} satisfies Element
