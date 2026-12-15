import type { Element } from '../index'
import BlockSwitchExample from './BlockSwitchExample.vue'
import BlockSwitchExampleCode from './BlockSwitchExample.vue?raw'

export default {
  label: 'TSwitch',
  slug: 'switch',
  icon: 'material-symbols-light:toggle-on',
  components: [
    { component: BlockSwitchExample, code: BlockSwitchExampleCode, label: 'Block' },
  ],
} satisfies Element
