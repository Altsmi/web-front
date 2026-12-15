<script setup lang="ts">
import { ref } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import type { CaseOutcome } from '@/data/caseStudies'

/**
 * The case's strongest result, folded into the paper.
 * Click anywhere on it to flip it open or shut, or take its edge and unfold it by hand.
 */
defineProps<{ outcome: CaseOutcome }>()
const open = ref(false)
const card = ref<HTMLElement>()

// Drag: the free edge follows the pointer; let go and it settles open or shut.
let sx = 0
let base = 0
let moved = false
let angle = 0
let pid = -1
const W = () => card.value?.offsetWidth ?? 230

/** Angle for a pointer offset: desktop hinges at the left edge, a phone flips in place. */
function angleFor(dx: number) {
  if (matchMedia('(max-width: 899px)').matches)
    return Math.min(0, Math.max(-180, base + (dx / W()) * 180))
  // The free edge sits at x = W·cos(θ); follow it so the paper stays under the finger.
  const start = W() * Math.cos((base * Math.PI) / 180)
  const x = Math.max(-W(), Math.min(W(), start + dx))
  return -(Math.acos(x / W()) * 180) / Math.PI
}

function down(e: PointerEvent) {
  if (e.button !== 0) return
  sx = e.clientX
  base = open.value ? 0 : -180
  moved = false
  pid = e.pointerId
}
function move(e: PointerEvent) {
  if (e.pointerId !== pid || !card.value) return
  const dx = e.clientX - sx
  if (!moved && Math.abs(dx) < 5) return
  if (!moved) {
    moved = true
    card.value.setPointerCapture(pid)
    card.value.style.transition = 'none'
  }
  angle = angleFor(dx)
  card.value.style.transform = `rotateY(${angle}deg)`
}
function up(e: PointerEvent) {
  if (e.pointerId !== pid) return
  pid = -1
  const c = card.value
  if (!c) return
  if (!moved) {
    open.value = !open.value
    return
  }
  c.style.transition = ''
  c.style.transform = ''
  open.value = angle > -90
}
const key = (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    open.value = !open.value
  }
}
</script>

<template>
  <div class="rflap" :class="{ open }">
    <!-- The flap is a toggle, so its text isn't read out; screen readers get the result here. -->
    <p class="sr-only">
      Result: {{ outcome.value }} {{ outcome.label }}.<template v-if="outcome.source">
        {{ outcome.source }}.</template
      >
    </p>
    <div
      ref="card"
      class="rf-card"
      role="button"
      tabindex="0"
      :aria-expanded="open"
      :aria-label="open ? 'Fold the result back' : 'Unfold the result'"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @keydown="key"
    >
      <div class="rf-front">
        <b class="rf-num"><PlaceholderText :text="outcome.value" /></b>
        <p><PlaceholderText :text="outcome.label" /></p>
        <small v-if="outcome.source"><PlaceholderText :text="outcome.source" /></small>
      </div>
      <div class="rf-back">
        <b>The result</b>
        <span>Unfold →</span>
      </div>
    </div>
  </div>
</template>
