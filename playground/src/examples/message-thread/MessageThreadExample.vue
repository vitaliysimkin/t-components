<script setup lang="ts">
import { TMessageThread, TTag } from '@vitaliysimkin/t-components'
import { TMarkdown } from '@vitaliysimkin/t-components/markdown'

const messages = [
  { id: 1, author: 'olena', time: '10:02', side: 'end' as const, text: 'How many meetings were there **this week**?' },
  { id: 2, author: 'Agent', time: '10:03', text: '12 meetings:\n\n- 9 with a recording\n- 3 without\n\nSource: `meetings_search`', tool: 'meetings_search' },
  { id: 3, author: 'olena', time: '10:05', side: 'end' as const, text: 'Thanks' },
]
</script>

<template>
  <TMessageThread
    :messages="messages"
    class="thread"
  >
    <template #body="{ message }">
      <TMarkdown :source="message.text" />
    </template>
    <template #footer="{ message }">
      <TTag
        v-if="message.tool"
        size="small"
      >
        {{ message.tool }}
      </TTag>
    </template>
  </TMessageThread>
</template>

<style scoped>
.thread {
  width: 100%;
}
</style>
