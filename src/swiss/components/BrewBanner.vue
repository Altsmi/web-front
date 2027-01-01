<script setup lang="ts">
/**
 * Brew's banner: the logo, where the goose is the letter b. It looks round, honks at the other three
 * letters and they jump. One loop is 9 seconds, and it rests as the plain logo in between, which is
 * also what people see with motion turned off.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  GOOSE_FEATHERS,
  GOOSE_FRAMES,
  GOOSE_FROM,
  GOOSE_LETTERS,
  GOOSE_SKIN,
  GOOSE_WING,
} from '../brewGoose'
import { playing } from '../playback'
import BrewGooseFace from './BrewGooseFace.vue'

const props = defineProps<{ w: number; h: number; alt?: string; active: boolean }>()

const LOOP = 9
/** Brighter than the orange in the smaller pictures, because here it fills the whole screen. */
const GROUND = '#FF6430'
/** Drawn 1108 wide. Taller slots get more orange above and below. */
const W = 1108
const box = computed(() => {
  const h = (W * props.h) / props.w
  return `0 ${-h / 2} ${W} ${h}`
})

const t = ref(0)
const running = computed(() => playing.value && props.active)
let raf = 0
let last = 0
const tick = (now: number) => {
  // after a hidden tab or a pause it goes on where it was
  t.value = (t.value + Math.min(0.1, (now - last) / 1000)) % LOOP
  last = now
  raf = requestAnimationFrame(tick)
}
watch(
  running,
  (on) => {
    cancelAnimationFrame(raf)
    if (!on) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  },
  { immediate: true },
)
onBeforeUnmount(() => cancelAnimationFrame(raf))

const frame = computed(() => {
  const i = Math.round(t.value * 60) - GOOSE_FROM
  return GOOSE_FRAMES[Math.min(GOOSE_FRAMES.length - 1, Math.max(0, i))]!
})
const face = computed(() => {
  const [, x, y, r, side] = frame.value
  return `translate(${x} ${y}) rotate(${r}) scale(${side} 1)`
})
const soft = (k: number) => {
  const c = Math.min(1, Math.max(0, k))
  return c * c * (3 - 2 * c)
}
/** How far the beak is open: it opens fast with the honk and closes a little slower. */
const honk = computed(() => soft((t.value - 2) / 0.13) * (1 - soft((t.value - 2.6) / 0.22)))
const blink = computed(() => [0.35, 1.55, 4.4, 7].some((b) => t.value > b && t.value < b + 0.12))

/** Each letter jumps a moment after the one before it, then lands and squashes a little. */
const letters = computed(() =>
  GOOSE_LETTERS.map(([d, x, mid], i) => {
    const t0 = 2.1 + i * 0.075
    const u = (t.value - t0) / 0.52
    const l = (t.value - t0 - 0.52) / 0.22
    const up = u > 0 && u < 1
    const y = up ? -4 * u * (1 - u) * (120 - i * 10) : 0
    const r = up ? Math.sin(u * Math.PI) * (7 - i * 2) : 0
    const s = l > 0 && l < 1 ? 1 - 0.09 * Math.sin(l * Math.PI) : 1
    return {
      d,
      move: `translate(${mid} ${232 + y}) rotate(${r}) scale(${2 - s} ${s}) translate(${x - mid} -232)`,
    }
  }),
)
/** Two short marks leave the open beak. */
const marks = computed(() => {
  const k = (t.value - 2.05) / 0.5
  if (k <= 0 || k >= 1) return []
  return [
    [-34, -560],
    [-10, -486],
  ].map(([a, y]) => ({
    move: `translate(${300 + k * 70} ${y! + a! * k * 1.2}) rotate(${a! + 8}) scale(${Math.sin(Math.PI * Math.min(1, k * 1.15))} 1)`,
  }))
})
</script>

<template>
  <svg class="logo" :viewBox="box" role="img" :aria-label="alt">
    <g transform="translate(238.3 75.4) scale(0.45)" fill="#17130D">
      <path v-for="l in letters" :key="l.d" :d="l.d" :transform="l.move" fill-rule="evenodd" />
      <path :d="GOOSE_SKIN[frame[0]!]" fill-rule="evenodd" />
      <path :d="GOOSE_WING" :fill="GROUND" />
      <path v-for="d in GOOSE_FEATHERS" :key="d" :d="d" />
      <BrewGooseFace :transform="face" :ground="GROUND" beak="#FDFAEE" :open="honk" :shut="blink" />
      <path
        v-for="(m, i) in marks"
        :key="i"
        :transform="m.move"
        d="M0 -12C52 -24 104 -12 130 0C104 14 52 24 0 12Z"
      />
    </g>
  </svg>
</template>

<style scoped>
.logo {
  display: block;
  width: 100%;
  height: 100%;
  background: v-bind(GROUND);
}
</style>
