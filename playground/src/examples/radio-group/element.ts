import type { Element } from '../index'
import ListRadioGroupExample from './ListRadioGroupExample.vue'
import ListRadioGroupExampleCode from './ListRadioGroupExample.vue?raw'
import TileRadioGroupExample from './TileRadioGroupExample.vue'
import TileRadioGroupExampleCode from './TileRadioGroupExample.vue?raw'

export default {
  label: 'Radio group',
  slug: 'radio-group',
  icon: 'system-uicons:radio-on',
  components: [
    { component: ListRadioGroupExample, code: ListRadioGroupExampleCode, label: 'List' },
    { component: TileRadioGroupExample, code: TileRadioGroupExampleCode, label: 'Tiles' },
  ],
} satisfies Element
