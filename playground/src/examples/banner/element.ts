import type { Element } from '../index'
import BannerExample from './BannerExample.vue'
import code from './BannerExample.vue?raw'

export default {
  label: 'TBanner',
  slug: 'banner',
  icon: 'material-symbols-light:campaign-outline',
  components: [{ component: BannerExample, code, label: 'Tones, action, dismiss' }],
} satisfies Element
