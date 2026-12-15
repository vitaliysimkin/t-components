<script setup lang="ts">
import Button from './TButton.vue'

export interface TImageThumb {
  src: string
  alt?: string
  /** Opens in a new tab */
  href?: string
}

export interface TImageThumbsProps {
  images: TImageThumb[]
  size?: 'small' | 'default'
  removable?: boolean
  removeLabel?: string
}

withDefaults(defineProps<TImageThumbsProps>(), {
  size: 'default',
  removeLabel: 'Remove',
})

const emit = defineEmits<{ remove: [image: TImageThumb, index: number] }>()
</script>

<template>
  <ul
    class="t-image-thumbs"
    :class="`size-${size}`"
  >
    <li
      v-for="(image, i) in images"
      :key="`${i}:${image.src}`"
      class="t-image-thumbs__item"
    >
      <component
        :is="image.href ? 'a' : 'span'"
        class="t-image-thumbs__frame"
        v-bind="image.href ? { href: image.href, target: '_blank', rel: 'noopener noreferrer' } : {}"
      >
        <img
          :src="image.src"
          :alt="image.alt ?? ''"
        >
      </component>
      <Button
        v-if="removable"
        type="button"
        class="t-image-thumbs__remove"
        mode="ghost"
        size="mini"
        icon="ticon:close"
        :title="removeLabel"
        :aria-label="removeLabel"
        @click="emit('remove', image, i)"
      />
    </li>
  </ul>
</template>

<style scoped>
.t-image-thumbs {
  --t-thumb-width: 7.5rem;

  display: flex;
  flex-wrap: wrap;
  gap: var(--t-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.t-image-thumbs.size-small {
  --t-thumb-width: 4.5rem;
}

.t-image-thumbs__item {
  position: relative;
  width: var(--t-thumb-width);
  max-width: 100%;
}

.t-image-thumbs__frame {
  display: block;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border: 1px solid var(--t-color-border);
  border-radius: var(--t-radius-default);
}

a.t-image-thumbs__frame:hover {
  border-color: var(--t-color-accent);
}

.t-image-thumbs__frame:focus-visible {
  outline: 2px solid var(--t-color-accent);
  outline-offset: 1px;
}

.t-image-thumbs__frame > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.t-image-thumbs__remove.t-image-thumbs__remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: var(--t-control-h-mini);
  min-width: 0;
  height: var(--t-control-h-mini);
  padding: 0;
  border-radius: 50%;
  background: var(--t-color-surface);
}
</style>
