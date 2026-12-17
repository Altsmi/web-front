<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch, watchEffect } from 'vue'
import AboutText from '@/components/AboutText.vue'
import CaseFile from '@/components/CaseFile.vue'
import ContactInfo from '@/components/ContactInfo.vue'
import CreativeSleeves from '@/components/CreativeSleeves.vue'
import DeskItems from '@/components/DeskItems.vue'
import DocStack from '@/components/DocStack.vue'
import LogoMark from '@/components/LogoMark.vue'
import NoteEnvelope from '@/components/NoteEnvelope.vue'
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import PrintLayer from '@/components/PrintLayer.vue'
import CreativeTable from '@/components/CreativeTable.vue'
import ResumeSheet from '@/components/ResumeSheet.vue'
import WindowLight from '@/components/WindowLight.vue'
import WorkList from '@/components/WorkList.vue'
import { SECTIONS, useFolder } from '@/composables/useFolder'
import { useInertBehind } from '@/composables/useInertBehind'
import { background } from '@/data/about'
import { mailto, site } from '@/data/site'
import type { Section } from '@/router'

/**
 * Desktop: a 1440 × 900 stage, scaled to fit the window. The binder is a stack of pages
 * that flip left like a book. Each divider shows its section on the right (front) and
 * the next section's stapled sheet on the left (back).
 */
const { section, caseSlug, printSlug, go, openCase, closeCase, openPrint } = useFolder()
const emit = defineEmits<{ file: [slug: string] }>()
const props = defineProps<{ file: string }>()

const TAB: Record<
  Exclude<Section, 'cover'>,
  { top: number; color: string; inner: string; text: string }
> = {
  work: { top: 30, color: 'var(--work)', inner: 'var(--work-in)', text: 'var(--cream)' },
  creative: {
    top: 208,
    color: 'var(--creative)',
    inner: 'var(--creative-in)',
    text: 'var(--cream)',
  },
  about: { top: 386, color: 'var(--about)', inner: 'var(--about-in)', text: 'var(--ink)' },
  contact: { top: 564, color: 'var(--contact)', inner: 'var(--contact-in)', text: 'var(--ink)' },
}
const NAV = ['work', 'creative', 'about', 'contact'] as const
// What the tabs and the top bar call each section.
const LABEL: Record<Exclude<Section, 'cover'>, string> = {
  work: 'UX/UI',
  creative: 'Creative',
  about: 'About',
  contact: 'Contact',
}
const label = (s: Section) => (s === 'cover' ? '' : LABEL[s])
const pages = SECTIONS.map((s, i) => ({
  s,
  next: SECTIONS[i + 1],
  tab: s === 'cover' ? undefined : TAB[s],
}))

/* ---------- scale the stage ---------- */
const stage = ref<HTMLElement>()
const folder = ref<HTMLElement>()
let scale = 1
const ZOOM = typeof CSS !== 'undefined' && CSS.supports('zoom', '1')
function fit() {
  const el = stage.value
  if (!el) return
  const s = Math.min(innerWidth / 1440, innerHeight / 900)
  scale = s
  // The case file sits outside the stage: it zooms by the same amount and needs the
  // window height in stage pixels to slide in from below the screen.
  deskEl.value?.style.setProperty('--s', String(s))
  deskEl.value?.style.setProperty('--wh', `${Math.ceil(innerHeight / s)}px`)
  if (ZOOM) el.style.zoom = String(s)
  else el.style.transform = `translate(-50%, -50%) scale(${s})`
}

/* ---------- page flips ---------- */
const K = ref(SECTIONS.indexOf(section.value))
const ps = reactive(pages.map(() => ({ transform: '', delay: 0, dur: 850, z: 0 })))
const peek = ref(-1)
const timers: number[] = []

function place(i: number, k: number) {
  const flip = i < k
  // The cover is the binder: it never shifts. Pages on the left keep their own spot,
  // so the pile doesn't creep down as more pages turn.
  const n = i === 0 ? 0 : flip ? i - 1 : i - k
  return `translate(${flip ? -n * 3 : n * 4}px, ${flip ? n * 2 : n * 5}px) rotateY(${flip ? -180 : 0}deg)`
}
const closing = ref(false)
let closingT = 0

