import type { Element } from '../index'
import TagTonesExample from './TagTonesExample.vue'
import code from './TagTonesExample.vue?raw'

export default {
  label: 'TTag',
  slug: 'tag',
  icon: 'material-symbols-light:label-outline',
  components: [{ component: TagTonesExample, code, label: 'Tones, dot, live, dashed, mini, overlay' }],
} satisfies Element
