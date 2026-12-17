<script setup lang="ts">
import { onBeforeUnmount, ref, watch, watchEffect } from 'vue'
import AboutText from '@/components/AboutText.vue'
import CaseFile from '@/components/CaseFile.vue'
import ContactInfo from '@/components/ContactInfo.vue'
import CreativeSleeves from '@/components/CreativeSleeves.vue'
import DocStack from '@/components/DocStack.vue'
import LogoMark from '@/components/LogoMark.vue'
import NoteEnvelope from '@/components/NoteEnvelope.vue'
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import PrintLayer from '@/components/PrintLayer.vue'
import ResumeSheet from '@/components/ResumeSheet.vue'
import WindowLight from '@/components/WindowLight.vue'
import WorkList from '@/components/WorkList.vue'
import { SECTIONS, useFolder } from '@/composables/useFolder'
import { useInertBehind } from '@/composables/useInertBehind'
import { site } from '@/data/site'

/**
 * Phones and small tablets: the binder is bound on the left. Pages flip left like a book,
 * and a fixed column of tabs on the right jumps to any section, forward or back.
 * Each section is one stapled sheet that scrolls.
 */
const { section, caseSlug, printSlug, go, openCase, closeCase, openPrint } = useFolder()
const emit = defineEmits<{ file: [slug: string] }>()
const props = defineProps<{ file: string }>()

const TABS = [
  { s: 'work', color: 'var(--work)', text: 'var(--cream)' },
  { s: 'creative', color: 'var(--creative)', text: 'var(--cream)' },
  { s: 'about', color: 'var(--about)', text: 'var(--ink)' },
  { s: 'contact', color: 'var(--contact)', text: 'var(--ink)' },
] as const

const K = ref(SECTIONS.indexOf(section.value))
const flipped = ref(SECTIONS.map((_, i) => i < K.value))
const z = ref(SECTIONS.map(() => 0))
let timers: number[] = []

const setZ = () => (z.value = SECTIONS.map((_, i) => (i < K.value ? 20 + i : 10 - i)))
setZ()

function flipTo(k: number) {
  if (k === K.value) return
  timers.forEach(clearTimeout)
  timers = []
  const prev = K.value
  K.value = k
  const fwd = k > prev
  const moving = SECTIONS.map((_, i) => i).filter((i) => i < k !== i < prev)
  const order = fwd ? moving : moving.reverse()
  order.forEach((i, n) =>
    timers.push(
      window.setTimeout(() => {
        z.value[i] = fwd ? 20 + i : 30 + (10 - i)
        flipped.value[i] = i < k
      }, n * 120),
    ),
  )
  timers.push(window.setTimeout(setZ, order.length * 120 + 760))
}
watch(section, (s) => flipTo(SECTIONS.indexOf(s)))

function pickFile(slug: string) {
  emit('file', slug)
}
function nextFile(slug: string) {
  emit('file', slug)
  openCase(slug)
}

/* ---------- swipe to flip ---------- */
const held = ref({ i: -1, ang: 0 })
let sx = 0
let sy = 0
let fwd = true
let prog = 0
let started = false
let lastX = 0
let lastT = 0
let vel = 0
let w = 1
const SKIP = 'input, textarea, a, .stamp'

function onDown(e: PointerEvent) {
  if (caseSlug.value || printSlug.value) return
  if ((e.target as HTMLElement).closest(SKIP)) return
  sx = lastX = e.clientX
  sy = e.clientY
  lastT = performance.now()
  w = (e.currentTarget as HTMLElement).clientWidth
  started = false
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp, { once: true })
  addEventListener('pointercancel', onUp, { once: true })
}
function onMove(e: PointerEvent) {
  const dx = e.clientX - sx
  const dy = e.clientY - sy
  const now = performance.now()
  vel = (e.clientX - lastX) / Math.max(1, now - lastT)
  lastX = e.clientX
  lastT = now
  if (!started) {
    if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.2) return
    const k = K.value
    fwd = dx < 0
    if (fwd && k < SECTIONS.length - 1) held.value.i = k
    else if (!fwd && k > 0) held.value.i = k - 1
    else return
    started = true
    z.value[held.value.i] = 90
  }
  prog = Math.min(1, Math.max(0, (fwd ? -dx : dx) / (w * 0.8)))
  held.value.ang = fwd ? -178 * prog : -178 * (1 - prog)
}
function onUp() {
  removeEventListener('pointermove', onMove)
  removeEventListener('pointerup', onUp)
  removeEventListener('pointercancel', onUp)
  if (!started) return
  const eat = (ev: Event) => {
    ev.stopPropagation()
    ev.preventDefault()
  }
  addEventListener('click', eat, { capture: true, once: true })
  setTimeout(() => removeEventListener('click', eat, { capture: true }), 0)
  started = false
  held.value.i = -1
  const flick = fwd ? vel < -0.4 : vel > 0.4
  if (prog > 0.3 || flick) go(SECTIONS[fwd ? K.value + 1 : K.value - 1]!)
  else timers.push(window.setTimeout(setZ, 760))
}
const hold = (i: number) =>
  held.value.i === i ? { transform: `rotateY(${held.value.ang}deg)`, transition: 'none' } : {}

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  removeEventListener('pointermove', onMove)
})
// Set straight on the element: as a template class it would re-render the whole binder
// each time a print or case opens.
const deskEl = ref<HTMLElement | null>(null)
watchEffect(() => deskEl.value?.classList.toggle('lifted', !!caseSlug.value || !!printSlug.value))
useInertBehind(deskEl, () => !!caseSlug.value || !!printSlug.value)
</script>

