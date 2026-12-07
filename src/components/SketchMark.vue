<script setup lang="ts">
/** A little hand-drawn mark from the Figma frame (arrow, asterisk…). It draws itself in on scroll. */
withDefaults(
  defineProps<{
    x: number
    y: number
    w: number
    h: number
    d: string
    sw?: number
    /** Tailwind colour class, e.g. text-red or text-ink */
    color?: string
    opacity?: number
  }>(),
  { sw: 3, color: 'text-ink', opacity: 1 },
)
</script>

<template>
  <svg
    v-draw
    class="draw pointer-events-none absolute overflow-visible"
    :class="color"
    :style="{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, opacity }"
    :viewBox="`0 0 ${w} ${h}`"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="d" pathLength="1" :stroke-width="sw" />
  </svg>
</template>
