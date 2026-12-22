<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { playing } from '../playback'

/** A muted loop that loads and plays only while it is on screen. */
const props = defineProps<{ src: string; poster: string; alt?: string; active: boolean }>()
const el = ref<HTMLVideoElement>()
const seen = ref(false)
const run = computed(() => playing.value && seen.value && props.active)
let io: IntersectionObserver | undefined

onMounted(() => {
  io = new IntersectionObserver(([e]) => (seen.value = !!e?.isIntersecting), { threshold: 0.2 })
  io.observe(el.value!)
})
onBeforeUnmount(() => io?.disconnect())
watch(run, (on) => {
  // a browser may refuse to autoplay (battery saver): the poster stays up
  if (on) el.value?.play().catch(() => {})
  else el.value?.pause()
})
</script>

<template>
  <video
    ref="el"
    :src="src"
    :poster="poster"
    :aria-label="alt || undefined"
    :aria-hidden="alt ? undefined : 'true'"
    muted
    loop
    playsinline
    disablepictureinpicture
    preload="none"
  />
</template>
