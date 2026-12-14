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
const fading = ref(false)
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

/**
 * How the print changes when the image changes, so a new shape never looks stretched.
 * deal: the top print slides off and the next one settles up from underneath.
 * fade: the print fades out and the next one drops in at its own size.
 * frame: the paper keeps one size for the whole set; only the image changes.
 * flip: the top print turns away like a page, the next one is underneath.
 */
export type Change = 'deal' | 'fade' | 'frame' | 'flip'
const CHANGES: { id: Change; label: string }[] = [
  { id: 'deal', label: 'Deal off the stack' },
  { id: 'fade', label: 'Fade and drop in' },
  { id: 'frame', label: 'One frame per set' },
  { id: 'flip', label: 'Flip like a page' },
]
const PREVIEW_SWITCH = !!import.meta.env.VITE_PREVIEW_SWITCH
const change = ref<Change>(
  (PREVIEW_SWITCH && (localStorage.getItem('print-change') as Change)) || 'deal',
)
watch(change, (c) => localStorage.setItem('print-change', c))

interface Leaving {
  id: number
  src: string
  caption: string
  style: Record<string, string>
  go: boolean
}
/** Copies of prints on their way off the pile. Several can be in the air at once. */
const leaving = ref<Leaving[]>([])
let leavingId = 0
let settle: (() => void) | null = null
let lockAr = false
let fadeTimer = 0
let fadeWaiting: (() => void) | null = null

/** Width / height of every image we've already loaded, so the paper can size itself at once. */
const sizes = new Map<string, number>()

const swap = (fn: () => void, sameSet = false) => {
  turned.value = false
  const b = big.value
  // Still waiting for the last image: just aim at the new one, the animation already running carries on.
  if (fadeWaiting) {
    const prev = fadeWaiting
    fadeWaiting = () => {
      prev()
      fn()
    }
    return
  }
  if (!b || still() || !image.value || settle) {
    fn()
    if (b && settle) void nextTick(() => img.value?.complete && loaded())
    return
  }
  const mode = change.value === 'frame' && !sameSet ? 'fade' : change.value

  if (mode === 'deal' || mode === 'flip') {
    const copy: Leaving = {
      id: ++leavingId,
      src: image.value.src,
      caption: captionOf(image.value),
      style: {
        left: `${b.offsetLeft}px`,
        top: `${b.offsetTop}px`,
        width: `${b.offsetWidth}px`,
        height: `${b.offsetHeight}px`,
      },
      go: false,
    }
    leaving.value.push(copy)
    fn()
    settle = () => {
      // The real print is already at its new size underneath; let it rise into place.
      b.style.transform =
        mode === 'deal'
          ? 'translate(14px, 10px) rotate(1.8deg) scale(0.97)'
          : 'rotate(-1.2deg) scale(0.985)'
      fading.value = false
      void b.offsetWidth
      requestAnimationFrame(() => {
        b.style.transition = ''
        b.style.transform = ''
        const c = leaving.value.find((l) => l.id === copy.id)
        if (c) c.go = true
        window.setTimeout(() => {
          leaving.value = leaving.value.filter((l) => l.id !== copy.id)
        }, 700)
      })
    }
    const known = image.value && sizes.get(image.value.src)
    if (known) {
      // Size known: go now. The small preview shows until the full image arrives.
      ar.value = known
      runSettle()
    } else {
      fading.value = true
      void nextTick(() => img.value?.complete && loaded())
    }
    return
  }

  // fade + frame: fade out first, then change.
  fading.value = true
  if (mode === 'fade') {
    b.style.transition = 'opacity 0.18s ease, transform 0.18s ease'
    b.style.opacity = '0'
    b.style.transform = 'rotate(-1.2deg) scale(0.96)'
  }
  fadeWaiting = fn
  clearTimeout(fadeTimer)
  fadeTimer = window.setTimeout(() => {
    lockAr = mode === 'frame'
    const run = fadeWaiting
    fadeWaiting = null
    run?.()
    settle = () => {
      if (mode === 'fade') {
        b.style.transform = 'translateY(-18px) rotate(-1.2deg) scale(1.03)'
        b.style.opacity = '0'
        void b.offsetWidth
      }
      requestAnimationFrame(() => {
        b.style.transition = ''
        b.style.transform = ''
        b.style.opacity = ''
        fading.value = false
      })
    }
    void nextTick(() => img.value?.complete && loaded())
  }, 180)
}

