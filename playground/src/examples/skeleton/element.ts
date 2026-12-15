import type { Element } from '../index'
import SkeletonExample from './SkeletonExample.vue'
import code from './SkeletonExample.vue?raw'

export default {
  label: 'TSkeleton',
  slug: 'skeleton',
  icon: 'material-symbols-light:skeleton',
  components: [{ component: SkeletonExample, code, label: 'Shapes' }],
} satisfies Element
