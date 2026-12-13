<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { site } from '@/data/site'

// The shine follows the pointer. Only this element is touched, once per frame,
// so moving the mouse never makes the rest of the page redraw.
const el = ref<HTMLElement>()
let x = 0
let frame = 0
const paint = () => {
  frame = 0
  el.value?.style.setProperty('--hx', `${15 + (70 * x) / innerWidth}%`)
}
const onMove = (e: PointerEvent) => {
  x = e.clientX
  if (!frame) frame = requestAnimationFrame(paint)
}
onMounted(() => addEventListener('pointermove', onMove, { passive: true }))
onBeforeUnmount(() => {
  removeEventListener('pointermove', onMove)
  cancelAnimationFrame(frame)
})
</script>

<!-- Glossy vinyl sticker with a faint holographic shine. -->
<template>
  <div ref="el" class="sticker">
    <small>Name</small>
    <p class="sticker-name">{{ site.name.toLowerCase() }}.</p>
    <dl>
      <dt>Role</dt>
      <dd>{{ site.role }}</dd>
      <dt>Based</dt>
      <dd>{{ site.based }}</dd>
      <dt>Status</dt>
      <dd>{{ site.status }}</dd>
    </dl>
  </div>
</template>
