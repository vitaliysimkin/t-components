import type { Element } from '../index'
import ScrollFadeExample from './ScrollFadeExample.vue'
import code from './ScrollFadeExample.vue?raw'

export default {
  label: 'useScrollFade',
  slug: 'scroll-fade',
  icon: 'system-uicons:scale',
  components: [{ component: ScrollFadeExample, code, label: 'useScrollFade' }],
} satisfies Element
