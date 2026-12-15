import type { Element } from '../index'
import MessageThreadExample from './MessageThreadExample.vue'
import code from './MessageThreadExample.vue?raw'

export default {
  label: 'TMessageThread',
  slug: 'message-thread',
  icon: 'system-uicons:message',
  components: [{ component: MessageThreadExample, code, label: 'TMessageThread' }],
} satisfies Element
