<script setup lang="ts">
import { background } from '@/data/about'
import { site } from '@/data/site'
</script>

<template>
  <div class="resume">
    <span class="rstamp" aria-hidden="true">Résumé</span>
    <h3>Experience</h3>
    <div v-for="row in background" :key="row.title + row.meta" class="job">
      <span class="k">{{ row.label }}</span>
      <div>
        <b>{{ row.title }}</b
        ><span class="jm">{{ row.meta }}</span>
      </div>
    </div>
    <a class="btn" :href="site.resume" target="_blank" rel="noopener">Download résumé (PDF) →</a>
  </div>
</template>
