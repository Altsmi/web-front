<script setup lang="ts">
/** One Webbie flow on X or WhatsApp, in a picture slot. It plays by itself until someone taps it. */
import { useTemplateRef } from 'vue'
import { useDemo } from '../demos'
import { playing } from '../playback'

const props = defineProps<{
  w: number
  h: number
  alt?: string
  active: boolean
  demo?: string
}>()
const frame = useTemplateRef<HTMLIFrameElement>('frame')
useDemo(frame, () => playing.value && props.active)
</script>

<template>
  <iframe
    ref="frame"
    class="flows"
    :src="`/projects/webbie/flows/index.html?embed&flow=${demo}`"
    :title="alt"
    loading="lazy"
  />
</template>

<style scoped>
.flows {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
