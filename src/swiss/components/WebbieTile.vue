<script setup lang="ts">
/**
 * Webbie's tile in the home mosaic: a post written in big words, shoved off the screen by five bars
 * that then stack into the logo. The still version is public/projects/webbie/wb-tile.webp.
 */
import { useTemplateRef } from 'vue'
import { playing } from '../playback'
import { shove, useLoop } from '../webbie'

const props = defineProps<{
  /** False while something covers the home page. */
  running: boolean
}>()
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
useLoop(canvas, shove, () => playing.value && props.running)
</script>

<template>
  <canvas ref="canvas" class="wb" aria-hidden="true" />
</template>

<style scoped>
.wb {
  display: block;
  width: 100%;
  height: 100%;
  background: #ffe033;
}
</style>
