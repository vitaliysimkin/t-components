import type { Element } from '../index'
import LinkExample from './LinkExample.vue'
import code from './LinkExample.vue?raw'

export default {
  label: 'TLink',
  slug: 'link',
  icon: 'system-uicons:link',
  components: [{ component: LinkExample, code, label: 'TLink' }],
} satisfies Element
