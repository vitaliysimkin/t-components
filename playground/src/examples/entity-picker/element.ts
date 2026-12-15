import type { Element } from '../index'
import EntityPickerExample from './EntityPickerExample.vue'
import EntityPickerExampleCode from './EntityPickerExample.vue?raw'

export default {
  label: 'Entity picker',
  slug: 'entity-picker',
  icon: 'system-uicons:user-male',
  components: [
    { component: EntityPickerExample, code: EntityPickerExampleCode, label: 'One, filter, several, read-only' },
  ],
} satisfies Element
