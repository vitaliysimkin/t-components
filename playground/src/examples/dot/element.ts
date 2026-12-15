import type { Element } from '../index'
import DotExample from './DotExample.vue'
import code from './DotExample.vue?raw'

export default {
  label: 'TDot',
  slug: 'dot',
  icon: 'material-symbols-light:circle-outline',
  components: [{ component: DotExample, code, label: 'Tones, pulse, sizes' }],
} satisfies Element
