<script setup lang="ts">
import SectionHeader from '@/components/SectionHeader.vue'

type Favorite = {
  label: string
  value: string
  image: string
  alt: string
}

// How far each print is turned, in degrees
const tilts = ['-2deg', '1.5deg', '-1deg']

// Images live in /public/about/
const favorites: Favorite[] = [
  {
    label: 'Favorite movie',
    value: 'Birdman',
    image: '/about/movie.webp',
    alt: 'Birdman movie poster',
  },
  {
    label: 'Favorite song',
    value: 'Bottom',
    image: '/about/song.webp',
    alt: 'Undertow album cover',
  },
  { label: 'My cat', value: 'Dexter', image: '/about/cat.webp', alt: 'Dexter, my cat' },
]
</script>

<template>
  <section class="space-y-10">
    <SectionHeader title="A bit about me:" />
    <ul class="grid gap-10 md:grid-cols-3">
      <!-- Little prints you can pick up and move around -->
      <li
        v-for="(item, index) in favorites"
        :key="item.label"
        v-drag
        class="phys relative bg-white p-3 pb-5 shadow-[5px_10px_22px_rgb(0_0_0/0.26)]"
        :style="{ '--r': tilts[index] }"
      >
        <i :class="index === 1 ? 'pin' : 'tape'" aria-hidden="true"></i>
        <div v-sketch.frame class="aspect-4/3 w-full bg-soft">
          <img
            :src="item.image"
            :alt="item.alt"
            class="h-full w-full object-cover"
            loading="lazy"
            draggable="false"
          />
        </div>
        <div class="mt-4 space-y-1 px-1">
          <p class="text-caption text-quiet uppercase">{{ item.label }}</p>
          <p class="text-card leading-none!">{{ item.value }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
