<script setup lang="ts">
import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useLightbox, type LightboxImage } from '@/composables/useLightbox'

type Box = { left: number; top: number; width: number; height: number }

const { current, origin, getOriginEl, close } = useLightbox()
const closeButton = ref<HTMLButtonElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const flyerEl = ref<HTMLElement | null>(null)

/** What is on screen. Kept after close so the overlay can fade out while the image flies home. */
const visible = ref(false)
const snap = ref<LightboxImage | null>(null)
const flyer = ref<{ src: string; from: Box } | null>(null)
const flying = ref(false)
/** The close button fades in after the image has started moving. */
const textIn = ref(false)

let opener: HTMLElement | null = null
let flightId = 0
let textTimer = 0

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const px = (b: Box) => ({
  left: `${b.left}px`,
  top: `${b.top}px`,
  width: `${b.width}px`,
  height: `${b.height}px`,
})

/** Only the card's picture is hidden while it flies. The border stays, so nothing pops back. */
function cardImage(): HTMLElement | null {
  const el = getOriginEl() as HTMLElement | null
  return el?.querySelector<HTMLElement>('img') ?? el
}

/** Phone: the picture opens big and you swipe around it, instead of shrinking to fit the screen. */
const compact = ref(false)
// Pinch zoom (phone). s = scale, x/y = how far the picture is moved from the screen centre.
const zoom = reactive({ s: 1, x: 0, y: 0 })
const base = ref({ w: 0, h: 0 })
const view = ref<HTMLElement | null>(null)
const touched = ref(false)
const MAX_ZOOM = 5
const narrow = () => window.matchMedia('(max-width: 767px)').matches
const scrolls = () => !!snap.value?.tall || compact.value

const sizes = new Map<string, { w: number; h: number }>()

function naturalSize(src: string) {
  const known = sizes.get(src)
  if (known) return Promise.resolve(known)
  return new Promise<{ w: number; h: number } | null>((resolve) => {
    const image = new Image()
    image.onload = () =>
      void image
        .decode()
        .catch(() => {})
        .then(() => {
          const size = { w: image.naturalWidth, h: image.naturalHeight }
          sizes.set(src, size)
          resolve(size)
        })
    image.onerror = () => resolve(null)
    image.src = src
  })
}

/** Where the image sits inside the stage (contain fit). */
async function modalImageBox(): Promise<Box | null> {
  const src = snap.value?.src
  const area = stage.value?.getBoundingClientRect()
  if (!src || !area) return null
  const size = await naturalSize(src)
  if (!size) return null
  const k = Math.min(area.width / size.w, area.height / size.h)
  const width = size.w * k
  const height = size.h * k
  return {
    left: area.left + (area.width - width) / 2,
    top: area.top + (area.height - height) / 2,
    width,
    height,
  }
}

/**
 * One flight, done with transform + clip-path only (runs on the GPU, no layout).
 * The flyer sits at the big box. The small state is a scaled, clipped copy placed over the card.
 */
function flightFrames(big: Box, small: Box) {
  const s = Math.max(small.width / big.width, small.height / big.height)
  const dx = small.left + small.width / 2 - (big.left + big.width / 2)
  const dy = small.top + small.height / 2 - (big.top + big.height / 2)
  const iy = Math.max(0, (big.height - small.height / s) / 2)
  const ix = Math.max(0, (big.width - small.width / s) / 2)
  return {
    small: {
      transform: `translate(${dx}px, ${dy}px) scale(${s})`,
      clipPath: `inset(${iy}px ${ix}px)`,
    },
    big: { transform: 'none', clipPath: 'inset(0px 0px)' },
  }
}

async function flyBetween(big: Box, small: Box, src: string, grow: boolean, duration: number) {
  const f = flightFrames(big, small)
  flyer.value = { src, from: big }
  await nextTick()
  try {
    await flyerEl.value?.animate(grow ? [f.small, f.big] : [f.big, f.small], {
      duration,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      fill: 'forwards',
    }).finished
  } catch {
    /* cancelled by a newer flight */
  }
}

async function fadeOutFlyer() {
  try {
    await flyerEl.value?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 120,
      fill: 'forwards',
    }).finished
  } catch {
    /* cancelled */
  }
}

