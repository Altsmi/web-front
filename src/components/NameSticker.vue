<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { site } from '@/data/site'
import { useFolder } from '@/composables/useFolder'

const { section } = useFolder()

// The shine follows the pointer. Only this element is touched, once per frame,
// and only a transform changes, so moving the mouse never makes the page redraw.
// Off the cover (folder open) the sticker is hidden, so it stops listening work.
const el = ref<HTMLElement>()
let x = 0
let frame = 0
const paint = () => {
  frame = 0
  // Same travel as the old background-position 15%..85% on a 3x wide strip.
  el.value?.style.setProperty('--sx', `${(-2 / 3) * (15 + (70 * x) / innerWidth)}%`)
}
const onMove = (e: PointerEvent) => {
  if (section.value !== 'cover') return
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
