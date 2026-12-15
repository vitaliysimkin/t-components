import type { Element } from '../index'
import BlockDropdownExample from './BlockDropdownExample.vue'
import code from './BlockDropdownExample.vue?raw'

export default {
  label: 'TDropdown',
  slug: 'dropdown',
  icon: 'system-uicons:chevron-down-circle',
  components: [{ component: BlockDropdownExample, code, label: 'Block' }],
} satisfies Element
