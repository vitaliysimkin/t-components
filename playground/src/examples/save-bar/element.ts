import type { Element } from '../index'
import SaveBarExample from './SaveBarExample.vue'
import code from './SaveBarExample.vue?raw'

export default {
  label: 'TSaveBar',
  slug: 'save-bar',
  icon: 'material-symbols-light:save-outline',
  components: [{ component: SaveBarExample, code, label: 'States' }],
} satisfies Element
