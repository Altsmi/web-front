<script setup lang="ts">
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import { site } from '@/data/site'

/**
 * The desk around the shut binder: a polaroid of me and a torn note with the role on the left,
 * a dotted hint to the divider tabs and a sticky note on the right.
 * Hidden (and inert) while the binder is open.
 */
defineProps<{ open: boolean }>()
</script>

<template>
  <div class="deskitems" :class="{ away: open }" :inert="open">
    <div class="deskphoto">
      <PolaroidPhoto caption="hi, that's me" />
      <span class="tape" aria-hidden="true"></span>
    </div>

    <div class="hint" aria-hidden="true">
      <svg class="h-loop" viewBox="0 0 320 260" fill="none">
        <path
          class="dots"
          d="M230 210 C 300 170, 300 90, 240 80 C 190 72, 180 140, 230 130 C 270 120, 230 40, 160 40 C 100 40, 80 68, 40 86"
        />
        <path d="M62 88 L 40 86 L 53 68" />
      </svg>
      <span class="h-note">start with a tab</span>
    </div>

    <p class="sticky">Open to<br />junior roles.</p>

    <div class="rolenote">
      <div class="strip">
        <b>{{ site.role }}</b>
        <span>Started in graphic design. Now I test how things work with real people.</span>
      </div>
      <span class="tape" aria-hidden="true"></span>
    </div>
  </div>
</template>
