<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { edgeOf, fitTo, ratio } from '../layout'
import { allWork, type WorkTile } from '../work'
import BrewTile from './BrewTile.vue'
import NinoxTile from './NinoxTile.vue'
import NotTellingTile from './NotTellingTile.vue'
import SoonTile from './SoonTile.vue'
import WebbieTile from './WebbieTile.vue'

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
  props.filter === 'all' ? allWork : allWork.filter((p) => p.kind === props.filter),
)

const layout = computed(() => {
  const { cols: COLX, tw: TW, h: BOX, w: MW } = props.box
  const items = list.value.map((it) => ({ it, h: it.soon ? TW : Math.round(TW / ratio(it.thumb)) }))
  const c: (typeof items)[] = COLX.map(() => [])
  const hh = COLX.map(() => 0)
  items.forEach((o) => {
    const k = hh.indexOf(Math.min(...hh))
    c[k]!.push(o)
    hh[k]! += o.h + GAP
  })
  const moving = Math.max(...hh) - GAP > BOX
  const cols: Col[] = []
  const ready = items.filter((o) => !o.it.soon)
  const soon = items.filter((o) => o.it.soon)
  // a tile on the page's rows (124 + a 24 gutter). The box ends on a row line on every screen, so
  // rows are counted up from its bottom edge.
  const put = (it: WorkTile, col: number, span: number, row: number, rows: number) => {
    const left = COLX[col]!
    const w = COLX[col + span - 1]! + TW - left
    const y = BOX + GAP - (4 - row) * 148
    cols.push({ left, w, period: 0, tiles: [{ it, x: 0, y, w, h: rows * 148 - GAP }] })
  }
  if (props.filter === 'case' && ready.length === 4 && !soon.length) {
    // a square and a wide case, then the same pair turned around
    const [a, b, w, n] = ready.map((o) => o.it) as [WorkTile, WorkTile, WorkTile, WorkTile]
    const last = COLX.length - 1
    put(a, 0, 1, 0, 2)
    put(b, 1, last, 0, 2)
    put(n, 0, last, 2, 2)
    put(w, last, 1, 2, 2)
  } else if (props.filter === 'case' && ready.length === 3 && !soon.length) {
    const [a, b, n] = ready.map((o) => o.it) as [WorkTile, WorkTile, WorkTile]
    // the first case keeps its square shape, the second fills the rest of its row, the third runs
    // the full width below
    put(a, 0, 1, 0, 2)
    put(b, 1, COLX.length - 1, 0, 2)
    put(n, 0, COLX.length, 2, 2)
  } else if (!moving && ready.length === 3 && soon.length === 2) {
    // three finished cases and two coming soon
    const [a, b, n] = ready as [(typeof items)[0], (typeof items)[0], (typeof items)[0]]
    const [s, r] = soon as [(typeof items)[0], (typeof items)[0]]
    if (COLX.length > 2) {
      put(a.it, 0, 1, 0, 2)
      put(n.it, 1, 2, 0, 2)
      put(b.it, 0, 1, 2, 2)
      put(r.it, 1, 1, 2, 2)
      put(s.it, 2, 1, 2, 2)
    } else {
      put(a.it, 0, 1, 0, 2)
      put(n.it, 1, 1, 0, 2)
      put(b.it, 0, 1, 2, 2)
      put(r.it, 1, 1, 2, 1)
      put(s.it, 1, 1, 3, 1)
    }
  } else if (moving) {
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
    // one piece: centred. two: the first at top left, the other at bottom right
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
      else if (COLX.length > 2 && h1 + GAP + b.h > BOX) {
        // no room under a big first piece: it takes one column, the other the two next to it
        const w2 = 2 * TW + GAP
        const h2 = Math.round((w2 * b.h) / TW)
        cols.push({ left: 0, w: TW, period: 0, tiles: [{ it: a.it, x: 0, y: 0, w: TW, h: a.h }] })
        cols.push({
          left: COLX[1]!,
          w: w2,
          period: 0,
          tiles: [{ it: b.it, x: 0, y: BOX - h2, w: w2, h: h2 }],
        })
      } else {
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
  return { moving: cols.some((k) => k.period > 0), cols }
})

/* ---- drift ---- */
const colEls = ref<HTMLElement[]>([])
let offs: number[] = []
let cq: number[] = []
function place(k: number) {
  const e = colEls.value[k]
  const p = layout.value.cols[k]?.period
  if (!e || !p) return
  e.style.transform = `translateY(${-(((offs[k]! % p) + p) % p)}px)`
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
  // refs of columns that are gone are null
  colEls.value.forEach((e) => e && (e.style.transform = ''))
}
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
  if (t.to) router.push(t.to)
}
</script>

<template>
  <div
    class="mos"
    :class="{ still: !running, hold: !layout.moving }"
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
      <!-- a case's name sits in the gutter under its tile, so nothing lies on the picture -->
      <template v-for="(t, i) in col.tiles" :key="i">
        <span
          v-if="t.it.what"
          class="under"
          aria-hidden="true"
          :style="{ top: t.y + t.h + 'px', width: t.w + 'px' }"
          ><b>{{ t.it.title }}</b
          >{{ t.it.what }}</span
        >
        <component
          :is="t.it.to ? 'a' : 'div'"
          class="tile"
          :class="{ live: t.it.live, soon: t.it.soon }"
          :role="t.it.soon ? 'img' : undefined"
          :href="t.it.to"
          :style="{
            top: t.y + 'px',
            width: t.w + 'px',
            height: t.h + 'px',
            background: t.it.thumb && !t.it.live ? edgeOf(t.it.thumb) : undefined,
          }"
          :tabindex="col.period && t.y >= col.period ? -1 : undefined"
          :aria-hidden="col.period && t.y >= col.period ? 'true' : undefined"
          :aria-label="
            t.it.soon
              ? `${t.it.title}, coming soon`
              : `Open ${t.it.title}${t.it.what ? `, ${t.it.what}` : ''}`
          "
          @click.prevent="open(t.it)"
        >
          <BrewTile v-if="t.it.live === 'brew'" />
          <NinoxTile
            v-else-if="t.it.live === 'ninox'"
            :side="Math.min(t.w, t.h)"
            :running="running"
          />
          <NotTellingTile v-else-if="t.it.live === 'not-telling'" :wide="t.w > t.h * 1.2" />
          <WebbieTile v-else-if="t.it.live === 'webbie'" :running="running" />
          <SoonTile v-else-if="t.it.soon" :mark="t.it.soon" :wide="t.w > t.h * 1.2" />
          <img v-else :src="fitTo(t.it.thumb, t.w, t.h)" alt="" loading="lazy" decoding="async" />
          <span v-if="!t.it.what" class="g lab tag"
            ><span class="in">{{ t.it.title }}</span></span
          >
        </component>
      </template>
    </div>
  </div>
</template>
