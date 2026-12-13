<script setup lang="ts">
import { mailto, site } from '@/data/site'
</script>

<template>
  <h2 class="sh-title">Contact</h2>
  <p class="sub">{{ site.status }}</p>
  <p>Email is the fastest way to reach me.</p>
  <div class="kv">
    <span class="k">Email</span><a class="kv-a" :href="mailto()">{{ site.email }}</a>
  </div>
  <div class="kv">
    <span class="k">LinkedIn</span>
    <a class="kv-a" :href="site.linkedin" target="_blank" rel="noopener">Open profile →</a>
  </div>
  <div class="kv">
    <span class="k">Resume</span>
    <a class="kv-a" :href="site.resume" target="_blank" rel="noopener">Download PDF →</a>
  </div>
  <p class="note">say hi, I read everything.</p>
</template>
