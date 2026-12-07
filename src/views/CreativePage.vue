<script setup lang="ts">
import CreativeCard from '@/components/CreativeCard.vue'
import { designProjects } from '@/data/designProjects'
</script>

<template>
  <div class="shell flex-1 space-y-16 pt-10 pb-8 md:space-y-20 md:pt-16">
    <header class="space-y-3">
      <p class="text-caption text-quiet" v-reveal>Graphic design</p>
      <h1 class="marker text-[clamp(2.9rem,7.4vw,6.9rem)] tracking-[0.07em]">
        <span class="hl">Creative:</span>
      </h1>
      <p class="text-lead max-w-2xl pt-3" v-reveal="100">
        Graphic design, posters and brand work. The side of me that cares about type and layout.
      </p>
    </header>

    <ul class="columns-1 gap-x-10 md:columns-2 lg:columns-3">
      <li
        v-for="(project, index) in designProjects"
        :key="project.slug"
        v-reveal="(index % 3) * 120"
        class="mb-14 break-inside-avoid"
      >
        <CreativeCard :project="project" :eager="index < 4" :index="index" />
      </li>
    </ul>
  </div>
</template>
