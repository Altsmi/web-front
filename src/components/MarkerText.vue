<script setup lang="ts">
import { computed } from 'vue'

/**
 * Big lettering whose letters drop in one by one.
 * Screen readers get the plain text, the letters are hidden from them.
 */
const props = defineProps<{ text: string; offset?: number }>()
const chars = computed(() => [...props.text])
</script>

<template>
  <span class="sr-only">{{ text }}</span>
  <span aria-hidden="true" class="whitespace-nowrap">
    <span
      v-for="(char, index) in chars"
      :key="index"
      class="char"
      :data-c="char"
      :style="{ '--i': index + (offset ?? 0) }"
      >{{ char === ' ' ? ' ' : char }}</span
    >
  </span>
</template>
