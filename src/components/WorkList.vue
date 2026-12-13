<script setup lang="ts">
import { caseStudies, comingSoon } from '@/data/caseStudies'

defineProps<{ active: string }>()
defineEmits<{ pick: [slug: string] }>()
</script>

<template>
  <h2 class="sh-title">Work</h2>
  <p class="sub">UX/UI case files</p>
  <button
    v-for="c in caseStudies"
    :key="c.slug"
    type="button"
    class="row"
    :class="{ on: c.slug === active }"
    :aria-pressed="c.slug === active"
    @click="$emit('pick', c.slug)"
  >
    <b>{{ c.title }}</b
    ><i>{{ c.kind }}</i>
  </button>
  <div v-for="c in comingSoon" :key="c.title" class="row muted">
    <b>{{ c.title }}</b
    ><i>{{ c.note }}</i>
  </div>
  <p class="note">pick a file, then open it.</p>
</template>
