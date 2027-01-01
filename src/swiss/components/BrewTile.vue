<script setup lang="ts">
/**
 * Brew's tile on the home page, drawn like the POUR poster: the goose's neck makes one big open loop.
 * It rests like that and blinks every 8 seconds. Under the pointer the neck winds on into a spiral,
 * then opens back to the loop; it always finishes. Touch screens have no hover, so there it plays
 * once each time the tile comes into view.
 * The still version is public/projects/brew-goose/brew-tile-pour.webp.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { GOOSE_FACE, GOOSE_FEATHERS, GOOSE_HOLD, GOOSE_LEGS, GOOSE_WING } from '../brewGoose'
import { POUR_BODY, POUR_DOTS, POUR_SKIN, POUR_WORD } from '../brewPour'
import { playing } from '../playback'

const INK = '#17130D'
const ORANGE = '#EC5D3D'
const GROUND = '#FDFAEE'
const skin = useId()

/* ---- the neck: straight up from the body, then a spiral that closes in ---- */
const NECK_X = 88
const CX = 380
const CY = 345
const R0 = 292
/** How much closer to the centre the line gets with each radian. */
const CLOSE = 222 / (4 * Math.PI)
/** Angle of the open loop and of the full spiral. */
const LOOP = Math.PI * 1.9
const SPIRAL = Math.PI * 4
/** Curves in the neck line. */
const CURVES = 16
const lengthAt = (angle: number) => R0 * angle - (CLOSE * angle * angle) / 2
/** 0 is the open loop, 1 the spiral, measured along the neck so it moves evenly. */
const wound = ref(0)
const angle = computed(() => {
  const long = lengthAt(LOOP) + (lengthAt(SPIRAL) - lengthAt(LOOP)) * wound.value
  return (R0 - Math.sqrt(R0 * R0 - 2 * CLOSE * long)) / CLOSE
})

/** A point on the spiral and the way it is heading there. */
function at(angle: number) {
  const a = Math.PI + angle
  const r = R0 - CLOSE * angle
  const [c, n] = [Math.cos(a), Math.sin(a)]
  return [CX + r * c, CY + r * n, -CLOSE * c - r * n, -CLOSE * n + r * c] as const
}
const neck = computed(() => {
  const step = angle.value / CURVES
  const f = (v: number) => v.toFixed(2)
  let [x, y, vx, vy] = at(0)
  let d = `M${NECK_X} 690L${x} ${y}`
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
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)}) translate(0 -10) scale(-0.46 0.46)`
})

/* ---- one wind and unwind, in seconds ---- */
const IN = 2.2
const HOLD = 0.4
const OUT = 2.2
/** Starts and stops without a jerk. */
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

let raf = 0
function play() {
  if (raf || !playing.value) return
  const from = performance.now()
  const step = (now: number) => {
    const t = Math.max(0, now - from) / 1000
    if (t < IN) wound.value = ease(t / IN)
    else if (t < IN + HOLD) wound.value = 1
    else wound.value = 1 - ease(Math.min(1, (t - IN - HOLD) / OUT))
    raf = t < IN + HOLD + OUT ? requestAnimationFrame(step) : 0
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
  <svg ref="root" class="brew" viewBox="-215 25 1310 960" aria-hidden="true">
    <clipPath :id="skin"><path :d="POUR_SKIN" /></clipPath>
    <g :fill="INK">
      <g transform="translate(183 770) scale(0.5)">
        <path v-for="d in GOOSE_LEGS" :key="d" :d="d" :fill="ORANGE" />
        <path :d="POUR_BODY" fill-rule="evenodd" />
        <path :d="POUR_DOTS" :fill="ORANGE" :clip-path="`url(#${skin})`" />
        <path :d="GOOSE_WING" :fill="GROUND" />
        <path v-for="d in GOOSE_FEATHERS" :key="d" :d="d" />
      </g>
      <!-- lets the neck widen softly into the body -->
      <path d="M53 590C53 660 47 700 46.8 756L100 756L126 685C124 672 123 640 123 590Z" />
      <path
        :d="neck"
        fill="none"
        :stroke="INK"
        stroke-width="70"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g :transform="head">
        <path :d="GOOSE_HOLD.head" />
        <path :d="GOOSE_FACE.shut" />
        <path :d="GOOSE_FACE.lower" :fill="ORANGE" />
        <path :d="GOOSE_FACE.upper" :fill="ORANGE" />
        <path :d="GOOSE_FACE.nostril" />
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
      <path :d="POUR_WORD" transform="translate(372 953) scale(0.63)" />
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
/* on small tiles the name label is as tall as the feet, so the drawing sits above it */
@media (max-width: 899px) {
  .brew {
    box-sizing: border-box;
    padding-bottom: 26px;
  }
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
