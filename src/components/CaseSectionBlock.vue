<script setup lang="ts">
import PlaceholderText from '@/components/PlaceholderText.vue'
import type { CaseSection } from '@/data/caseStudies'

/** One section of a case file: label, headline, then any text, quotes, numbers, cards, list and images. */
defineProps<{ sec: CaseSection }>()

const cols = (n: number) => `cols-${Math.min(Math.max(n, 1), 4)}`
</script>

<template>
  <section class="csec">
    <span v-if="sec.label" class="k sec-k">{{ sec.label }}</span>
    <h2>{{ sec.title }}</h2>

    <div v-if="sec.quotes?.length" class="cquotes">
      <blockquote v-for="q in sec.quotes" :key="q">
        <PlaceholderText :text="q" />
      </blockquote>
    </div>

    <div v-if="sec.text?.length" class="ctext">
      <p v-for="p in sec.text" :key="p"><PlaceholderText :text="p" /></p>
    </div>

    <div v-if="sec.stats?.length" class="cstats" :class="cols(sec.stats.length)">
      <div v-for="s in sec.stats" :key="s.value + s.label">
        <b><PlaceholderText :text="s.value" /></b>
        <span><PlaceholderText :text="s.label" /></span>
        <small v-if="s.source"><PlaceholderText :text="s.source" /></small>
      </div>
    </div>

    <div v-if="sec.cards?.length" class="ccards" :class="cols(sec.cards.length)">
      <div v-for="c in sec.cards" :key="c.title" class="ccard">
        <span v-if="c.label" class="k">{{ c.label }}</span>
        <b><PlaceholderText :text="c.title" /></b>
        <p><PlaceholderText :text="c.text" /></p>
      </div>
    </div>

    <ul v-if="sec.list?.length" class="clist">
      <li v-for="item in sec.list" :key="item.title">
        <b><PlaceholderText :text="item.title" /></b>
        <span v-if="item.text"><PlaceholderText :text="item.text" /></span>
      </li>
    </ul>

    <div v-for="(row, r) in sec.images ?? []" :key="r" class="crow" :class="cols(row.length)">
      <figure v-for="im in row" :key="im.src + im.alt + (im.video ?? '')">
        <video
          v-if="im.video"
          :src="im.video"
          :poster="im.src"
          :aria-label="im.alt"
          autoplay
          muted
          loop
          playsinline
        ></video>
        <img v-else-if="im.src" :src="im.src" :alt="im.alt" loading="lazy" />
        <div v-else class="cph"><PlaceholderText :text="im.alt" /></div>
        <figcaption v-if="im.caption">{{ im.caption }}</figcaption>
      </figure>
    </div>
  </section>
</template>
