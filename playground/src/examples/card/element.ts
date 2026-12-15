import type { Element } from '../index'
import CardVariantsExample from './CardVariantsExample.vue'
import code from './CardVariantsExample.vue?raw'

export default {
  label: 'TCard',
  slug: 'card',
  icon: 'material-symbols-light:id-card-outline',
  components: [{ component: CardVariantsExample, code, label: 'Variants, padding, title and actions' }],
} satisfies Element
