import type { Element } from '../index'
import MenuExample from './MenuExample.vue'
import code from './MenuExample.vue?raw'

export default {
  label: 'Menu',
  slug: 'menu',
  icon: 'system-uicons:menu-vertical',
  components: [{ component: MenuExample, code, label: 'Menu' }],
} satisfies Element
