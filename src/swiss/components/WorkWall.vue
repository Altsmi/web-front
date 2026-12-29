<script setup lang="ts">
/**
 * A wall of work: endless columns that drift upward. Each wall stops under the pointer and takes
 * the wheel, a drag or a finger on its own, so two walls next to each other scroll separately.
 */
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { WorkTile } from '../work'
import WorkPiece from './WorkPiece.vue'

export interface WallColumn {
  left: number
  items: { it: WorkTile; w: number; h: number }[]
}
const props = defineProps<{
  columns: WallColumn[]
  w: number
  h: number
  name: 'over' | 'under'
  label: string
  /** Also takes the wheel when the pointer is over neither wall. */
  main?: boolean
  /** False while something covers the home page. */
  running: boolean
}>()

const GAP = 24
/** Room for a name under its picture. */
const NAME = 24
/** Drift in px per second. */
const DRIFT = 30
const step = (i: { h: number }) => i.h + (props.name === 'under' ? NAME : 0) + GAP
/** Height of one pass through a column. */
const period = (c: WallColumn) => c.items.reduce((s, i) => s + step(i), 0)
const copies = (c: WallColumn) => Math.ceil(props.h / period(c)) + 1

const root = useTemplateRef<HTMLElement>('root')
const els = ref<HTMLElement[]>([])
let off: number[] = []
function move(d: number) {
  props.columns.forEach((c, k) => {
    const el = els.value[k]
    if (!el) return
    const p = period(c)
    off[k] = ((((off[k] ?? 0) + d) % p) + p) % p
    el.style.transform = `translateY(${-off[k]}px)`
  })
}
watch(
  () => props.columns,
  () => {
    off = []
    queued = 0
    move(0)
  },
  { flush: 'post' },
)

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let raf = 0
let last = 0
let speed = DRIFT
/** Wheel, flick and keyboard movement still to come: eased in over a few frames. */
let queued = 0
let held = false
let dragAt: number | null = null
function tick(t: number) {
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0
  last = t
  const goal = held || dragAt !== null || reduce.matches ? 0 : DRIFT
  speed += (goal - speed) * (1 - Math.exp(-dt * 2))
  const s = queued * (1 - Math.exp(-dt * 9))
  queued -= s
  if (props.running && (speed > 0.01 || Math.abs(s) > 0.01)) move(speed * dt + s)
  raf = requestAnimationFrame(tick)
}
function hold(on: boolean) {
  held = on
}

function onWheel(e: WheelEvent) {
  if (!props.running || e.ctrlKey) return
  const over = (e.target as Element).closest?.('.wall')
  if (over ? over !== root.value : !props.main) return
  e.preventDefault()
  queued += (e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY) * 0.9
}

/* ---- drag, by mouse or finger ---- */
let moved = 0
let flick = 0
let stamp = 0
const zoom = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1
function onDown(e: PointerEvent) {
  if (e.button !== 0) return
  dragAt = e.clientY
  stamp = e.timeStamp
  moved = flick = queued = 0
}
function onDrag(e: PointerEvent) {
  if (dragAt === null) return
  const d = (dragAt - e.clientY) / zoom()
  dragAt = e.clientY
  moved += Math.abs(d)
  move(d)
  flick = flick * 0.6 + (d / Math.max(1, e.timeStamp - stamp)) * 0.4
  stamp = e.timeStamp
}
function onUp(e: PointerEvent) {
  // a flick keeps going after the finger lifts
  if (dragAt !== null && moved > 6 && e.timeStamp - stamp < 80) queued += flick * 320
  dragAt = null
}
/** The end of a drag is not a click on the piece under it. */
function onClick(e: MouseEvent) {
  if (moved > 6) {
    e.preventDefault()
    e.stopPropagation()
  }
  moved = 0
}

/** A piece reached by keyboard comes fully into view. */
function onFocus(e: FocusEvent) {
  hold(true)
  const wall = root.value
  const piece = e.target as HTMLElement
  if (!wall || !piece.matches(':focus-visible')) return
  // the browser scrolls the box itself to show it: undo that, the columns do the moving
  wall.scrollTop = 0
  const k = els.value.indexOf(piece.parentElement as HTMLElement)
  if (k >= 0) queued = Math.max(0, piece.offsetTop - 12) - (off[k] ?? 0)
}

onMounted(() => {
  raf = requestAnimationFrame(tick)
  addEventListener('wheel', onWheel, { passive: false })
  addEventListener('pointermove', onDrag)
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  removeEventListener('wheel', onWheel)
  removeEventListener('pointermove', onDrag)
  removeEventListener('pointerup', onUp)
  removeEventListener('pointercancel', onUp)
})
</script>

<template>
  <div
    ref="root"
    class="wall"
    :class="{ still: !running }"
    :style="{ width: w + 'px', height: h + 'px' }"
    role="region"
    :aria-label="label"
    @pointerenter="hold(true)"
    @pointerleave="hold(false)"
    @pointerdown="onDown"
    @click.capture="onClick"
    @dragstart.prevent
    @focusin="onFocus"
    @focusout="hold(false)"
  >
    <div
      v-for="(c, k) in columns"
      :key="k"
      :ref="(el) => (els[k] = el as HTMLElement)"
      class="wcol"
      :style="{ left: c.left + 'px' }"
    >
      <template v-for="n in copies(c)" :key="n">
        <WorkPiece
          v-for="i in c.items"
          :key="i.it.slug"
          v-bind="i"
          :name="name"
          :repeat="n > 1"
          :running="running"
        />
      </template>
    </div>
  </div>
</template>
