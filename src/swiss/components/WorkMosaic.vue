<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ratio } from '../layout'
import { allWork, type WorkTile } from '../work'

/**
 * All work as an endless masonry that drifts upward. Images are never cropped: each tile takes its
 * image's own shape. The drift eases to a stop under the pointer and picks up again after.
 * If a filter leaves few enough pieces to fit the box, they hold still instead.
 */
const props = defineProps<{
  box: { x: number; y: number; w: number; h: number; cols: number[]; tw: number }
  filter: string
  /** Wheel and touch move the work (desktop home, nothing open on top). */
  wheel: boolean
  /** False while something covers the home page. */
  running: boolean
}>()
const router = useRouter()
/** How pictures enter and leave at the box edges (preview: ?fx=ink|lay|dot|soft). */
const FX = [
  'ink',
  'lay',
  'dot',
  'soft',
  'fold',
  'tint',
  'focus',
  'light',
  'clear',
  'frost',
] as const
type Fx = (typeof FX)[number] | 'none'
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('fx') : null
const preview = !!q
const names: Record<string, string> = {
  none: 'Now',
  ink: 'Ink up',
  lay: 'Lay down',
  dot: 'Halftone in',
  soft: 'Soft edge',
  fold: 'Fold over',
  tint: 'Orange print',
  focus: 'Focus',
  light: 'Overexpose',
  clear: 'Clear plastic',
  frost: 'Frosted plastic',
}
const fx = ref<Fx>((FX as readonly string[]).includes(q ?? '') ? (q as Fx) : 'none')
/** Distance from the box edge over which the effect fades out. */
const ZONE = 220
const GAP = 24
const BASE = 30

interface Tile {
  it: WorkTile
  x: number
  y: number
  w: number
  h: number
}
interface Col {
  left: number
  w: number
  tiles: Tile[]
  /** Height of one pass through the column, for the endless loop. */
  period: number
}

const list = computed(() =>
  props.filter === 'all'
    ? allWork
    : allWork.filter((p) => (props.filter === 'ux' ? p.kind === 'ux' : p.kind !== 'ux')),
)

const layout = computed(() => {
  const { cols: COLX, tw: TW, h: BOX, w: MW } = props.box
  const items = list.value.map((it) => ({ it, h: Math.round(TW / ratio(it.thumb)) }))
  const c: (typeof items)[] = COLX.map(() => [])
  const hh = COLX.map(() => 0)
  items.forEach((o) => {
    const k = hh.indexOf(Math.min(...hh))
    c[k]!.push(o)
    hh[k]! += o.h + GAP
  })
  const moving = Math.max(...hh) - GAP > BOX
  const cols: Col[] = []
  if (moving) {
    c.forEach((col, k) => {
      const per = hh[k]!
      const tiles: Tile[] = []
      const reps = Math.ceil(BOX / per) + 1
      for (let r = 0; r < reps; r++) {
        let y = r * per
        col.forEach((o) => {
          tiles.push({ it: o.it, x: 0, y, w: TW, h: o.h })
          y += o.h + GAP
        })
      }
      cols.push({ left: COLX[k]!, w: TW, tiles, period: per })
    })
  } else if (items.length <= 2) {
    // one piece: centred. two: the first big at top left (2/3 wide), the other at bottom right
    const [a, b] = items
    if (a) {
      const W1 = MW > 600 ? 542 : Math.round(MW * 0.66)
      const h1 = Math.min(BOX, Math.round((W1 * a.h) / TW))
      if (!b)
        cols.push({
          left: (MW - W1) / 2,
          w: W1,
          period: 0,
          tiles: [{ it: a.it, x: 0, y: Math.round((BOX - h1) / 2), w: W1, h: h1 }],
        })
      else {
        const r2 = b.h / TW
        const h2 = Math.min(Math.round(W1 * r2), BOX - h1 - GAP)
        const w2 = Math.round(h2 / r2)
        cols.push({ left: 0, w: W1, period: 0, tiles: [{ it: a.it, x: 0, y: 0, w: W1, h: h1 }] })
        cols.push({
          left: MW - w2,
          w: w2,
          period: 0,
          tiles: [{ it: b.it, x: 0, y: BOX - h2, w: w2, h: h2 }],
        })
      }
    }
  } else {
    // a few pieces: spread evenly over the box
    const cc: (typeof items)[] = COLX.map(() => [])
    items.forEach((o, i) => cc[i % COLX.length]!.push(o))
    cc.forEach((col, j) => {
      const tot = col.reduce((s, o) => s + o.h, 0)
      const sp = (BOX - tot) / (col.length + 1)
      let y = sp
      const tiles: Tile[] = []
      col.forEach((o) => {
        tiles.push({ it: o.it, x: 0, y: Math.round(y), w: TW, h: o.h })
        y += o.h + sp
      })
      cols.push({ left: COLX[j]!, w: TW, tiles, period: 0 })
    })
  }
  return { moving, cols }
})

