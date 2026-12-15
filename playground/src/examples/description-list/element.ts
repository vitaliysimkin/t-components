import type { Element } from '../index'
import DescriptionListExample from './DescriptionListExample.vue'
import code from './DescriptionListExample.vue?raw'

export default {
  label: 'TDescriptionList',
  slug: 'description-list',
  icon: 'material-symbols-light:list-alt-outline',
  components: [{ component: DescriptionListExample, code, label: 'Columns, ends, stripes, slots' }],
} satisfies Element
