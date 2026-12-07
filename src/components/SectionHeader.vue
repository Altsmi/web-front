<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ArrowIcon from '@/components/ArrowIcon.vue'

defineProps<{
  title: string
  linkLabel?: string
  to?: string
}>()
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-nowrap md:gap-7">
    <h2 class="text-heading shrink-0">
      <span class="hl">{{ title }}</span>
    </h2>
    <span class="rule-line mt-3 hidden flex-1 md:block" aria-hidden="true"></span>
    <RouterLink
      v-if="to && linkLabel"
      :to="to"
      class="display-caps ml-auto inline-flex shrink-0 items-center gap-2 text-base tracking-[0.06em] transition-colors hover:text-accent md:ml-0 md:text-xl"
    >
      {{ linkLabel }}
      <ArrowIcon />
    </RouterLink>
  </div>
</template>