/** Shut binder under the pointer: the cover starts to open (with the lift in CSS). */
function hoverShut() {
  if (!open.value && peek.value < 0) peek.value = 0
}
function leaveShut() {
  if (!open.value) peek.value = -1
}
function setZ() {
  ps.forEach((p, i) => (p.z = i < K.value ? 10 + i : 30 - i))
}
function flipTo(k: number) {
  if (k === K.value) return
  timers.forEach(clearTimeout)
  timers.length = 0
  peek.value = -1
  const prev = K.value
  K.value = k
  // Leaving the desk: let the binder come forward to its spot before the cover turns.
  // From the shut binder everything runs a little quicker; flips inside the open binder don't.
  const fromShut = prev === 0
  // Closing: the binder waits for the pages to turn back before it moves (see desk-home.css).
  if (k === 0 && prev > 0) {
    closing.value = true
    window.clearTimeout(closingT)
    closingT = window.setTimeout(() => (closing.value = false), 1600)
  }
  const lead = fromShut ? 380 : 0
  const step = fromShut ? 130 : 150
  const dur = fromShut ? 780 : 850
  let last = 0
  ps.forEach((p, i) => {
    const was = i < prev
    const now = i < k
    let d = 0
    if (was !== now) {
      const n = k > prev ? i - prev : prev - 1 - i
      d = lead + n * step
      last = Math.max(last, d)
      const z = 60 + (k > prev ? i : 10 - i)
      timers.push(window.setTimeout(() => (p.z = z), d))
    }
    p.delay = d
    p.dur = dur
    p.transform = place(i, k)
  })
  timers.push(window.setTimeout(setZ, last + dur - 150))
}
ps.forEach((p, i) => (p.transform = place(i, K.value)))
setZ()
watch(section, (s) => flipTo(SECTIONS.indexOf(s)))

/* ---------- flip by hand: drag a page like a real binder ---------- */
const dragI = ref(-1)
let sx = 0
let sy = 0
let fwd = true
let prog = 0
let started = false
let lastX = 0
let lastT = 0
let vel = 0
const SKIP = 'input, textarea, select, a, .stamp, .postcard'

function hinge() {
  return folder.value?.getBoundingClientRect().left ?? 0
}
function onDown(e: PointerEvent) {
  if (e.button !== 0 || caseSlug.value || printSlug.value) return
  if ((e.target as HTMLElement).closest(SKIP)) return
  sx = lastX = e.clientX
  sy = e.clientY
  lastT = performance.now()
  started = false
  fwd = e.clientX >= hinge()
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp, { once: true })
  addEventListener('pointercancel', onUp, { once: true })
}
function onMove(e: PointerEvent) {
  const dx = (e.clientX - sx) / scale
  const dy = (e.clientY - sy) / scale
  const now = performance.now()
  vel = (e.clientX - lastX) / scale / Math.max(1, now - lastT)
  lastX = e.clientX
  lastT = now
  if (!started) {
    if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return
    const k = K.value
    if (fwd && dx < 0 && k < pages.length - 1) dragI.value = k
    else if (!fwd && dx > 0 && k > 0) dragI.value = k - 1
    else return
    started = true
    peek.value = -1
    ps[dragI.value]!.z = 90
    ps[dragI.value]!.delay = 0
  }
  prog = Math.min(1, Math.max(0, (fwd ? -dx : dx) / 520))
  const ang = fwd ? -180 * prog : -180 * (1 - prog)
  ps[dragI.value]!.transform = `rotateY(${ang}deg)`
}
function onUp() {
  removeEventListener('pointermove', onMove)
  removeEventListener('pointerup', onUp)
  removeEventListener('pointercancel', onUp)
  if (!started) return
  // A drag is not a click: swallow the click that follows it.
  const eat = (ev: Event) => {
    ev.stopPropagation()
    ev.preventDefault()
  }
  addEventListener('click', eat, { capture: true, once: true })
  setTimeout(() => removeEventListener('click', eat, { capture: true }), 0)
  const i = dragI.value
  dragI.value = -1
  started = false
  const flick = fwd ? vel < -0.5 : vel > 0.5
  if (prog > 0.35 || flick) {
    go(SECTIONS[fwd ? K.value + 1 : K.value - 1]!)
  } else {
    ps[i]!.transform = place(i, K.value)
    timers.push(window.setTimeout(setZ, 700))
  }
}

