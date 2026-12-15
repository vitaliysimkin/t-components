import type { Element } from '../index'
import PageSplitPaneExample from './PageSplitPaneExample.vue'
import pageCode from './PageSplitPaneExample.vue?raw'
import NestedSplitPaneExample from './NestedSplitPaneExample.vue'
import nestedCode from './NestedSplitPaneExample.vue?raw'

export default {
  label: 'TSplitPane',
  slug: 'split-pane',
  icon: 'system-uicons:side-menu',
  components: [
    { component: NestedSplitPaneExample, code: nestedCode, label: 'Nested' },
    { component: PageSplitPaneExample, code: pageCode, label: 'unit="ratio" · scroll="page" · flat, hidden' },
  ],
} satisfies Element
