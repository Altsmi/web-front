<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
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

  // Tall images scroll inside the modal, so they only fade in.
  if (!from || reduced() || snap.value?.tall) {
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
  const from =
    reduced() || snap.value?.tall || !home || home.width === 0 ? null : await modalImageBox()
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

watch(current, async (value) => {
  if (value) {
    opener = document.activeElement as HTMLElement | null
    snap.value = value
    if (!origin.value?.natural) void naturalSize(value.src)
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
        class="fixed inset-0 z-50 bg-project-text/90 p-4"
        :class="snap.tall ? 'overflow-y-auto pt-20' : ''"
        @click="close"
      >
        <button
          ref="closeButton"
          type="button"
          aria-label="Close"
          class="fixed top-4 right-4 z-10 flex size-11 items-center justify-center border-2 border-ink bg-paper text-lg font-extrabold text-ink transition-[opacity,color,background-color] duration-200 ease-in-out hover:bg-ink hover:text-paper hover:outline-2 hover:outline-paper focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper motion-reduce:transition-none md:top-7 md:right-12"
          :class="textIn ? 'opacity-100' : 'opacity-0'"
          @click="close"
          @keydown.tab.prevent
        >
          ✕
        </button>

        <img
          v-if="snap.tall"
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
