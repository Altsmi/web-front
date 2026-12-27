<script setup lang="ts">
/**
 * Webbie's banner: a wall of old posts. Black bars close over it three times and leave a different
 * message each time, and the last one becomes the closing line beside the logo.
 */
import { useTemplateRef } from 'vue'
import { playing } from '../playback'
import { confessions, useLoop } from '../webbie'

const props = defineProps<{ w: number; h: number; alt?: string; active: boolean }>()
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
useLoop(canvas, confessions, () => playing.value && props.active)
</script>

<template>
  <canvas ref="canvas" class="wb" role="img" :aria-label="alt" />
</template>

<style scoped>
.wb {
  display: block;
  width: 100%;
  height: 100%;
  background: #fff;
}
</style>
