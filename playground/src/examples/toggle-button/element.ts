import type { Element } from '../index'
import ToggleButtonExample from './ToggleButtonExample.vue'
import code from './ToggleButtonExample.vue?raw'

export default {
  label: 'TToggleButton',
  slug: 'toggle-button',
  icon: 'system-uicons:eye',
  components: [{ component: ToggleButtonExample, code, label: 'TToggleButton' }],
} satisfies Element
