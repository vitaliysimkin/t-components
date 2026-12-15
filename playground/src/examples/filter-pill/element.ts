import type { Element } from '../index'
import FilterPillExample from './FilterPillExample.vue'
import FilterPillExampleCode from './FilterPillExample.vue?raw'

export default {
  label: 'Filter pill',
  slug: 'filter-pill',
  icon: 'system-uicons:filter',
  components: [
    { component: FilterPillExample, code: FilterPillExampleCode, label: 'Choice, search, several values, people' },
  ],
} satisfies Element
