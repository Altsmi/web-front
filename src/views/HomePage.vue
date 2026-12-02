<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SectionHeader from '@/components/SectionHeader.vue'
import CreativeDeck from '@/components/CreativeDeck.vue'
import WorkCard from '@/components/WorkCard.vue'
import { aboutStatement, aboutIntro, background } from '@/data/about'
import { designProjects } from '@/data/designProjects'
import { uxProjects } from '@/data/uxProjects'

// The UX/UI projects shown on Home. Change the slugs to swap them.
const homeSlugs = ['ninox', 'brew']
const homeProjects = homeSlugs
  .map((slug) => uxProjects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined)

// The four creative pieces shown on Home. Change the slugs to swap them.
const creativeSlugs = ['edit-poster', 'wild-poster', 'album-poster', 'arcane-branding']
const creative = creativeSlugs
  .map((slug) => designProjects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined)
</script>

<template>
  <div class="shell flex-1 space-y-24 pt-10 md:space-y-32 md:pt-24">
    <!-- Hero -->
    <section
      aria-labelledby="hero-title"
      class="grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,26rem)] xl:items-end xl:gap-12"
    >
      <h1
        id="hero-title"
        class="text-[clamp(3.5rem,14.2vw,15.6rem)] leading-[0.95] tracking-[-0.03em]"
      >
        <span class="block">Illya-</span>
        <span class="block">Shpylka</span>
      </h1>

      <div class="space-y-6 xl:pb-2">
        <p class="text-lead">
          <span class="md:block md:text-balance">I care about the small stuff: </span>
          <span class="md:block md:text-balance">the button that's easy to find, </span>
          <span class="md:block md:text-balance">the form that works with you.</span>
        </p>
        <div class="flex flex-col gap-3 md:flex-row md:flex-wrap">
          <RouterLink to="/work" class="btn btn-solid">View work</RouterLink>
          <a
            href="/Illya_Shpylka_Resume_UX-UI.pdf"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-outline"
          >
            Resume
          </a>
        </div>
      </div>
    </section>

    <!-- UX/UI work -->
    <section class="space-y-8 md:space-y-10">
      <SectionHeader title="UX/UI work:" link-label="All work" to="/work" />
      <ul class="grid gap-12 md:grid-cols-2 md:gap-8">
        <li v-for="project in homeProjects" :key="project.slug">
          <WorkCard :project="project" />
        </li>
      </ul>
    </section>

    <!-- Creative work -->
    <section class="space-y-8 md:space-y-10">
      <SectionHeader title="Creative work:" link-label="Full grid" to="/creative" />
      <CreativeDeck :projects="creative" />
    </section>
    <!-- About -->
    <section
      class="rule-top grid gap-10 pt-10 md:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] md:gap-16 md:pt-16"
    >
      <div class="space-y-8">
        <h2 id="about-title" class="text-statement">{{ aboutStatement }}</h2>
        <p class="text-lead max-w-3xl">{{ aboutIntro[0] }}</p>
        <ul class="rule-top">
          <li
            v-for="row in background.slice(0, 3)"
            :key="row.title"
            class="grid grid-cols-[6rem_1fr] items-baseline gap-4 border-b border-line py-4 md:grid-cols-[8rem_1fr]"
          >
            <span class="text-caption text-quiet uppercase">{{ row.label }}</span>
            <span class="font-medium">{{ row.title }}, {{ row.meta }}</span>
          </li>
        </ul>
        <RouterLink to="/about" class="btn btn-outline">More about me</RouterLink>
      </div>
      <img
        src="/Illya.webp"
        alt="Illya Shpylka"
        class="aspect-420/572 w-full bg-soft object-cover md:order-2"
      />
    </section>
  </div>
</template>
