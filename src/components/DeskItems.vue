<script setup lang="ts">
import { onMounted, ref } from 'vue'
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import { useFolder } from '@/composables/useFolder'
import { site } from '@/data/site'

/**
 * The desk around the shut binder: a polaroid of me and a torn note with the role on the left,
 * a dotted hint to the divider tabs, and my résumé with a sticky note on it on the right.
 * Hidden (and inert) while the binder is open.
 */
defineProps<{ open: boolean }>()
const { go } = useFolder()

/** The dotted hint, from the note up and round to the first tab. */
const LOOP =
  'M230 210 C 300 170, 300 90, 240 80 C 190 72, 180 140, 230 130 C 270 120, 230 40, 160 40 C 100 40, 80 68, 40 86'

/** First visit to the desk: the pieces settle onto it one by one and the arrow draws itself. */
const intro = ref(false)
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  intro.value = true
  window.setTimeout(() => (intro.value = false), 2600)
})
</script>

<template>
  <div class="deskitems" :class="{ away: open, intro }" :inert="open">
    <div class="deskphoto">
      <PolaroidPhoto caption="hi, that's me" />
      <span class="tape" aria-hidden="true"></span>
      <button type="button" class="hit" aria-label="About me" @click="go('about')"></button>
    </div>

    <div class="hint" aria-hidden="true">
      <svg class="h-loop" viewBox="0 0 320 260" fill="none">
        <defs>
          <mask id="h-trace" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="260">
            <path class="reveal" pathLength="1" :d="LOOP" />
          </mask>
        </defs>
        <path class="dots" :d="LOOP" mask="url(#h-trace)" />
        <path class="head" d="M62 88 L 40 86 L 53 68" />
      </svg>
      <span class="h-note">start with a tab</span>
    </div>

    <a class="resumesheet" :href="site.resume" target="_blank" rel="noopener">
      <img src="/resume-page-sm.webp" alt="" width="442" height="572" decoding="async" />
      <span class="rs-lbl">my résumé, PDF ↓</span>
      <span class="sr-only">Résumé (PDF)</span>
    </a>

    <button type="button" class="sticky" @click="go('contact')">
      <span class="st-t">Open to<br />junior roles.</span><span class="sr-only"> Contact me</span>
    </button>

    <div class="rolenote">
      <div class="strip">
        <b>{{ site.role }}</b>
        <span
          >Brand designer moving into product. I&nbsp;make the logo, then the app it
          lives&nbsp;in.</span
        >
      </div>
      <span class="tape" aria-hidden="true"></span>
    </div>
  </div>
</template>
