<script setup lang="ts">
/**
 * Ninox's banner, a looping video in the shape of the slot: one tap texts the invoice, the paper
 * slides out of the phone, and the name stays in the left corner.
 * Animated in Figma, page "Banner animation", one frame for each shape.
 */
import { computed } from 'vue'
import { playing } from '../playback'
import LoopVideo from './LoopVideo.vue'

const props = defineProps<{ w: number; h: number; alt?: string; active: boolean }>()

const file = computed(() => {
  const r = props.w / props.h
  return `/projects/ninox/ninox-banner-${r > 1.5 ? 'wide' : r > 1.36 ? 'mid' : 'small'}`
})
/** People who ask for less motion see the last scene, with the name, until they press play. */
const still = playing.value ? '' : '-end'
</script>

<template>
  <LoopVideo
    :key="file"
    class="banner"
    :src="`${file}.mp4`"
    :poster="`${file}${still}.webp`"
    :alt="alt"
    :active="active"
  />
</template>

<style scoped>
/* the frame already has the slot's shape */
.m .banner {
  left: 0;
  width: 100%;
  aspect-ratio: auto;
  object-fit: cover;
  transform: none;
}
</style>
