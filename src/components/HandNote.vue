<script setup lang="ts">
/**
 * A note in red pen with a hand-drawn arrow, like something scribbled in the margin.
 * Place it with classes (it is position: absolute). The arrow is drawn from `paths`
 * and positioned with `arrowClass`.
 */
defineProps<{
  paths: string[]
  viewBox: string
  /** Tailwind classes that place and size the arrow relative to the text */
  arrowClass: string
}>()
</script>

<template>
  <span
    v-reveal
    class="font-anno text-red pointer-events-none absolute text-[1.6rem] leading-[1.1] whitespace-nowrap"
  >
    <slot />
    <svg
      v-draw
      class="draw absolute overflow-visible"
      :class="arrowClass"
      :viewBox="viewBox"
      aria-hidden="true"
      focusable="false"
    >
      <path v-for="d in paths" :key="d" :d="d" pathLength="1" stroke-width="2.4" />
    </svg>
  </span>
</template>