/* ---------- arrow keys flip too ---------- */
function onKey(e: KeyboardEvent) {
  if (caseSlug.value || printSlug.value) return
  if ((e.target as HTMLElement).closest?.('input, textarea')) return
  const k = K.value
  if (e.key === 'ArrowRight' && k < pages.length - 1) go(SECTIONS[k + 1]!)
  else if (e.key === 'ArrowLeft' && k > 0) go(SECTIONS[k - 1]!)
}

const open = computed(() => K.value > 0)

function pickFile(slug: string) {
  emit('file', slug)
  if (section.value !== 'work') go('work')
}
function nextFile(slug: string) {
  emit('file', slug)
  openCase(slug)
}

onMounted(() => {
  fit()
  addEventListener('resize', fit)
  addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  removeEventListener('resize', fit)
  removeEventListener('keydown', onKey)
  removeEventListener('pointermove', onMove)
  timers.forEach(clearTimeout)
})

const now = background[0]
// Set straight on the element: as a template class it would re-render the whole binder
// each time a print or case opens.
const deskEl = ref<HTMLElement | null>(null)
watchEffect(() => deskEl.value?.classList.toggle('lifted', !!caseSlug.value || !!printSlug.value))
useInertBehind(deskEl, () => !!caseSlug.value || !!printSlug.value)
</script>

