<script setup lang="ts">
import LogoMark from '@/components/LogoMark.vue'
import { useFolder } from '@/composables/useFolder'
import { site } from '@/data/site'

/**
 * The desk around the shut binder: the name cut from paper, a picture sleeve for Creative,
 * a passport for About and a business card for Contact. Each piece opens the binder there.
 * Hidden (and inert) while the binder is open.
 */
defineProps<{ open: boolean }>()
const { go } = useFolder()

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
const prints = [
  '/design_img/wild/wild_2-sm.webp',
  '/design_img/arcane/arcane_cover-sm.webp',
  '/design_img/heartless/heartless_1-sm.webp',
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

    <button type="button" class="di sleevefolder" @click="go('creative')">
      <span v-for="(p, i) in prints" :key="p" class="sp" :class="`p${i + 1}`">
        <img :src="p" alt="" />
      </span>
      <span class="sl"></span>
      <span class="lbl"><span class="k">Prints</span><b>Creative</b></span>
      <span class="sr-only">Open Creative</span>
    </button>

    <button type="button" class="di passport" @click="go('about')">
      <span class="pp-top">Designer passport</span>
      <LogoMark class="pp-mark" />
      <span class="pp-name">{{ site.name }}</span>
      <span class="pp-chip" aria-hidden="true"></span>
      <span class="sr-only">Open About</span>
    </button>

    <div class="cards">
      <span class="cardback" aria-hidden="true"><LogoMark /></span>
      <button type="button" class="di bcard" @click="go('contact')">
        <span class="c-name">{{ site.name }}</span>
        <span class="c-role">{{ site.role }}</span>
        <span class="c-rows">
          <span>{{ site.email }}</span>
          <span>{{ site.based }}</span>
        </span>
        <LogoMark class="c-mark" />
        <span class="sr-only">Open Contact</span>
      </button>
    </div>

    <div class="strip">
      <b>{{ site.role }}</b>
      <span>Started in graphic design. Now I test how things work with real people.</span>
    </div>
  </div>
</template>
