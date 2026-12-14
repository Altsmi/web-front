<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import {
  designProjects,
  findDesign,
  largeOf,
  thumbOf,
  type DesignProject,
} from '@/data/designProjects'

/**
 * A creative project lifted off the board: the print on the left, caption card on the right.
 * The print flies out of its spot on the collage and back into it when closed.
 * Its paper takes the shape of each image, and it can be turned over to read a note.
 */
const props = defineProps<{ slug: string | null }>()
const emit = defineEmits<{ close: []; go: [slug: string] }>()

const shown = ref<DesignProject | undefined>(findDesign(props.slug ?? undefined))
const index = ref(0)
const closeBtn = ref<HTMLButtonElement>()
const img = ref<HTMLImageElement>()
const root = ref<HTMLDivElement>()
const big = ref<HTMLElement>()
const turned = ref(false)
/** Width / height of the image on show. The paper sizes itself from it in CSS. */
const ar = ref(0.8)

const on = computed(() => !!props.slug)
const images = computed(() => {
  const p = shown.value
  if (!p) return []
  const all = p.cover ? [{ src: p.cover, alt: p.title }, ...p.images] : p.images
  return all.map((im) => ({ ...im, src: largeOf(im.src) }))
})
const image = computed(() => images.value[index.value])
const multi = computed(() => images.value.length > 1)
const note = computed(
  () => shown.value?.note ?? '[One or two lines about the idea behind this piece]',
)

interface Leaving {
  id: number
  src: string
  caption: string
  style: Record<string, string>
  /** Which way it slides off: -1 left, 1 right. */
  dir: number
  /** Dealt aside on the way home, while the cover print goes back into its sleeve. */
  home?: boolean
}
/**
 * Prints being shuffled: each slides out to the side and tucks under the pile,
 * showing the next one, already at its own size, underneath. Several can be moving at once.
 */
const leaving = ref<Leaving[]>([])
let leavingId = 0

/** Width / height of every image we've already loaded, so the paper can size itself at once. */
const sizes = new Map<string, number>()

/** Best guess at an image's shape before it loads: its own size, else its small preview's. */
function shapeOf(src: string, fallback?: HTMLImageElement | null) {
  const known = sizes.get(src)
  if (known) return known
  const t =
    root.value?.querySelector<HTMLImageElement>(`.thumbs img[src="${CSS.escape(thumbOf(src))}"]`) ??
    fallback
  return t?.naturalWidth ? t.naturalWidth / t.naturalHeight : undefined
}

/** A copy of the print on show, at its place in the row. */
function copyOf(b: HTMLElement, dir: number, home = false): Leaving | null {
  const from = image.value
  if (!from) return null
  return {
    id: ++leavingId,
    src: from.src,
    caption: captionOf(from),
    style: {
      left: `${b.offsetLeft}px`,
      top: `${b.offsetTop}px`,
      width: `${b.offsetWidth}px`,
      height: `${b.offsetHeight}px`,
      '--dx': `${dragX}px`,
      ...(home ? { opacity: '1', transform: 'rotate(-1.2deg)', transition: 'none' } : {}),
    },
    dir,
    home,
  }
}

const swap = (fn: () => void, dir = 1) => {
  turned.value = false
  const b = big.value
  const copy = b && !still() ? copyOf(b, dir) : null
  if (copy) {
    leaving.value.push(copy)
    const id = leavingId
    window.setTimeout(() => {
      leaving.value = leaving.value.filter((l) => l.id !== id)
    }, 800)
  }
  fn()
}

function loaded() {
  const el = img.value
  if (!el?.naturalWidth) return
  const r = el.naturalWidth / el.naturalHeight
  if (image.value) sizes.set(image.value.src, r)
  ar.value = r
}

const captionOf = (im: { caption?: string } | undefined) => im?.caption || shown.value?.title || ''

/** The print on the collage that this project was lifted from. */
const sourceOf = (slug: string) =>
  document.querySelector<HTMLElement>(`.print[data-slug="${CSS.escape(slug)}"]`)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A transform that puts the big print exactly over its spot on the collage. */
