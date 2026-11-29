<script setup lang="ts">
// Drawn arrow, because the heading font has no arrow glyphs and the browser
// would pick a thin one from another font. Size follows the text (em).
defineProps<{ dir?: 'right' | 'left' | 'up-right' }>()
</script>

<template>
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="2.4"
    stroke-linecap="square"
    class="inline-block size-[0.8em] shrink-0"
    :class="{ 'rotate-180': dir === 'left', '-rotate-45': dir === 'up-right' }"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M1.5 8h12.5M8.5 2.5 14 8l-5.5 5.5" />
  </svg>
</template>
