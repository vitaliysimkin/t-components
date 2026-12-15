import type { Element } from '../index'
import CopyButtonExample from './CopyButtonExample.vue'
import code from './CopyButtonExample.vue?raw'

export default {
  label: 'TCopyButton',
  slug: 'copy-button',
  icon: 'system-uicons:duplicate',
  components: [{ component: CopyButtonExample, code, label: 'TCopyButton' }],
} satisfies Element
