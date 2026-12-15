import type { Element } from '../index'
import SectionTitleExample from './SectionTitleExample.vue'
import code from './SectionTitleExample.vue?raw'

export default {
  label: 'TSectionTitle',
  slug: 'section-title',
  icon: 'material-symbols-light:title',
  components: [{ component: SectionTitleExample, code, label: 'Levels and actions' }],
} satisfies Element