function overSource(src: HTMLElement, b = big.value!) {
  const k = root.value!.getBoundingClientRect().width / root.value!.offsetWidth || 1
  const d = b.getBoundingClientRect()
  const s = src.getBoundingClientRect()
  const dx = (s.left + s.width / 2 - (d.left + d.width / 2)) / k
  const dy = (s.top + s.height / 2 - (d.top + d.height / 2)) / k
  // One scale for both sides, so the print never looks squashed on the way.
  const sc = Math.min(src.offsetWidth / b.offsetWidth, src.offsetHeight / b.offsetHeight)
  const r = getComputedStyle(src).rotate
  return `translate(${dx}px, ${dy}px) rotate(${r === 'none' ? '0deg' : r}) scale(${sc})`
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))

async function warmSet(slug: string) {
  for (const x of images.value.slice(1)) {
    if (props.slug !== slug) return
    const i = new Image()
    i.src = x.src
    await i.decode().catch(() => {})
  }
}

/** True until the opening flight starts: the caption card waits for it. */
const flying = ref(false)

/** Opening: start over the print in its sleeve, then fly out once the big image is ready. */
async function flyOut(slug: string) {
  const b = big.value
  const src = sourceOf(slug)
  if (!b || !src || still()) return
  b.style.transition = 'none'
  b.style.transform = 'none'
  b.style.opacity = '1'
  b.style.transform = overSource(src)
  flying.value = true
  // Don't start the flight while the image is still decoding: those frames would be dropped.
  const im = img.value
  if (im && !im.complete) await Promise.race([im.decode().catch(() => {}), wait(160)])
  await frame()
  flying.value = false
  if (props.slug !== slug) return
  void b.offsetWidth
  // An even curve: the default one front-loads the move, so it reads as a jump.
  b.style.transition = 'transform 0.55s cubic-bezier(0.45, 0, 0.2, 1)'
  b.style.transform = ''
  b.style.opacity = ''
  window.setTimeout(() => {
    if (props.slug !== slug) return
    b.style.transition = ''
    // Once it has landed, get the rest of the set ready one by one, so a drag shows the
    // next print and decoding never competes with the flight.
    void warmSet(slug)
  }, 580)
}

/** The parts of an overSource() transform, to stop part way. */
function parts(t: string) {
  const n = t.match(/[-\d.]+/g)?.map(Number) ?? []
  return { x: n[0] ?? 0, y: n[1] ?? 0, s: n[n.length - 1] ?? 1 }
}

/**
 * Closing, the reverse of opening: fly back above its sleeve at one even scale.
 * If another print of the set is on top, half way home it's shuffled under
 * and the sleeve's own print carries on into the sleeve.
 */
async function flyHome(slug: string) {
  const b = big.value
  const src = sourceOf(slug)
  leaving.value = []
  turned.value = false
  if (!b || !src || still()) {
    index.value = 0
    return
  }
  const reset = () => {
    leaving.value = []
    if (props.slug) return
    b.style.transition = 'none'
    b.style.transform = ''
    b.style.opacity = ''
    b.style.zIndex = ''
    void b.offsetWidth
    b.style.transition = ''
  }
  b.style.transition = 'none'
  b.style.transform = 'rotate(-1.2deg)'
  b.style.opacity = '1'
  b.style.zIndex = '3'
  const to = overSource(src)

  if (index.value === 0) {
    void b.offsetWidth
    b.style.transition = 'transform 0.48s var(--ease), opacity 0.06s 0.44s linear'
    b.style.transform = to
    b.style.opacity = '0'
    window.setTimeout(reset, 520)
    return
  }

  // First half: the print on show heads for the sleeve.
  const t = parts(to)
  const mid = { x: t.x / 2, y: t.y / 2, s: (1 + t.s) / 2 }
  const midT = (s: number) => `translate(${mid.x}px, ${mid.y}px) rotate(-1.2deg) scale(${s})`
  void b.offsetWidth
  b.style.transition = 'transform 0.22s cubic-bezier(0.4, 0, 1, 1)'
  b.style.transform = midT(mid.s)
  await wait(220)
  if (props.slug) return

  // Half way: it's shuffled under, and the sleeve's own print carries on home.
  const copy = copyOf(b, 1, true)
  const oldW = b.offsetWidth
  if (copy) {
    copy.style.transform = midT(mid.s)
    copy.style.zIndex = '2'
    leaving.value.push(copy)
  }
  const first = images.value[0]
  index.value = 0
  const r = first && shapeOf(first.src, src.querySelector('img'))
  if (r) ar.value = r
  await nextTick()
  b.style.transition = 'none'
  b.style.transform = 'rotate(-1.2deg)'
  const to2 = overSource(src)
  b.style.transform = midT((mid.s * oldW) / b.offsetWidth)
  const c = copy && root.value?.querySelector<HTMLElement>(`.lv[data-id="${copy.id}"]`)
  void b.offsetWidth
  b.style.transition = 'transform 0.26s cubic-bezier(0, 0, 0.2, 1), opacity 0.06s 0.22s linear'
  b.style.transform = to2
  b.style.opacity = '0'
  if (c) {
    // It goes home too, tucked under the cover like the prints behind it in the sleeve.
    c.style.transition = 'none'
    c.style.transform = 'rotate(-1.2deg)'
    const p2 = parts(overSource(src, c))
    c.style.transform = midT(mid.s)
    void c.offsetWidth
    c.style.transition = 'transform 0.26s cubic-bezier(0, 0, 0.2, 1), opacity 0.06s 0.2s linear'
    c.style.transform = `translate(${p2.x + 4}px, ${p2.y - 6}px) rotate(1.6deg) scale(${p2.s})`
    c.style.opacity = '0'
  }
  window.setTimeout(reset, 300)
}

