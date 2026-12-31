<script setup lang="ts">
/**
 * Brew's tile on the home page: the goose with its neck wound up like a pour, a bean in its beak.
 * It rests wound up and blinks every 8 seconds. Under the pointer the neck unwinds until the goose
 * stands up straight, then winds itself up again; it always finishes. Touch screens have no hover, so
 * there it plays once each time the tile comes into view.
 * The still version is public/projects/brew-goose/brew-tile-light.webp.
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
const GROUND = '#FDFAEE'

/* ---- the neck: straight up from the body, then two turns that close in ---- */
const NECK_X = 144
const TURNS = Math.PI * 4
const R0 = 145
const CLOSE = 110
const CX = 289
const CY = 165
/** Curves in the neck line, one for each eighth of a turn. */
const CURVES = 16
/** How much of the neck is wound, 0 (straight) to 1, measured along the neck so it moves evenly. */
const wound = ref(1)
const angle = computed(() => {
  const long = R0 - CLOSE / 2
  const q = (R0 - Math.sqrt(R0 * R0 - 2 * CLOSE * long * wound.value)) / CLOSE
  return q * TURNS
})

/** A point on the spiral and the way it is heading there. */
function at(angle: number) {
  const a = Math.PI + angle
  const r = R0 - (angle / TURNS) * CLOSE
  const k = CLOSE / TURNS
  const [c, n] = [Math.cos(a), Math.sin(a)]
  return [CX + r * c, CY + r * n, -k * c - r * n, -k * n + r * c] as const
}
const neck = computed(() => {
  const step = angle.value / CURVES
  const f = (v: number) => v.toFixed(2)
  let [x, y, vx, vy] = at(0)
  let d = `M${NECK_X} 260L${x} ${y}`
  for (let i = 1; i <= CURVES; i++) {
    const [x2, y2, wx, wy] = at(step * i)
    const k = step / 3
    d += `C${f(x + vx * k)} ${f(y + vy * k)} ${f(x2 - wx * k)} ${f(y2 - wy * k)} ${f(x2)} ${f(y2)}`
    ;[x, y, vx, vy] = [x2, y2, wx, wy]
  }
  return d
})
const head = computed(() => {
  const [x, y, vx, vy] = at(angle.value)
  const turn = (Math.atan2(vy, vx) * 180) / Math.PI + 90
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) translate(0 -5) scale(-0.25 0.25)`
})

/* ---- one unwind and rewind, in seconds ---- */
const OUT = 1.7
const STAND = 0.5
const IN = 2
/** Starts and stops without a jerk. */
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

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
  <svg ref="root" class="brew" viewBox="-24 -15 500 450" aria-hidden="true">
    <g transform="translate(0 14)" :fill="INK">
      <g transform="translate(96.5 284.5) scale(-0.25 0.25)">
        <path v-for="d in GOOSE_LEGS" :key="d" :d="d" :fill="ORANGE" />
        <path :d="GOOSE_BODY" fill-rule="evenodd" />
        <path :d="GOOSE_WING" :fill="GROUND" />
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
            :fill="GROUND"
            :stroke="GROUND"
            stroke-width="7"
            stroke-linejoin="round"
          />
        </g>
        <g transform="rotate(6.2 -62 11)">
          <path :d="GOOSE_FACE.upper" :fill="ORANGE" />
          <path :d="GOOSE_FACE.nostril" />
        </g>
        <g class="eye">
          <path :d="GOOSE_FACE.eye" :fill="GROUND" />
          <path :d="GOOSE_FACE.pupil" />
        </g>
        <path
          class="shut"
          d="M-42 -26C-32 -14 -12 -14 -2 -26"
          fill="none"
          :stroke="GROUND"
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
  background: #fdfaee;
}
.shut {
  opacity: 0;
  animation-name: shut;
  animation-duration: 8s;
  animation-iteration-count: infinite;
}
.eye {
  transform-box: fill-box;
  transform-origin: 50% 60%;
  animation-name: eye;
  animation-duration: 8s;
  animation-iteration-count: infinite;
}
/* the lid closes in a tenth of a second and opens a little slower */
@keyframes eye {
  0%,
  50% {
    opacity: 1;
    transform: scaleY(1);
  }
  51.2% {
    opacity: 1;
    transform: scaleY(0.2);
  }
  51.3%,
  52.2% {
    opacity: 0;
    transform: scaleY(0.2);
  }
  52.3% {
    opacity: 1;
    transform: scaleY(0.2);
  }
  54%,
  100% {
    opacity: 1;
    transform: scaleY(1);
  }
}
@keyframes shut {
  0%,
  51.1% {
    opacity: 0;
  }
  51.3%,
  52.2% {
    opacity: 1;
  }
  52.4%,
  100% {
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
