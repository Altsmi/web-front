<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import { designProjects, findDesign, thumbOf, type DesignProject } from '@/data/designProjects'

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
  return p.cover ? [{ src: p.cover, alt: p.title }, ...p.images] : p.images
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

function flyOut(slug: string) {
  const b = big.value
  const src = sourceOf(slug)
  if (!b || !src || still()) return
  b.style.transition = 'none'
  b.style.transform = 'none'
  b.style.opacity = '1'
  b.style.transform = overSource(src)
  void b.offsetWidth
  b.style.transition = ''
  b.style.transform = ''
  b.style.opacity = ''
}

/**
 * Closing, the reverse of opening: fly back above its sleeve at one even scale.
 * If another print of the set is on top, it's dealt aside on the way,
 * so the one that goes back in is the sleeve's own print.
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
  let copy: Leaving | null = null
  if (index.value !== 0) {
    copy = copyOf(b, 1, true)
    if (copy) leaving.value.push(copy)
    const first = images.value[0]
    index.value = 0
    const r = first && shapeOf(first.src, src.querySelector('img'))
    if (r) ar.value = r
  }
  b.style.transition = 'none'
  b.style.transform = 'rotate(-1.2deg)'
  b.style.opacity = '1'
  await nextTick()
  const to = overSource(src)
  const c = copy && root.value?.querySelector<HTMLElement>(`.lv[data-id="${copy.id}"]`)
  let away = ''
  if (c) {
    c.style.transform = 'rotate(-1.2deg)'
    // Dealt off to the side about half way home.
    away = overSource(src, c).replace(/^translate\(([-\d.]+)px, ([-\d.]+)px\)/, (_, x, y) => {
      return `translate(${Number(x) * 0.5 + 180}px, ${Number(y) * 0.5 - 40}px)`
    })
  }
  void b.offsetWidth
  b.style.transition = 'transform 0.5s var(--ease), opacity 0.2s 0.32s ease-in'
  b.style.transform = to
  b.style.opacity = '0'
  if (c) {
    c.style.transition = 'transform 0.45s var(--ease), opacity 0.25s 0.15s ease-in'
    c.style.transform = away + ' rotate(9deg)'
    c.style.opacity = '0'
  }
  window.setTimeout(() => {
    leaving.value = []
    if (props.slug) return
    b.style.transition = 'none'
    b.style.transform = ''
    b.style.opacity = ''
    void b.offsetWidth
    b.style.transition = ''
  }, 560)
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
const move = (e: PointerEvent) => {
  const b = big.value
  if (sx === null || !b || still()) return
  const k = root.value!.getBoundingClientRect().width / root.value!.offsetWidth || 1
  dragX = (e.clientX - sx) / k
  if (Math.abs(dragX) < 6) return
  b.style.transition = 'none'
  b.style.transform = `translateX(${dragX}px) rotate(${-1.2 + dragX / 60}deg)`
}
const up = (e: PointerEvent) => {
  if (sx === null) return
  const dx = e.clientX - sx
  sx = null
  swiped = Math.abs(dx) > 40
  const b = big.value
  if (swiped) {
    // The copy takes over from where it was let go; the next print is already underneath.
    step(dx < 0 ? 1 : -1)
    if (b) {
      b.style.transition = 'none'
      b.style.transform = ''
      void b.offsetWidth
      b.style.transition = ''
    }
  } else if (b && dragX) {
    b.style.transition = ''
    b.style.transform = ''
  }
  dragX = 0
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
    :class="{ on }"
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
