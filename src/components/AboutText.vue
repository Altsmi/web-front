<script setup lang="ts">
import { aboutIntro, aboutStatement, tools } from '@/data/about'
import { site } from '@/data/site'
</script>

<template>
  <h2 class="sh-title">About</h2>
  <p class="sub">The short version</p>
  <p class="lead-line">{{ aboutStatement }}</p>
  <p v-for="line in aboutIntro" :key="line">{{ line }}</p>
  <div class="kv"><span class="k">Now</span><b>Open to junior UX/UI roles</b></div>
  <div class="kv">
    <span class="k">Based</span><b>{{ site.based }}</b>
  </div>
  <div class="kv">
    <span class="k">Tools</span><b>{{ tools.join(', ') }}</b>
  </div>
</template>