async function openFlight() {
  const id = ++flightId
  const from = origin.value
  origin.value = null
  // The card already has the image loaded: take its size now instead of loading it again.
  if (from?.natural && snap.value) sizes.set(snap.value.src, from.natural)
  const originEl = cardImage()
  textIn.value = false
  window.clearTimeout(textTimer)

  // Tall images (and every image on a phone) scroll inside the modal, so they only fade in.
  if (!from || reduced() || scrolls()) {
    textIn.value = true
    return
  }
  flying.value = true
  await nextTick()
  const to = await modalImageBox()
  if (id !== flightId) return
  if (!to) {
    flying.value = false
    textIn.value = true
    return
  }
  if (originEl) originEl.style.visibility = 'hidden'
  textTimer = window.setTimeout(() => (textIn.value = true), 150)
  await flyBetween(to, from.rect, snap.value?.src ?? from.src, true, 400)
  if (id !== flightId) return
  // Hand over: show the real image first, then fade the copy out on top of it.
  flying.value = false
  await nextTick()
  await fadeOutFlyer()
  if (id !== flightId) return
  flyer.value = null
}

async function closeFlight() {
  const id = ++flightId
  window.clearTimeout(textTimer)
  textIn.value = false
  const originEl = cardImage()
  const home = originEl?.isConnected ? originEl.getBoundingClientRect() : null
  const from = reduced() || scrolls() || !home || home.width === 0 ? null : await modalImageBox()
  const src = snap.value?.src

  if (!from || !home || !src) {
    visible.value = false
    flyer.value = null
    flying.value = false
    if (originEl) originEl.style.visibility = ''
    return
  }
  flying.value = true
  window.setTimeout(() => {
    if (id === flightId) visible.value = false
  }, 50)
  await flyBetween(
    from,
    { left: home.left, top: home.top, width: home.width, height: home.height },
    src,
    false,
    300,
  )
  if (id !== flightId) return
  // Hand over: show the real card picture first, then fade the copy out on top of it.
  if (originEl) originEl.style.visibility = ''
  await fadeOutFlyer()
  if (id !== flightId) return
  flyer.value = null
  flying.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

/** Phone: the whole picture fits the screen first. Full-page shots fit the width and start at the top. */
async function startZoom(value: LightboxImage) {
  touched.value = false
  zoom.s = 1
  zoom.x = zoom.y = 0
  base.value = { w: 0, h: 0 }
  const known = origin.value?.natural
  const size = known ?? (await naturalSize(value.src))
  await nextTick()
  const box = view.value
  if (!size || !box || snap.value !== value) return
  const cw = box.clientWidth
  const ch = box.clientHeight
  const k = value.tall ? (cw - 16) / size.w : Math.min((cw - 16) / size.w, (ch - 16) / size.h)
  base.value = { w: size.w * k, h: size.h * k }
  zoom.y = value.tall ? Math.max(0, (base.value.h - ch) / 2 + 72) : 0
  clampZoom()
}

function clampZoom() {
  const box = view.value
  if (!box) return
  zoom.s = Math.min(MAX_ZOOM, Math.max(1, zoom.s))
  const mx = Math.max(0, (base.value.w * zoom.s - box.clientWidth) / 2)
  const my = Math.max(0, (base.value.h * zoom.s - box.clientHeight) / 2)
  zoom.x = Math.min(mx, Math.max(-mx, zoom.x))
  zoom.y = Math.min(my, Math.max(-my, zoom.y))
}

/** Zoom to scale `s`, keeping the point (fx, fy) (from the screen centre) under the finger. */
function zoomAt(s: number, fx: number, fy: number) {
  const r = Math.min(MAX_ZOOM, Math.max(1, s)) / zoom.s
  zoom.x = fx - (fx - zoom.x) * r
  zoom.y = fy - (fy - zoom.y) * r
  zoom.s *= r
  clampZoom()
}

const fingers = new Map<number, { x: number; y: number }>()
let pinch: { d: number; s: number } | null = null
let tapStart = { x: 0, y: 0, t: 0 }
let lastTap = 0

const centre = () => {
  const r = view.value!.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function onFingerDown(event: PointerEvent) {
  view.value?.setPointerCapture(event.pointerId)
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  tapStart = { x: event.clientX, y: event.clientY, t: performance.now() }
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }]
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: zoom.s }
  }
}

function onFingerMove(event: PointerEvent) {
  const f = fingers.get(event.pointerId)
  if (!f) return
  touched.value = true
  const dx = event.clientX - f.x
  const dy = event.clientY - f.y
  const before = fingers.size === 2 ? mid() : null
  f.x = event.clientX
  f.y = event.clientY
  if (fingers.size === 2 && pinch && before) {
    const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }]
    const now = mid()
    const c = centre()
    // pan with the midpoint, then zoom around it
    zoom.x += now.x - before.x
    zoom.y += now.y - before.y
    zoomAt((pinch.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d, now.x - c.x, now.y - c.y)
  } else if (fingers.size === 1) {
    zoom.x += dx
    zoom.y += dy
    clampZoom()
  }
}

