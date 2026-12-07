<script setup lang="ts">
/**
 * A sticky note placed in a DesignStage, in design pixels. Rotation is clockwise CSS degrees,
 * measured around the top-left corner, like Figma. Pick it up and move it.
 */
withDefaults(
  defineProps<{
    x: number
    y: number
    w: number
    h: number
    rot?: number
    color?: string
    /** Where the tape sits, from the left edge of the note */
    tapeX?: number
    tapeW?: number
  }>(),
  { rot: 0, color: 'var(--color-sticky-blue)', tapeX: 120, tapeW: 80 },
)
</script>

<template>
  <p
    v-drag
    class="phys text-ink font-note absolute z-10 box-border text-[30px] leading-[34px] font-bold shadow-[5px_9px_16px_rgb(0_0_0/0.22)]"
    :style="{
      left: `${x}px`,
      top: `${y}px`,
      width: `${w}px`,
      height: `${h}px`,
      padding: '16px 17px',
      background: color,
      transformOrigin: '0 0',
      '--r': `${rot}deg`,
    }"
  >
    <span
      class="absolute -top-4 h-[25px] -rotate-2"
      :style="{ left: `${tapeX}px`, width: `${tapeW}px`, background: 'var(--color-tape)' }"
    />
    <slot />
  </p>
</template>
