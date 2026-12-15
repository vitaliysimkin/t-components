import type { Element } from '../index'
import SubListExample from './SubListExample.vue'
import code from './SubListExample.vue?raw'

export default {
  label: 'TSubList',
  slug: 'sub-list',
  icon: 'material-symbols-light:list',
  components: [{ component: SubListExample, code, label: 'TSubList' }],
} satisfies Element
