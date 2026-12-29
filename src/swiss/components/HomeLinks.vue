<script setup lang="ts">
/** About me and the contact links as one set: a list on desktop, four boxes to tap elsewhere. */
import { useRouter } from 'vue-router'
import { site } from '@/data/site'
import type { Mode } from '../layout'

defineProps<{ mode: Mode }>()
const router = useRouter()
function about(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  router.push('/about')
}
const out = [
  { t: 'Resume', href: site.resume },
  { t: 'LinkedIn', href: site.linkedin },
]
</script>

<template>
  <nav class="hl" :class="mode" aria-label="About and contact">
    <a href="/about" class="first" @click="about">
      About me
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </a>
    <a :href="`mailto:${site.email}`">
      Email
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    </a>
    <a v-for="l in out" :key="l.t" :href="l.href" target="_blank" rel="noopener">
      <span>{{ l.t }}<span class="sr-only"> (opens in a new tab)</span></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
    </a>
  </nav>
</template>
