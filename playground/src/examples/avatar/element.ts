import type { Element } from '../index'
import AvatarVariantsExample from './AvatarVariantsExample.vue'
import code from './AvatarVariantsExample.vue?raw'

export default {
  label: 'TAvatar',
  slug: 'avatar',
  icon: 'material-symbols-light:account-circle-outline',
  components: [{ component: AvatarVariantsExample, code, label: 'Sizes, colours, unknown, icon, group' }],
} satisfies Element