<template>
  <div ref="deskEl" class="mob" :class="{ open: K > 0 }">
    <header class="bar">
      <div class="bar-l">
        <span class="mname">{{ site.name }}</span>
        <button type="button" class="closex" :tabindex="K > 0 ? 0 : -1" @click="go('cover')">
          Close ×
        </button>
      </div>
      <LogoMark />
    </header>

    <!-- The desk around the shut binder: my photo and the role note. Gone once it opens. -->
    <div class="mdesk" :inert="K > 0">
      <div class="m-photo">
        <PolaroidPhoto caption="hi, that's me" />
        <span class="m-tape" aria-hidden="true"></span>
        <button type="button" class="m-hit" aria-label="About me" @click="go('about')"></button>
      </div>
      <div class="m-note">
        <div class="m-strip">
          <b>{{ site.role }}</b>
          <span
            >Brand designer moving into product. I&nbsp;make the logo, then the app it
            lives&nbsp;in.</span
          >
        </div>
        <span class="m-tape" aria-hidden="true"></span>
      </div>
    </div>

    <div class="fold" @pointerdown="onDown">
      <div
        v-for="(t, n) in TABS"
        :key="t.s"
        class="pg"
        :class="{ flip: flipped[n + 1] }"
        :style="{ zIndex: z[n + 1], ...hold(n + 1) }"
      >
        <div class="face pl" :style="{ backgroundColor: t.color }">
          <div class="under"></div>
          <div class="sheetwrap">
            <div class="scroll" :inert="K !== n + 1">
              <template v-if="t.s === 'work'">
                <WorkList :active="props.file" @pick="pickFile" />
                <DocStack
                  :active="props.file"
                  :animate="section === 'work'"
                  @pick="pickFile"
                  @open="openCase"
                />
              </template>
              <template v-else-if="t.s === 'creative'">
                <h2 class="sh-title">Creative</h2>
                <p class="small">
                  Graphic design, posters and brand work. The side of me that cares about type and
                  layout.
                </p>
                <CreativeSleeves mobile @open="openPrint" />
              </template>
              <template v-else-if="t.s === 'about'">
                <PolaroidPhoto />
                <AboutText />
                <ResumeSheet />
              </template>
              <template v-else>
                <ContactInfo />
                <NoteEnvelope :active="section === 'contact'" />
              </template>
            </div>
          </div>
          <div class="staple"></div>
        </div>
      </div>

      <div
        class="pg cover"
        :class="{ flip: flipped[0] }"
        :style="{ zIndex: z[0], ...hold(0) }"
        @click="K === 0 && go('work')"
      >
        <div class="face">
          <LogoMark class="cmark" />
          <button type="button" class="sr-only" @click.stop="go('work')">Open the folder</button>
        </div>
      </div>
    </div>

    <nav class="tabs" aria-label="Sections">
      <button
        v-for="(t, n) in TABS"
        :key="t.s"
        type="button"
        class="pl"
        :class="{ on: K === n + 1 }"
        :style="{ backgroundColor: t.color, color: t.text }"
        :aria-current="K === n + 1 ? 'page' : undefined"
        @click="go(t.s)"
      >
        <span>{{ t.s === 'work' ? 'UX/UI' : t.s }}</span>
      </button>
    </nav>

    <CaseFile :slug="caseSlug" @close="closeCase" @next="nextFile" />
    <PrintLayer />
    <WindowLight />
  </div>
</template>