function runSettle() {
  const run = settle
  settle = null
  if (!run) return
  big.value!.style.transition = 'none'
  void nextTick(run)
}

function loaded() {
  const el = img.value
  if (el?.naturalWidth) {
    const r = el.naturalWidth / el.naturalHeight
    sizes.set(image.value?.src ?? '', r)
    if (!lockAr) ar.value = r
  }
  lockAr = false
  if (settle) runSettle()
  else fading.value = false
}

const captionOf = (im: { caption?: string } | undefined) => im?.caption || shown.value?.title || ''

/** The print on the collage that this project was lifted from. */
const sourceOf = (slug: string) =>
  document.querySelector<HTMLElement>(`.print[data-slug="${CSS.escape(slug)}"]`)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A transform that puts the big print exactly over its spot on the collage. */
function overSource(src: HTMLElement) {
  const b = big.value!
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
 * Closing: fly back to the spot on the board at one even scale,
 * fading out as it lands while the board print fades back in.
 */
function flyHome(slug: string) {
  const b = big.value
  const src = sourceOf(slug)
  settle = null
  clearTimeout(fadeTimer)
  fadeWaiting = null
  leaving.value = []
  fading.value = false
  if (!b || !src || still()) return
  b.style.transition = 'none'
  b.style.transform = 'rotate(-1.2deg)'
  b.style.opacity = '1'
  const to = overSource(src)
  void b.offsetWidth
  b.style.transition = 'transform 0.5s var(--ease), opacity 0.25s 0.25s ease-in'
  b.style.transform = to
  b.style.opacity = '0'
  window.setTimeout(() => {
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
    }
    if (old && shown.value?.slug !== slug) swap(apply)
    else {
      // Fresh open: size the paper from the collage print so it can fly straight out.
      apply()
      const thumb = sourceOf(slug)?.querySelector('img')
      if (thumb?.naturalWidth) ar.value = thumb.naturalWidth / thumb.naturalHeight
      await nextTick()
      flyOut(slug)
    }
    await nextTick()
    closeBtn.value?.focus({ preventScroll: true })
  },
  { flush: 'post' },
)

/** Within a set: next print. Single print: next project. */
function step(d: number) {
  const n = images.value.length
  if (n > 1) {
    swap(() => (index.value = (index.value + d + n) % n), true)
    return
  }
  const i = designProjects.findIndex((p) => p.slug === shown.value?.slug)
  const nextP = designProjects[(i + d + designProjects.length) % designProjects.length]
  if (nextP) emit('go', nextP.slug)
}

function pick(i: number) {
  if (i !== index.value) swap(() => (index.value = i), true)
}

// Swipe left / right on touch screens.
let sx: number | null = null
let swiped = false
const down = (e: PointerEvent) => {
  sx = e.clientX
  swiped = false
}
const up = (e: PointerEvent) => {
  if (sx === null) return
  const dx = e.clientX - sx
  sx = null
  swiped = Math.abs(dx) > 40
  if (swiped) step(dx < 0 ? 1 : -1)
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
    @pointerup="up"
  >
    <div class="dim" @click="emit('close')"></div>
    <button ref="closeBtn" type="button" class="ovx" @click="emit('close')">Close ×</button>
    <div v-if="PREVIEW_SWITCH" class="chg" role="group" aria-label="Preview: how the print changes">
      <span>Change:</span>
      <button
        v-for="c in CHANGES"
        :key="c.id"
        type="button"
        :aria-pressed="change === c.id"
        @click="change = c.id"
      >
        {{ c.label }}
      </button>
    </div>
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
              ref="img"
              :src="image.src"
              :alt="image.alt"
              :class="{ fading }"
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
        :class="{ go: l.go, flip: change === 'flip' }"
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