/* ---- drift ---- */
const colEls = ref<HTMLElement[]>([])
let offs: number[] = []
let cq: number[] = []
function place(k: number) {
  const e = colEls.value[k]
  const p = layout.value.cols[k]?.period
  if (!e || !p) return
  const sh = ((offs[k]! % p) + p) % p
  e.style.transform = `translateY(${-sh}px)`
  if (fx.value !== 'none') edges(e, sh)
}
/** Each tile gets --e: 0 well inside the box, 1 where it crosses the top or bottom edge. */
function edges(e: HTMLElement, sh: number) {
  const H = props.box.h
  for (const t of e.children as HTMLCollectionOf<HTMLElement>) {
    const y = t.offsetTop - sh
    const c = y + t.offsetHeight / 2
    if (y + t.offsetHeight < -40 || y > H + 40) continue
    const d = Math.min(c, H - c)
    const v = Math.max(0, Math.min(1, 1 - d / ZONE))
    t.style.setProperty('--e', (v * v).toFixed(3))
    t.style.setProperty('--s', c < H / 2 ? '1' : '-1')
  }
}
function move(d: number) {
  if (!layout.value.moving) return
  offs.forEach((_, k) => {
    offs[k]! += d
    place(k)
  })
}
function reset() {
  offs = layout.value.cols.map(() => 0)
  cq = layout.value.cols.map(() => 0)
  colEls.value.forEach((e) => {
    e.style.transform = ''
    for (const t of e.children as HTMLCollectionOf<HTMLElement>) {
      t.style.removeProperty('--e')
      t.style.removeProperty('--s')
    }
  })
  requestAnimationFrame(() => layout.value.moving && colEls.value.forEach((_, k) => place(k)))
}
watch(fx, reset)
watch(layout, reset)

let v = BASE
let wq = 0
let hov = false
let auto = true
let last = 0
let raf = 0
let autoT = 0
const reduce =
  typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null
function tick(t: number) {
  const dt = last ? Math.min(0.05, (t - last) / 1000) : 0
  last = t
  const tgt = hov || !auto || reduce?.matches ? 0 : BASE
  v += (tgt - v) * (1 - Math.exp(-dt * (tgt ? 1.2 : 2.2)))
  // wheel input is eased in over a few frames instead of jumping
  const ws = wq * (1 - Math.exp(-dt * 9))
  wq -= ws
  cq.forEach((q, k) => {
    if (Math.abs(q) > 0.05) {
      const st = q * (1 - Math.exp(-dt * 3))
      cq[k]! -= st
      offs[k]! += st
      place(k)
    }
  })
  if (props.running && (v > 0.01 || Math.abs(ws) > 0.01)) move(v * dt + ws)
  raf = requestAnimationFrame(tick)
}
function pause() {
  auto = false
  clearTimeout(autoT)
  autoT = window.setTimeout(() => (auto = true), 700)
}
function onWheel(e: WheelEvent) {
  if (!props.wheel || !props.running) return
  e.preventDefault()
  wq += (e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY) * 0.8
  pause()
}
let ty: number | null = null
function onTouchStart(e: TouchEvent) {
  ty = e.touches[0]?.clientY ?? null
}
function onTouchMove(e: TouchEvent) {
  if (!props.wheel || ty == null || !e.touches[0]) return
  const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1
  move((ty - e.touches[0].clientY) / z)
  ty = e.touches[0].clientY
  pause()
}
/** A tile cut by the box edge slowly comes fully into view under the pointer. */
function onOver(e: PointerEvent) {
  const t = (e.target as HTMLElement).closest<HTMLElement>('.tile')
  if (!t || !layout.value.moving) return
  const k = colEls.value.indexOf(t.parentElement as HTMLElement)
  const p = layout.value.cols[k]?.period
  if (k < 0 || !p) return
  const sh = ((offs[k]! % p) + p) % p
  const y = t.offsetTop - sh
  const h = t.offsetHeight
  let d = 0
  if (y < 0) d = y - 12
  else if (y + h > props.box.h) d = y + h - props.box.h + 12
  cq[k] = d
}
onMounted(() => {
  reset()
  raf = requestAnimationFrame(tick)
  addEventListener('wheel', onWheel, { passive: false })
  addEventListener('touchstart', onTouchStart, { passive: true })
  addEventListener('touchmove', onTouchMove, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(autoT)
  removeEventListener('wheel', onWheel)
  removeEventListener('touchstart', onTouchStart)
  removeEventListener('touchmove', onTouchMove)
})

function setHov(on: boolean) {
  hov = on
}
function open(t: WorkTile) {
  router.push(t.to)
}
</script>

<template>
  <div
    class="mos"
    :class="layout.moving && fx !== 'none' ? `fx-${fx}` : undefined"
    :style="{ left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' }"
    role="region"
    aria-label="All work"
    @pointerenter="setHov(true)"
    @pointerleave="setHov(false)"
    @pointerover="onOver"
  >
    <div
      v-for="(col, k) in layout.cols"
      :key="`${filter}-${k}`"
      :ref="(el) => (colEls[k] = el as HTMLElement)"
      class="mcol"
      :style="{ left: col.left + 'px', width: col.w + 'px' }"
    >
      <a
        v-for="(t, i) in col.tiles"
        :key="i"
        class="tile"
        :href="t.it.to"
        :style="{ top: t.y + 'px', width: t.w + 'px', height: t.h + 'px' }"
        :tabindex="col.period && t.y >= col.period ? -1 : undefined"
        :aria-hidden="col.period && t.y >= col.period ? 'true' : undefined"
        :aria-label="`Open ${t.it.title}`"
        @click.prevent="open(t.it)"
      >
        <img :src="t.it.thumb" alt="" loading="lazy" decoding="async" />
        <span class="g lab tag"
          ><span class="in">{{ t.it.title }}</span></span
        >
      </a>
    </div>
  </div>
  <div v-if="preview" class="fxpick" role="group" aria-label="Edge effect preview">
    <button
      v-for="f in ['none', ...FX]"
      :key="f"
      type="button"
      :aria-pressed="fx === f"
      @click="fx = f as Fx"
    >
      {{ names[f] }}
    </button>
  </div>
</template>
