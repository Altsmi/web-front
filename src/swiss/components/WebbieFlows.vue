<script setup lang="ts">
/** Webbie's clickable demo on X and WhatsApp, a page of its own in a frame. The site's strips steer it. */
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { flow, watchAsked, watching } from '../webbieFlows'

defineProps<{ w: number; h: number; alt?: string; active: boolean }>()
const frame = useTemplateRef<HTMLIFrameElement>('frame')
const send = (data: object) => frame.value?.contentWindow?.postMessage(data, location.origin)
const first = flow.value

function hear(e: MessageEvent) {
  if (e.source !== frame.value?.contentWindow || typeof e.data?.webbie !== 'boolean') return
  watching.value = e.data.webbie
}
onMounted(() => addEventListener('message', hear))
onBeforeUnmount(() => {
  removeEventListener('message', hear)
  watching.value = false
  flow.value = 'replies'
})
watch(flow, (f) => send({ flow: f }))
watch(watchAsked, () => send({ watch: true }))
</script>

<template>
  <iframe
    ref="frame"
    class="flows"
    :src="`/projects/webbie/flows/index.html?embed&flow=${first}`"
    :title="alt"
    loading="lazy"
    @load="send({ flow })"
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
