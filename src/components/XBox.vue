<script setup lang="ts">
// A hand-drawn checkbox with a red X, used as the bullet in background lists.
</script>

<template>
  <svg
    viewBox="0 0 40 40"
    class="size-9 shrink-0 overflow-visible"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M6 7 L34 6 L35 34 L5 35 Z"
      fill="none"
      stroke="var(--color-ink)"
      stroke-width="2.5"
      stroke-linejoin="round"
    />
    <path
      d="M10 11 L30 30 M30 11 L10 30"
      fill="none"
      stroke="var(--color-red)"
      stroke-width="3.4"
      stroke-linecap="round"
    />
  </svg>
</template>
