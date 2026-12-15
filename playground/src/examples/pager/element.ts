import type { Element } from '../index'
import PagerExample from './PagerExample.vue'
import code from './PagerExample.vue?raw'

export default {
  label: 'TPager',
  slug: 'pager',
  icon: 'material-symbols-light:last-page',
  components: [{ component: PagerExample, code, label: 'TPager' }],
} satisfies Element