/** Load every image in a set up front, so stepping through it doesn't wait. */
const preload = () =>
  images.value.forEach((im) => {
    if (sizes.has(im.src)) return
    const i = new Image()
    i.decoding = 'async'
    i.onload = () => sizes.set(im.src, i.naturalWidth / i.naturalHeight)
    i.src = im.src
  })

watch(
  () => props.slug,
  async (slug, old) => {
    turned.value = false
    if (!slug) {
      if (old) flyHome(old)
      return
    }
    const apply = () => {
      shown.value = findDesign(slug)
      index.value = 0
      preload()
      const first = images.value[0]
      const r = first && shapeOf(first.src, sourceOf(slug)?.querySelector('img'))
      if (r) ar.value = r
    }
    if (old && shown.value?.slug !== slug) swap(apply, -lastStep)
    else {
      // Fresh open: the paper already has the print's shape, so it can fly straight out.
      apply()
      await nextTick()
      flyOut(slug)
    }
    await nextTick()
    closeBtn.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

let lastStep = 1
/** Within a set: next print. Single print: next project. */
function step(d: number) {
  const n = images.value.length
  if (n > 1) {
    swapTo((index.value + d + n) % n, d)
    return
  }
  lastStep = d
  const i = designProjects.findIndex((p) => p.slug === shown.value?.slug)
  const nextP = designProjects[(i + d + designProjects.length) % designProjects.length]
  if (nextP) emit('go', nextP.slug)
}

/** Show another print of the set, at its own shape straight away. */
function swapTo(i: number, d: number) {
  const next = images.value[i]
  swap(() => {
    index.value = i
    const r = next && shapeOf(next.src)
    if (r) ar.value = r
  }, -d)
}

function pick(i: number) {
  if (i !== index.value) swapTo(i, i > index.value ? 1 : -1)
}

// Swipe or drag the print left / right. It follows the finger, then is dealt off that way.
let sx: number | null = null
let swiped = false
let dragX = 0
const down = (e: PointerEvent) => {
  if (!(e.target as HTMLElement).closest('.big')) return
  sx = e.clientX
  swiped = false
  dragX = 0
}
/** The top print only: the pile under it stays put while it's dragged. */
/** The print waiting underneath while the top one is dragged aside. */
const peek = ref<{ src: string; caption: string; ar: number } | null>(null)
const leafOf = () => big.value?.querySelector<HTMLElement>('.leaf') ?? null
const move = (e: PointerEvent) => {
  const l = leafOf()
  if (sx === null || !l || still()) return
  const k = root.value!.getBoundingClientRect().width / root.value!.offsetWidth || 1
  dragX = (e.clientX - sx) / k
  if (Math.abs(dragX) < 6) return
  const n = images.value.length
  const under = n > 1 ? images.value[(index.value + (dragX < 0 ? 1 : -1) + n) % n] : undefined
  peek.value = under
    ? { src: under.src, caption: captionOf(under), ar: shapeOf(under.src) ?? ar.value }
    : null
  l.style.transition = 'none'
  l.style.translate = `${dragX}px 0`
  l.style.rotate = `${dragX / 60}deg`
}
const up = (e: PointerEvent) => {
  if (sx === null) return
  const dx = e.clientX - sx
  sx = null
  swiped = Math.abs(dx) > 40
  const l = leafOf()
  if (swiped) {
    // The copy takes over from where it was let go; the next print is already underneath.
    step(dx < 0 ? 1 : -1)
    if (l) {
      l.style.transition = 'none'
      l.style.translate = ''
      l.style.rotate = ''
      void l.offsetWidth
      l.style.transition = ''
    }
  } else if (l && dragX) {
    l.style.transition =
      'translate 0.3s var(--ease), rotate 0.3s var(--ease), transform 0.7s var(--ease)'
    l.style.translate = ''
    l.style.rotate = ''
    window.setTimeout(() => (l.style.transition = ''), 320)
  }
  dragX = 0
  // After a swipe the new print is already in place; otherwise wait for the spring-back.
  if (swiped) peek.value = null
  else window.setTimeout(() => (peek.value = null), 320)
}
/** Clicking the print turns it over, unless the click ended a swipe. */
const turn = () => {
  if (!swiped) turned.value = !turned.value
}

function onKey(e: KeyboardEvent) {
  if (!props.slug) return
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
</script>

<template>
  <div
    ref="root"
    class="lb"
    :class="{ on, flying }"
    role="dialog"
    aria-modal="true"
    :aria-label="shown?.title ?? 'Print'"
    :inert="!on"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="up"
  >
    <div class="dim" @click="emit('close')"></div>
    <button ref="closeBtn" type="button" class="ovx" @click="emit('close')">Close ×</button>
    <div class="lb-row">
      <figure
        ref="big"
        class="big"
        :class="{ pile: multi, turned }"
        :style="{ '--ar': ar }"
        @click="turn"
      >
        <div v-if="peek" class="fr nextp" :style="{ '--ar': peek.ar }" aria-hidden="true">
          <img :src="peek.src" alt="" draggable="false" />
          <figcaption>{{ peek.caption }}</figcaption>
        </div>
        <div class="leaf">
          <div class="fr" :aria-hidden="turned">
            <img
              v-if="image"
              :key="image.src"
              ref="img"
              :src="image.src"
              :alt="image.alt"
              :style="{ backgroundImage: `url(${thumbOf(image.src)})` }"
              draggable="false"
              @load="loaded"
              @error="loaded"
            />
            <figcaption>{{ captionOf(image) }}</figcaption>
          </div>
          <div class="bk" :aria-hidden="!turned">
            <b>{{ shown?.title }}</b>
            <p><PlaceholderText :text="note" /></p>
          </div>
        </div>
      </figure>
      <div
        v-for="l in leaving"
        :key="l.id"
        class="big lv"
        :class="{ l: l.dir < 0, home: l.home }"
        :data-id="l.id"
        :style="l.style"
        aria-hidden="true"
      >
        <div class="fr">
          <img :src="l.src" alt="" draggable="false" />
          <figcaption>{{ l.caption }}</figcaption>
        </div>
      </div>
      <div v-if="shown" class="cap">
        <h2>{{ shown.title }}</h2>
        <div class="kv">
          <span class="k">Tools</span><b>{{ shown.tools.join(', ') }}</b>
        </div>
        <p v-if="shown.description">{{ shown.description }}</p>
        <template v-if="multi">
          <span class="k">In this set</span>
          <div class="thumbs">
            <button
              v-for="(im, i) in images"
              :key="im.src"
              type="button"
              :class="{ on: i === index }"
              :aria-label="`Show print ${i + 1} of ${images.length}`"
              :aria-pressed="i === index"
              @click="pick(i)"
            >
              <img :src="thumbOf(im.src)" alt="" />
            </button>
          </div>
        </template>
        <button type="button" class="lnk turn" :aria-pressed="turned" @click="turned = !turned">
          {{ turned ? 'Turn back ↻' : 'Turn over ↻' }}
        </button>
        <div class="lbnav">
          <button type="button" class="lnk" @click="step(-1)">← Prev</button>
          <button type="button" class="lnk" @click="step(1)">Next →</button>
        </div>
      </div>
    </div>
  </div>
</template>
