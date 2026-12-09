<script setup lang="ts">
import ArrowIcon from '@/components/ArrowIcon.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useGalleryViewer } from '@/composables/useGalleryViewer'
import type { DesignProject } from '@/data/designProjects'

const props = defineProps<{ projects: DesignProject[] }>()

const { open } = useGalleryViewer()

/** Small copy for the deck. The big one is used only in the zoom viewer. */
const thumb = (src: string) =>
  src.startsWith('/design_img/') ? src.replace(/\.webp$/, '-thumb.webp') : src

const count = computed(() => props.projects.length)
const active = ref(0)
const stage = ref<HTMLElement | null>(null)
const leaving = ref<number | null>(null)
let busy = false
let timer: ReturnType<typeof setTimeout> | undefined

const current = computed(() => props.projects[active.value])

// Entrance: the prints are dealt onto the desk one by one when the deck scrolls into view,
// then the stack fans out for a moment, as if saying "pick one up".
const dealt = ref(false)
const dealing = ref(false)
const fan = ref(false)
let observer: IntersectionObserver | undefined
const timers: ReturnType<typeof setTimeout>[] = []

onMounted(() => {
  if (reduceMotion() || !stage.value) {
    dealt.value = true
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      dealing.value = true
      dealt.value = true
      timers.push(setTimeout(() => (fan.value = true), 1100))
      timers.push(setTimeout(() => (fan.value = false), 1900))
      timers.push(setTimeout(() => (dealing.value = false), 1200))
    },
    { threshold: 0.35 },
  )
  observer.observe(stage.value)
})

function onEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse') fan.value = true
}
function onLeave() {
  fan.value = false
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 0 = front, 1 and 2 = behind it, 3+ = tucked away at the bottom of the deck */
function position(index: number) {
  return (index - active.value + count.value) % count.value
}

// Where each card sits. x and y are % of the card's own size.
// r is how far the print is turned, in degrees: they lie on the desk a bit crooked.
const slots = [
  { x: 0, y: 0, r: -2, opacity: 1, shade: 0, z: 30 },
  { x: 12.8, y: -4.5, r: 5, opacity: 1, shade: 0.22, z: 20 },
  { x: 25.6, y: -8.7, r: -6, opacity: 1, shade: 0.5, z: 10 },
  { x: 25.6, y: -8.7, r: -6, opacity: 0, shade: 0.5, z: 0 },
]

// How far each card moves when the stack fans out (same units as slots).
const fanSlots = [
  { x: -1, y: -2.2, r: -2 },
  { x: 3, y: 0.5, r: 2 },
  { x: 6, y: 1.5, r: -2.5 },
]

// Drag state: the front card follows the pointer 1:1
const dragX = ref(0)
const dragging = ref(false)
const leaveDir = ref(-1)
const progress = computed(() => Math.min(Math.abs(dragX.value) / 120, 1))

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Cards behind move up one place while the front card is dragged or flying out. */
function slotFor(index: number) {
  const pos = Math.min(position(index), 3)
  const from = slots[pos]!
  const to = slots[Math.max(pos - 1, 0)]!
  const t = leaving.value !== null ? 1 : dragging.value && pos > 0 ? progress.value : 0
  // Hover (or the first peek): the stack spreads out a little and the front print lifts.
  const f = fan.value && !dragging.value && leaving.value === null && pos < 3 ? fanSlots[pos]! : null
  return {
    x: lerp(from.x, to.x, t) + (f?.x ?? 0),
    y: lerp(from.y, to.y, t) + (f?.y ?? 0),
    r: lerp(from.r, to.r, t) + (f?.r ?? 0),
    opacity: lerp(from.opacity, to.opacity, t),
    shade: lerp(from.shade, to.shade, t),
    z: from.z,
  }
}

function cardStyle(index: number) {
  if (index === leaving.value) {
    return {
      transform: `translate(${leaveDir.value * 55}%, 4%) rotate(${leaveDir.value * 7}deg)`,
      zIndex: 40,
    }
  }
  if (position(index) === 0 && dragging.value) {
    return {
      transform: `translate(${dragX.value}px, 0) rotate(${dragX.value / 25 + slots[0]!.r}deg)`,
      zIndex: 40,
      transition: 'none',
    }
  }
  const slot = slotFor(index)
  if (!dealt.value) {
    // Waiting off to the left, tilted, until the deck scrolls into view
    return {
      transform: `translate(-70%, 22%) rotate(${slot.r - 22}deg)`,
      opacity: 0,
      zIndex: slot.z,
      transition: 'none',
    }
  }
  const pos = Math.min(position(index), 3)
  return {
    transform: `translate(${slot.x}%, ${slot.y}%) rotate(${slot.r}deg)`,
    opacity: slot.opacity,
    zIndex: slot.z,
    transition: dragging.value ? 'none' : undefined,
    // while dealing: the back print lands first, the front print last
    ...(dealing.value
      ? { transitionDuration: '800ms', transitionDelay: `${(3 - pos) * 160}ms` }
      : {}),
  }
}

const shade = (index: number) => slotFor(index).shade

/** Front card flies out, then the deck re-orders and it drops to the back. */
function goTo(target: number, dir = -1) {
  if (busy || target === active.value) return
  busy = true
  dragX.value = 0
  if (reduceMotion()) {
    active.value = target
    busy = false
    return
  }
  leaveDir.value = dir
  leaving.value = active.value
  timer = setTimeout(() => {
    active.value = target
    leaving.value = null
    busy = false
  }, 170)
}

function openFront() {
  const card = stage.value?.querySelector<HTMLElement>(`[data-front="true"]`)
  open(current.value!, 0, card)
}

const next = (dir = -1) => goTo((active.value + 1) % count.value, dir)
const prev = () => goTo((active.value - 1 + count.value) % count.value)

function onCard(index: number, event: MouseEvent) {
  if (moved) return
  if (position(index) === 0) open(props.projects[index]!, 0, event.currentTarget as HTMLElement)
  else goTo(index)
}

// Drag the front card with the mouse or a finger. Let go past the threshold and it goes
// to the back of the deck. Let go early and it springs back.
let startX = 0
let startY = 0
let lastX = 0
let lastT = 0
let velocity = 0
let tracking = false
// True once the pointer travelled far enough to count as a drag. It stays true until the
// next pointerdown, so the click that follows a drag can never open the viewer.
let moved = false
let frame = 0
let pendingX = 0

function onClickCapture(event: MouseEvent) {
  if (!moved) return
  event.stopPropagation()
  event.preventDefault()
}

function onPointerDown(event: PointerEvent) {
  // Only ignore the pointer while the front card is flying out (about 170ms).
  if (busy || event.button > 0) return
  tracking = true
  moved = false
  startX = lastX = event.clientX
  startY = event.clientY
  lastT = performance.now()
  velocity = 0
}

function onPointerMove(event: PointerEvent) {
  if (!tracking) return
  const dx = event.clientX - startX
  if (!dragging.value) {
    if (Math.abs(event.clientY - startY) >= 6) moved = true
    if (Math.abs(dx) < 6) return
    dragging.value = true
    moved = true
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  const now = performance.now()
  if (now > lastT) velocity = (event.clientX - lastX) / (now - lastT)
  lastX = event.clientX
  lastT = now
  // One update per frame, so the card follows the pointer without re-rendering on every event.
  pendingX = dx
  if (!frame) {
    frame = requestAnimationFrame(() => {
      frame = 0
      dragX.value = pendingX
    })
  }
}

function onPointerUp() {
  if (!tracking) return
  tracking = false
  if (!dragging.value) return
  cancelAnimationFrame(frame)
  frame = 0
  const dx = pendingX
  dragX.value = dx
  const flick = Math.abs(velocity) > 0.6 && Math.abs(dx) > 30
  dragging.value = false
  if (Math.abs(dx) > 80 || flick) next(dx < 0 ? -1 : 1)
  else dragX.value = 0
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') next()
  else if (event.key === 'ArrowLeft') prev()
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  timers.forEach(clearTimeout)
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div
    v-if="current"
    class="grid items-center gap-10 md:grid-cols-[minmax(0,628fr)_minmax(0,584fr)] md:gap-x-12 lg:gap-x-32"
  >
    <!-- Deck -->
    <div class="mx-auto w-full max-w-[40rem] md:mx-0">
      <div
        class="relative aspect-628/686 w-full touch-pan-y select-none"
        ref="stage"
        role="group"
        aria-roledescription="carousel"
        data-cursor="Drag"
        aria-label="Creative work"
        tabindex="0"
        @keydown="onKeydown"
        @click.capture="onClickCapture"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerenter="onEnter"
        @pointerleave="onLeave"
      >
        <button
          v-for="(project, index) in projects"
          :key="project.slug"
          type="button"
          class="absolute top-[8.75%] left-0 block h-[90.4%] w-[79.6%] bg-white p-3 text-left shadow-[5px_10px_22px_rgb(0_0_0/0.26)] transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"
          :style="cardStyle(index)"
          :aria-label="position(index) === 0 ? `Open ${project.title}` : `Show ${project.title}`"
          :inert="position(index) > 2"
          :data-front="position(index) === 0 ? 'true' : undefined"
          @click="onCard(index, $event)"
        >
          <i :class="index % 2 ? 'pin' : 'tape'" aria-hidden="true"></i>
          <span
            v-sketch="{ w: 3 }"
            class="relative block h-[calc(100%-3rem)] w-full overflow-hidden bg-soft"
          >
            <img
              :src="thumb(project.cover ?? project.images[0]?.src ?? '')"
              decoding="async"
              :alt="position(index) === 0 ? (project.images[0]?.alt ?? '') : ''"
              draggable="false"
              class="h-full w-full object-cover"
            />
          </span>
          <span
            class="font-note mt-2 block truncate px-1 text-[clamp(1.1rem,4.4vw,1.7rem)] md:text-[1.25rem] lg:text-[1.7rem] leading-none font-bold"
          >
            {{ project.title }}
          </span>
          <span
            class="pointer-events-none absolute inset-0 bg-paper transition-opacity duration-500 motion-reduce:transition-none"
            :style="{ opacity: shade(index) }"
            aria-hidden="true"
          ></span>
        </button>
      </div>

      <!-- Label strip, like a measuring tape under the prints -->
      <div class="font-note mt-4 flex max-w-[36rem] border-[2.5px] border-ink text-2xl md:text-3xl">
        <span
          v-for="tool in current.tools"
          :key="tool"
          class="flex-1 truncate border-2 border-ink px-2 py-1 text-center"
        >
          {{ tool }}
        </span>
      </div>
      <p class="font-note mt-4 text-[2rem]" aria-hidden="true">
        <span class="pointer-coarse:hidden">drag or click to browse</span>
        <span class="hidden pointer-coarse:inline">swipe to browse</span>
      </p>
    </div>

    <!-- Info for the front card -->
    <Transition name="fade" mode="out-in">
      <div :key="current.slug" class="relative space-y-5 md:pb-6 lg:pb-24">
        <h3
          class="text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.25] tracking-[0.09em]"
          :aria-label="current.title"
        >
          <span
            v-for="(word, index) in current.title.split('  ')"
            :key="index"
            class="block"
            aria-hidden="true"
          >
            {{ word }}
          </span>
        </h3>

        <p v-if="current.description" class="text-lead max-w-lg">{{ current.description }}</p>
        <button
          type="button"
          class="link text-ui inline-flex items-center gap-3"
          @click="openFront"
        >
          View project
          <ArrowIcon />
        </button>
        <svg
          v-draw
          class="draw text-ink absolute right-0 bottom-0 w-36 overflow-visible max-lg:hidden"
          viewBox="0 0 150 130"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <path
            pathLength="1"
            d="M100 70 C 100 50, 70 46, 58 66 C 44 90, 78 112, 106 100 C 140 84, 138 36, 100 22 C 56 8, 14 42, 20 86 C 26 120, 66 128, 100 124"
          />
        </svg>
      </div>
    </Transition>

    <p class="sr-only" aria-live="polite">{{ current.title }}, {{ active + 1 }} of {{ count }}</p>
  </div>
</template>
