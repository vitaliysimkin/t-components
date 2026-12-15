import type { Element } from '../index'
import ImageThumbsExample from './ImageThumbsExample.vue'
import code from './ImageThumbsExample.vue?raw'

export default {
  label: 'TImageThumbs',
  slug: 'image-thumbs',
  icon: 'system-uicons:picture',
  components: [{ component: ImageThumbsExample, code, label: 'TImageThumbs' }],
} satisfies Element