function mid() {
  const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }]
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function onFingerUp(event: PointerEvent) {
  const wasOne = fingers.size === 1
  fingers.delete(event.pointerId)
  pinch = null
  if (fingers.size === 1) {
    // one finger stays down after a pinch: keep panning from where it is
    return
  }
  if (!wasOne || event.type === 'pointercancel') return
  const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y)
  if (moved > 10 || performance.now() - tapStart.t > 300) return
  const now = performance.now()
  if (now - lastTap < 300) {
    // double tap: zoom in where you tapped, or back out
    const c = centre()
    if (zoom.s > 1.05) {
      zoom.s = 1
      zoom.x = zoom.y = 0
      clampZoom()
    } else zoomAt(2.5, event.clientX - c.x, event.clientY - c.y)
    lastTap = 0
  } else {
    lastTap = now
    // a tap on the empty background closes
    if ((event.target as HTMLElement).tagName !== 'IMG')
      window.setTimeout(() => lastTap && close(), 0)
  }
}

watch(current, async (value) => {
  if (value) {
    opener = document.activeElement as HTMLElement | null
    snap.value = value
    compact.value = narrow()
    if (compact.value) void startZoom(value)
    visible.value = true
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    void openFlight()
    closeButton.value?.focus({ preventScroll: true })
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeydown)
    void closeFlight()
    opener?.focus({ preventScroll: true })
    opener = null
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
  window.clearTimeout(textTimer)
  const originEl = cardImage()
  if (originEl) originEl.style.visibility = ''
  close()
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-250 ease-in-out motion-reduce:transition-none"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-250 ease-in-out motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-if="visible && snap"
        role="dialog"
        aria-modal="true"
        :aria-label="snap.alt"
        class="paper-grid fixed inset-0 z-50 bg-paper/97 p-4"
        :class="snap.tall && !compact ? 'overflow-y-auto pt-20' : ''"
        @click="close"
      >
        <button
          ref="closeButton"
          type="button"
          aria-label="Close"
          v-sketch.btn
          class="btn btn-solid fixed top-4 right-4 z-10 size-14 p-0! text-2xl! transition-opacity duration-200 motion-reduce:transition-none md:top-7 md:right-12"
          :class="textIn ? 'opacity-100' : 'opacity-0'"
          @click="close"
          @keydown.tab.prevent
        >
          ✕
        </button>

        <!-- Phone: the whole picture, pinch to zoom, drag to move, double-tap to zoom in or out -->
        <div
          v-if="compact"
          ref="view"
          class="absolute inset-0 touch-none overflow-hidden"
          @click.stop
          @pointerdown="onFingerDown"
          @pointermove="onFingerMove"
          @pointerup="onFingerUp"
          @pointercancel="onFingerUp"
        >
          <img
            v-if="base.w"
            :src="snap.src"
            :alt="snap.alt"
            draggable="false"
            class="absolute top-1/2 left-1/2 max-w-none select-none"
            :style="{
              width: `${base.w}px`,
              height: `${base.h}px`,
              marginLeft: `${-base.w / 2}px`,
              marginTop: `${-base.h / 2}px`,
              transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})`,
            }"
          />
          <p
            class="font-note bg-paper pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 border-2 border-ink px-3 py-1 text-xl whitespace-nowrap transition-opacity duration-300"
            :class="textIn && !touched ? 'opacity-100' : 'opacity-0'"
            aria-hidden="true"
          >
            pinch to zoom
          </p>
        </div>
        <img
          v-else-if="snap.tall"
          :src="snap.src"
          :alt="snap.alt"
          class="mx-auto block h-auto w-full max-w-6xl"
        />
        <!-- Stage: as big as the screen allows. The flying copy lands exactly on this image. -->
        <div v-else ref="stage" class="absolute inset-4">
          <img
            :src="snap.src"
            :alt="snap.alt"
            class="size-full object-contain"
            :class="flying ? 'opacity-0' : ''"
          />
        </div>
      </div>
    </Transition>

    <!-- The flying image lives outside the overlay, so it does not fade with it -->
    <div
      v-if="flyer"
      ref="flyerEl"
      class="pointer-events-none fixed z-60 will-change-[transform,clip-path]"
      :style="px(flyer.from)"
    >
      <img :src="flyer.src" alt="" class="absolute inset-0 size-full object-cover" />
    </div>
  </Teleport>
</template>
