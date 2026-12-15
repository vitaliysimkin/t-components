import type { Element } from '../index'
import NavListExample from './NavListExample.vue'
import code from './NavListExample.vue?raw'

export default {
  label: 'TNavList',
  slug: 'nav-list',
  icon: 'system-uicons:side-menu',
  components: [{ component: NavListExample, code, label: 'TNavList' }],
} satisfies Element
