<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

// A small dot that follows the mouse. It grows over links and buttons, and turns into a
// label over anything marked with data-cursor="Label". Mouse only, so touch screens skip it.
const el = ref<HTMLElement | null>(null)
const label = ref('')
const grown = ref(false)
const visible = ref(false)

const root = document.documentElement
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let x = 0
let y = 0
let targetX = 0
let targetY = 0
let frame = 0

function tick() {
  const ease = reduceMotion ? 1 : 0.25
  x += (targetX - x) * ease
  y += (targetY - y) * ease
  if (el.value) el.value.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
  const moving = Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1
  frame = moving ? requestAnimationFrame(tick) : 0
}

function onMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  targetX = event.clientX
  targetY = event.clientY
  if (!visible.value) {
    x = targetX
    y = targetY
    visible.value = true
    root.classList.add('custom-cursor')
  }
  const target = event.target instanceof Element ? event.target : null
  const tagged = target?.closest<HTMLElement>('[data-cursor]')
  label.value = tagged?.dataset.cursor ?? ''
  grown.value = !tagged && !!target?.closest('a, button, [role="button"], summary')
  if (!frame) frame = requestAnimationFrame(tick)
}

function onLeave() {
  visible.value = false
  root.classList.remove('custom-cursor')
}

onMounted(() => {
  window.addEventListener('pointermove', onMove)
  root.addEventListener('mouseleave', onLeave)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onMove)
  root.removeEventListener('mouseleave', onLeave)
  root.classList.remove('custom-cursor')
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div
    ref="el"
    class="pointer-events-none fixed top-0 left-0 z-9999 hidden mix-blend-difference pointer-fine:block"
    aria-hidden="true"
  >
    <div
      class="grid place-items-center rounded-full bg-white text-black transition-[width,height,opacity] duration-200 ease-out motion-reduce:transition-none"
      :class="[
        visible ? 'opacity-100' : 'opacity-0',
        label ? 'size-20' : grown ? 'size-10' : 'size-3',
      ]"
    >
      <span v-if="label" class="text-ui text-xs">{{ label }}</span>
    </div>
  </div>
</template>
