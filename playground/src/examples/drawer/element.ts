import type { Element } from '../index'
import DrawerExample from './DrawerExample.vue'
import code from './DrawerExample.vue?raw'

export default {
  label: 'TDrawer',
  slug: 'drawer',
  icon: 'material-symbols-light:preview-outline',
  components: [{ component: DrawerExample, code, label: 'Вікно по центру' }],
} satisfies Element
