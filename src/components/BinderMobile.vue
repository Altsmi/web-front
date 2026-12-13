<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AboutText from '@/components/AboutText.vue'
import CaseFile from '@/components/CaseFile.vue'
import ContactInfo from '@/components/ContactInfo.vue'
import CreativeCollage from '@/components/CreativeCollage.vue'
import DocStack from '@/components/DocStack.vue'
import LogoMark from '@/components/LogoMark.vue'
import NameSticker from '@/components/NameSticker.vue'
import NoteEnvelope from '@/components/NoteEnvelope.vue'
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import PrintLightbox from '@/components/PrintLightbox.vue'
import ResumeSheet from '@/components/ResumeSheet.vue'
import WorkList from '@/components/WorkList.vue'
import { SECTIONS, useFolder } from '@/composables/useFolder'

/**
 * Phones and small tablets: the binder is bound on the left. Pages flip left like a book,
 * and a fixed column of tabs on the right jumps to any section, forward or back.
 * Each section is one stapled sheet that scrolls.
 */
const { section, caseSlug, printSlug, go, openCase, closeCase, openPrint, stepPrint, closePrint } =
  useFolder()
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

const hx = ref('30%')
const onMove = (e: PointerEvent) => (hx.value = `${15 + (70 * e.clientX) / innerWidth}%`)
onMounted(() => addEventListener('pointermove', onMove))
onBeforeUnmount(() => {
  removeEventListener('pointermove', onMove)
  timers.forEach(clearTimeout)
})
</script>

<template>
  <div
    class="mob"
    :class="{ open: K > 0, lifted: !!caseSlug || !!printSlug }"
    :style="{ '--hx': hx }"
  >
    <header class="bar">
      <LogoMark />
      <button type="button" class="closex" :tabindex="K > 0 ? 0 : -1" @click="go('cover')">
        Close ×
      </button>
    </header>

    <div class="fold">
      <div
        v-for="(t, n) in TABS"
        :key="t.s"
        class="pg"
        :class="{ flip: flipped[n + 1] }"
        :style="{ zIndex: z[n + 1] }"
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
                <CreativeCollage mobile @open="openPrint" />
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
        :style="{ zIndex: z[0] }"
        @click="K === 0 && go('work')"
      >
        <div class="face">
          <LogoMark class="cmark" />
          <NameSticker />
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
        <span>{{ t.s }}</span>
      </button>
    </nav>

    <CaseFile :slug="caseSlug" @close="closeCase" @next="nextFile" />
    <PrintLightbox :slug="printSlug" @close="closePrint" @go="stepPrint" />
  </div>
</template>
