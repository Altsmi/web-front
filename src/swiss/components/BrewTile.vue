<script setup lang="ts">
/**
 * Brew's tile on the home page: the goose with its neck wound up like a pour, a bean in its beak.
 * It rests wound up and blinks every 8 seconds. Under the pointer the neck unwinds until the goose
 * stands up straight, then winds itself up again; it always finishes. Touch screens have no hover, so
 * there it plays once each time the tile comes into view.
 * The still version is public/projects/brew-goose/brew-tile-neck.webp.
 */
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import {
  GOOSE_BODY,
  GOOSE_FACE,
  GOOSE_FEATHERS,
  GOOSE_HOLD,
  GOOSE_LEGS,
  GOOSE_WING,
} from '../brewGoose'
import { playing } from '../playback'

const INK = '#17130D'
const ORANGE = '#EC5D3D'
const PINK = '#F7C8C0'

/* ---- the neck: straight up from the body, then two turns that close in ---- */
const NECK_X = 144
const TURNS = Math.PI * 4
const STEPS = 170
/** How far the neck is wound, 0 (straight) to 1. */
const wound = ref(1)

function at(angle: number) {
  const a = Math.PI + angle
  const r = 145 - (angle / TURNS) * 110
  return [289 + r * Math.cos(a), 165 + r * Math.sin(a)] as const
}
const neck = computed(() => {
  const end = wound.value * TURNS
  let d = `M${NECK_X} 260`
  for (let i = 0; i <= STEPS; i++) {
    const [x, y] = at((end * i) / STEPS)
    d += `L${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
})
const head = computed(() => {
  const end = wound.value * TURNS
  const [x, y] = at(end)
  const [bx, by] = at(end - 0.05)
  const turn = (Math.atan2(y - by, x - bx) * 180) / Math.PI + 90
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) translate(0 -5) scale(-0.25 0.25)`
})

/* ---- one unwind and rewind, in seconds ---- */
const OUT = 1.1
const STAND = 0.45
const IN = 1.5
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

let raf = 0
function play() {
  if (raf || !playing.value) return
  const from = performance.now()
  const step = (now: number) => {
    const t = Math.max(0, now - from) / 1000
    if (t < OUT) wound.value = 1 - ease(t / OUT)
    else if (t < OUT + STAND) wound.value = 0
    else wound.value = ease(Math.min(1, (t - OUT - STAND) / IN))
    raf = t < OUT + STAND + IN ? requestAnimationFrame(step) : 0
  }
  raf = requestAnimationFrame(step)
}

const root = useTemplateRef<SVGSVGElement>('root')
let piece: Element | null = null
let seen: IntersectionObserver | undefined
onMounted(() => {
  piece = root.value!.closest('a')
  if (matchMedia('(hover: hover)').matches) piece?.addEventListener('pointerenter', play)
  else {
    seen = new IntersectionObserver((e) => e.at(-1)!.isIntersecting && play(), { threshold: 0.7 })
    seen.observe(root.value!)
  }
  piece?.addEventListener('focus', play)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  seen?.disconnect()
  piece?.removeEventListener('pointerenter', play)
  piece?.removeEventListener('focus', play)
})
</script>

<template>
  <svg ref="root" class="brew" viewBox="-10 0 500 450" aria-hidden="true">
    <g transform="translate(0 14)" :fill="INK">
      <g transform="translate(96.5 284.5) scale(-0.25 0.25)">
        <path v-for="d in GOOSE_LEGS" :key="d" :d="d" :fill="ORANGE" />
        <path :d="GOOSE_BODY" fill-rule="evenodd" />
        <path :d="GOOSE_WING" :fill="PINK" />
        <path v-for="d in GOOSE_FEATHERS" :key="d" :d="d" />
      </g>
      <path
        d="M150 210.7L161.8 210.7C162.2 245 167.4 268 165.4 292C162.5 314 151 328 128 338.2L126 290Z"
      />
      <path
        :d="neck"
        fill="none"
        :stroke="INK"
        stroke-width="36"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g :transform="head">
        <path :d="GOOSE_HOLD.head" />
        <path :d="GOOSE_HOLD.mouth" />
        <path :d="GOOSE_FACE.lower" :fill="ORANGE" transform="rotate(-16.12 -62 11)" />
        <g transform="translate(-163.9 40.5) rotate(-6) scale(0.7)">
          <path :d="GOOSE_HOLD.bean" />
          <path
            :d="GOOSE_HOLD.cut"
            :fill="PINK"
            :stroke="PINK"
            stroke-width="7"
            stroke-linejoin="round"
          />
        </g>
        <g transform="rotate(6.2 -62 11)">
          <path :d="GOOSE_FACE.upper" :fill="ORANGE" />
          <path :d="GOOSE_FACE.nostril" />
        </g>
        <g class="eye">
          <path :d="GOOSE_FACE.eye" :fill="PINK" />
          <path :d="GOOSE_FACE.pupil" />
        </g>
        <path
          class="shut"
          d="M-42 -26C-32 -14 -12 -14 -2 -26"
          fill="none"
          :stroke="PINK"
          stroke-width="11"
          stroke-linecap="round"
        />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.brew {
  display: block;
  width: 100%;
  height: 100%;
  background: #f7c8c0;
}
.shut {
  opacity: 0;
  animation: shut 8s step-end infinite;
}
.eye {
  animation: eye 8s step-end infinite;
}
@keyframes eye {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
  51.8% {
    opacity: 1;
  }
}
@keyframes shut {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  51.8% {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .eye,
  .shut {
    animation: none;
  }
}
</style>
