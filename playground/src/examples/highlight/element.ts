import type { Element } from '../index'
import HighlightExample from './HighlightExample.vue'
import code from './HighlightExample.vue?raw'

export default {
  label: 'THighlight',
  slug: 'highlight',
  icon: 'system-uicons:search',
  components: [{ component: HighlightExample, code, label: 'THighlight' }],
} satisfies Element
