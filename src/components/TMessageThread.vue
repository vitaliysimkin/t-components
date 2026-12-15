<script setup lang="ts" generic="T = unknown">
export interface TThreadMessage {
  id: string | number
  author: string
  /** Ready text */
  time?: string
  /** `end`: on the right, with the accent background */
  side?: 'start' | 'end'
}

export interface TMessageThreadProps<M = unknown> {
  messages: (M & TThreadMessage)[]
}

defineProps<TMessageThreadProps<T>>()

const slots = defineSlots<{
  /** Content of the bubble */
  body?: (p: { message: T & TThreadMessage }) => unknown
  /** Under the bubble */
  footer?: (p: { message: T & TThreadMessage }) => unknown
  /** Instead of the author name */
  author?: (p: { message: T & TThreadMessage }) => unknown
}>()
</script>

<template>
  <ol class="t-message-thread">
    <li
      v-for="message in messages"
      :key="message.id"
      class="t-message-thread__message"
      :class="{ 'is-end': message.side === 'end' }"
    >
      <div class="t-message-thread__head">
        <slot
          name="author"
          :message="message"
        >
          <span>{{ message.author }}</span>
        </slot>
        <span v-if="message.time">· {{ message.time }}</span>
      </div>
      <div class="t-message-thread__bubble">
        <slot
          name="body"
          :message="message"
        />
      </div>
      <div
        v-if="slots.footer"
        class="t-message-thread__footer"
      >
        <slot
          name="footer"
          :message="message"
        />
      </div>
    </li>
  </ol>
</template>

<style scoped>
.t-message-thread {
  display: flex;
  flex-direction: column;
  gap: var(--t-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.t-message-thread__message {
  align-self: flex-start;
  min-width: 0;
  max-width: 88%;
}

.t-message-thread__message.is-end {
  align-self: flex-end;
}

.t-message-thread__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 var(--t-space-1);
  color: var(--t-color-text-muted);
  font-size: var(--t-font-size-mini);
}

.t-message-thread__bubble {
  padding: var(--t-space-2) var(--t-space-3);
  border-radius: var(--t-radius-medium);
  background: var(--t-color-hover);
  font-size: var(--t-font-size-small);
  overflow-wrap: anywhere;
}

.is-end > .t-message-thread__bubble {
  background: var(--t-color-accent-plain-bg);
}

.t-message-thread__footer {
  margin-top: var(--t-space-1);
}
</style>