<template>
  <div ref="deskEl" class="desk" :class="{ open, closing, zoomfit: ZOOM }">
    <div id="stage" ref="stage">
      <header class="topbar">
        <button type="button" class="brand" :tabindex="open ? -1 : 0" @click="go('cover')">
          {{ site.name }}
        </button>
        <nav class="secnav" aria-label="Sections">
          <button
            v-for="t in NAV"
            :key="t"
            type="button"
            :aria-current="section === t ? 'page' : undefined"
            @click="go(t)"
          >
            {{ LABEL[t] }}
          </button>
        </nav>
        <nav class="iconnav" aria-label="Contact links">
          <a :href="mailto()" aria-label="Email" title="Email">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </a>
          <a
            :href="site.linkedin"
            target="_blank"
            rel="noopener"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
            </svg>
          </a>
          <a
            :href="site.resume"
            target="_blank"
            rel="noopener"
            aria-label="Resume (PDF)"
            title="Resume (PDF)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M12 11v6M9 14l3 3 3-3" />
            </svg>
          </a>
        </nav>
      </header>
      <button type="button" class="closefolder" :tabindex="open ? 0 : -1" @click="go('cover')">
        ← Close folder
      </button>
      <p v-if="now" class="now">
        <span>Now</span><b>{{ now.title }},<br />{{ now.meta.split(' · ')[0] }}</b>
      </p>
      <p class="foot">© {{ new Date().getFullYear() }} {{ site.name }}</p>

      <DeskItems :open="open" />

      <!-- Tucked behind the closed cover: a postcard on top -->
      <div class="peekers" :inert="open">
        <button type="button" class="postcard" @click="go('about')">
          <span class="pc-g">Greetings from</span>
          <b>{{ site.based }}</b>
          <span class="pc-s">{{ site.role }}, {{ site.status.toLowerCase() }}</span>
          <span class="pc-stamp" aria-hidden="true"><LogoMark /></span>
        </button>
      </div>

      <div
        ref="folder"
        class="folder"
        @pointerdown="onDown"
        @mouseover="hoverShut"
        @mouseleave="leaveShut"
      >
        <!-- The binder itself: back cover with the spine and screw posts the pages hang on -->
        <div class="bcover" aria-hidden="true">
          <span class="post" style="top: 22%"></span>
          <span class="post" style="top: 78%"></span>
        </div>
        <div
          v-for="(pg, i) in pages"
          :key="pg.s"
          class="page"
          :class="[
            pg.s,
            { peek: peek === i && (i !== K || pg.s === 'cover'), held: dragI === i, turned: i < K },
          ]"
          :style="{
            transform: ps[i]!.transform,
            transitionDelay: `${ps[i]!.delay}ms`,
            transitionDuration: `${ps[i]!.dur}ms`,
            zIndex: ps[i]!.z,
          }"
        >
          <!-- front -->
          <div
            class="face front"
            :style="pg.tab ? { backgroundColor: pg.tab.color } : undefined"
            @click="pg.s === 'cover' && !open && go('work')"
          >
            <template v-if="pg.s === 'cover'">
              <div class="lback"></div>
              <div class="lstaple"></div>
              <div class="acr">
                <span class="post" style="top: 22%"></span>
                <span class="post" style="top: 78%"></span>
              </div>
              <LogoMark class="cmark" />
              <div class="spine"></div>
              <button type="button" class="sr-only" @click="go('work')">Open the folder</button>
            </template>
            <div v-else class="content" :inert="K !== i">
              <DocStack
                v-if="pg.s === 'work'"
                :active="props.file"
                :animate="section === 'work'"
                @pick="pickFile"
                @open="openCase"
              />
              <CreativeSleeves v-else-if="pg.s === 'creative'" @open="openPrint" />
              <template v-else-if="pg.s === 'about'">
                <ResumeSheet class="sheet" />
                <PolaroidPhoto />
              </template>
              <NoteEnvelope v-else-if="pg.s === 'contact'" :active="section === 'contact'" />
            </div>
            <span
              v-if="pg.next"
              class="grip r"
              aria-hidden="true"
              @mouseenter="peek = i"
              @mouseleave="peek = -1"
            ></span>
            <button
              v-if="pg.tab"
              type="button"
              class="tab r"
              :style="{ top: `${pg.tab.top}px`, backgroundColor: pg.tab.color, color: pg.tab.text }"
              @click.stop="go(pg.s)"
              @mouseenter="peek = i"
              @mouseleave="peek = -1"
            >
              <span>{{ label(pg.s) }}</span>
            </button>
          </div>

          <!-- back -->
          <div class="face back" :style="pg.tab ? { backgroundColor: pg.tab.inner } : undefined">
            <div v-if="pg.s === 'cover'" class="acr in" aria-hidden="true"></div>
            <template v-if="pg.next">
              <div class="under"></div>
              <div class="sheet lsheet" :inert="K !== i + 1">
                <WorkList v-if="pg.next === 'work'" :active="props.file" @pick="pickFile" />
                <CreativeTable v-else-if="pg.next === 'creative'" />
                <AboutText v-else-if="pg.next === 'about'" />
                <ContactInfo v-else-if="pg.next === 'contact'" />
              </div>
              <div class="staple"></div>
            </template>
            <span
              v-if="pg.next"
              class="grip l"
              aria-hidden="true"
              @mouseenter="peek = i"
              @mouseleave="peek = -1"
            ></span>
            <button
              v-if="pg.tab"
              type="button"
              class="tab l"
              tabindex="-1"
              :style="{ top: `${pg.tab.top}px`, backgroundColor: pg.tab.color, color: pg.tab.text }"
              @click.stop="go(pg.s)"
              @mouseenter="peek = i"
              @mouseleave="peek = -1"
            >
              <span>{{ label(pg.s) }}</span>
            </button>
          </div>
        </div>
      </div>

      <PrintLayer />
      <WindowLight />
    </div>
    <!-- Outside the stage so the case file fills any screen shape; it zooms itself to match. -->
    <CaseFile :slug="caseSlug" @close="closeCase" @next="nextFile" />
  </div>
</template>
