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
  src: string
  caption: string
  style: Record<string, string>
  go: boolean
}
const leaving = ref<Leaving | null>(null)
let settle: (() => void) | null = null
let leaveTimer = 0
let lockAr = false

const swap = (fn: () => void, sameSet = false) => {
  turned.value = false
  const b = big.value
  if (!b || still() || !image.value) {
    fn()
    return
  }
  clearTimeout(leaveTimer)
  const mode = change.value === 'frame' && !sameSet ? 'fade' : change.value

  if (mode === 'deal' || mode === 'flip') {
    leaving.value = {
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
    fading.value = true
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
        if (leaving.value) leaving.value.go = true
        leaveTimer = window.setTimeout(() => (leaving.value = null), 700)
      })
    }
    void nextTick(() => {
      if (img.value?.complete) loaded()
    })
    return
  }

  // fade + frame: fade out first, then change.
  fading.value = true
  if (mode === 'fade') {
    b.style.transition = 'opacity 0.18s ease, transform 0.18s ease'
    b.style.opacity = '0'
    b.style.transform = 'rotate(-1.2deg) scale(0.96)'
  }
  window.setTimeout(() => {
    lockAr = mode === 'frame'
    fn()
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
    void nextTick(() => {
      if (img.value?.complete) loaded()
    })
  }, 180)
}

function loaded() {
  const el = img.value
  if (el?.naturalWidth && !lockAr) ar.value = el.naturalWidth / el.naturalHeight
  lockAr = false
  if (settle) {
    const run = settle
    settle = null
    big.value!.style.transition = 'none'
    void nextTick(run)
  } else fading.value = false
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
 * Closing: show the set's first image again (the one on the board), match the
 * paper to it, then fly back to the spot and hand over to the board print as it lands.
 */
function flyHome(slug: string) {
  const b = big.value
  const src = sourceOf(slug)
  settle = null
  leaving.value = null
  fading.value = false
  if (!b || !src || still()) return
  b.style.transition = 'none'
  b.style.opacity = '1'
  if (index.value !== 0) index.value = 0
  const thumb = src.querySelector('img')
  if (thumb?.naturalWidth) ar.value = thumb.naturalWidth / thumb.naturalHeight
  void nextTick(() => {
    b.style.transform = 'rotate(-1.2deg)'
    const to = overSource(src)
    void b.offsetWidth
    b.style.transition = 'transform 0.5s var(--ease), opacity 0.22s 0.3s ease-in'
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
  })
}

/** Load every image in a set up front, so stepping through it doesn't wait. */
const preload = () =>
  images.value.forEach((im) => {
    const i = new Image()
    i.decoding = 'async'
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
        v-if="leaving"
        class="big lv"
        :class="{ go: leaving.go, flip: change === 'flip' }"
        :style="leaving.style"
        aria-hidden="true"
      >
        <div class="fr">
          <img :src="leaving.src" alt="" draggable="false" />
          <figcaption>{{ leaving.caption }}</figcaption>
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
