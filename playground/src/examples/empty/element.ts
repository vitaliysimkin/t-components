import type { Element } from '../index'
import EmptyVariantsExample from './EmptyVariantsExample.vue'
import code from './EmptyVariantsExample.vue?raw'

export default {
  label: 'TEmpty',
  slug: 'empty',
  icon: 'material-symbols-light:inbox-outline',
  components: [{ component: EmptyVariantsExample, code, label: 'Title, tone, retry, compact, inline' }],
} satisfies Element
