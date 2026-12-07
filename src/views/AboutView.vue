<script setup lang="ts">
import AboutFavorites from '@/components/AboutFavorites.vue'
import ArrowIcon from '@/components/ArrowIcon.vue'
import HandNote from '@/components/HandNote.vue'
import XBox from '@/components/XBox.vue'
import { aboutIntro, aboutStatement, background } from '@/data/about'

// The statement is shown in three lines, the last one highlighted.
const lines = ['From Ukraine to Toronto,', 'through graphic design', 'and coffee.']
</script>

<template>
  <div class="shell flex-1 space-y-20 pt-10 pb-16 md:space-y-24 md:pt-16 md:pb-24">
    <header class="space-y-4">
      <p class="text-caption text-quiet" v-reveal>About</p>
      <h1
        class="text-[clamp(1.75rem,3.8vw,3.4rem)] leading-[1.32] tracking-[0.05em]"
        :aria-label="aboutStatement"
      >
        <span v-for="(line, index) in lines" :key="line" class="block" aria-hidden="true">
          <span v-if="index === lines.length - 1" class="hl">{{ line }}</span>
          <template v-else>{{ line }}</template>
        </span>
      </h1>
    </header>

    <section class="grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] md:gap-16">
      <div class="space-y-8">
        <p v-for="paragraph in aboutIntro" :key="paragraph" v-reveal class="text-lead max-w-3xl">
          {{ paragraph }}
        </p>
        <ul class="rule-top">
          <li
            v-for="(row, index) in background"
            :key="row.title"
            v-reveal="index * 80"
            class="rule-bottom grid grid-cols-[2.25rem_1fr] items-center gap-x-4 gap-y-1 py-4 md:grid-cols-[2.25rem_8rem_1fr]"
          >
            <XBox />
            <span class="text-caption text-quiet uppercase">{{ row.label }}</span>
            <span class="col-start-2 md:col-start-auto">
              <b class="font-bold">{{ row.title }}</b> · {{ row.meta }}
            </span>
          </li>
        </ul>
        <a
          v-sketch.btn
          href="/Illya_Shpylka_Resume_UX-UI.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-outline"
        >
          Resume
          <ArrowIcon dir="up-right" />
        </a>
      </div>

      <div class="relative pb-24">
        <div v-sketch.thick class="hatch-shadow aspect-520/660 w-full bg-soft">
          <img src="/Illya.webp" alt="Illya Shpylka" class="h-full w-full object-cover" />
        </div>
        <HandNote
          class="bottom-6 left-8 -rotate-2"
          view-box="0 0 110 50"
          arrow-class="-top-9 left-52 h-12 w-28"
          :paths="['M4 40 C 30 40, 70 30, 100 8', 'M82 6 L101 7 L96 25']"
        >
          ok this is me.
        </HandNote>
      </div>
    </section>

    <AboutFavorites />
  </div>
</template>
