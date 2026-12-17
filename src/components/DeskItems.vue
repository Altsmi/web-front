<script setup lang="ts">
import PolaroidPhoto from '@/components/PolaroidPhoto.vue'
import { site } from '@/data/site'

/**
 * The desk around the shut binder: the name cut from paper, a torn note with the role,
 * a polaroid of me,
 * and a hand-drawn hint pointing at the divider tabs.
 * Hidden (and inert) while the binder is open.
 */
defineProps<{ open: boolean }>()

// Paper pieces for the name: white, cream, kraft, one red, one black.
const letters: [string, string][] = [
  ['I', 'w'],
  ['L', 'c'],
  ['L', 'k'],
  ['Y', 'w'],
  ['A', 'r'],
  [' ', ''],
  ['S', 'c'],
  ['H', 'w'],
  ['P', 'n'],
  ['Y', 'c'],
  ['L', 'w'],
  ['K', 'k'],
  ['A', 'c'],
]
</script>

<template>
  <div class="deskitems" :class="{ away: open }" :inert="open">
    <p class="papername" :aria-label="site.name">
      <template v-for="(l, i) in letters" :key="i">
        <span v-if="l[0] === ' '" class="gap"></span>
        <span v-else class="np" :class="l[1]" aria-hidden="true">{{ l[0] }}</span>
      </template>
    </p>

    <div class="deskphoto">
      <span class="tape" aria-hidden="true"></span>
      <PolaroidPhoto />
    </div>

    <div class="hint" aria-hidden="true">
      <span class="h-note">pull a tab,<br />it opens like a book</span>
      <svg class="h-arrows" viewBox="0 0 300 360" fill="none">
        <path d="M150 112 C 112 70, 72 52, 28 56" />
        <path d="M46 42 L 26 56 L 46 70" />
        <path d="M150 196 C 110 250, 74 290, 30 302" />
        <path d="M40 284 L 28 303 L 51 310" />
      </svg>
    </div>

    <div class="strip">
      <span class="tape" aria-hidden="true"></span>
      <b>{{ site.role }}</b>
      <span>Started in graphic design. Now I test how things work with real people.</span>
    </div>
  </div>
</template>
