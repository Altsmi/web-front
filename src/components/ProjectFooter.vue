<script setup lang="ts">
import ArrowIcon from '@/components/ArrowIcon.vue'
import { RouterLink } from 'vue-router'
import { projectPath, type Project } from '@/data/uxProjects'

defineProps<{ next?: Project }>()
</script>

<template>
  <nav aria-label="Project navigation" class="rule-top">
    <div class="shell flex flex-wrap items-center justify-between gap-8 py-10 md:py-16">
      <RouterLink to="/work" class="text-ui inline-flex items-center gap-2 hover:text-accent">
        <ArrowIcon dir="left" />
        Back to work
      </RouterLink>
      <RouterLink
        v-if="next"
        v-sketch.btn
        :to="projectPath(next)"
        :aria-label="`Next project: ${next.title}`"
        class="btn btn-solid"
      >
        Next project: {{ next.title }}
        <ArrowIcon />
      </RouterLink>
    </div>
  </nav>
</template>
