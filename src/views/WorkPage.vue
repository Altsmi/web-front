<script setup lang="ts">
import WorkCard from '@/components/WorkCard.vue'
import { visibleProjects } from '@/data/uxProjects'
</script>

<template>
  <div class="shell flex-1 space-y-16 pt-10 pb-16 md:space-y-20 md:pt-16 md:pb-24">
    <header class="space-y-3">
      <p class="text-caption text-quiet" v-reveal>UX/UI</p>
      <h1 class="marker text-[clamp(2.9rem,7.4vw,6.9rem)] tracking-[0.07em]">
        <span class="hl">Work:</span>
      </h1>
      <p class="text-lead max-w-2xl pt-3" v-reveal="100">
        Projects built end to end. Open any project to see the case study.
      </p>
    </header>

    <ul class="grid gap-14 md:grid-cols-2 md:gap-10">
      <li v-for="(project, index) in visibleProjects" :key="project.slug" v-reveal="index * 120">
        <WorkCard :project="project" />
      </li>
      <!-- An empty frame for the next one -->
      <li
        v-sketch.dashed
        class="font-note text-quiet relative hidden min-h-72 place-items-center text-[1.9rem] md:grid"
      >
        next one is cooking…
      </li>
    </ul>
  </div>
</template>
