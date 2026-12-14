<script setup lang="ts">
import ToolStamps from '@/components/ToolStamps.vue'
import { aboutIntro, aboutStatement } from '@/data/about'
</script>

<template>
  <h2 class="sh-title">About</h2>
  <p class="sub">The short version</p>
  <p class="lead-line">{{ aboutStatement }}</p>
  <p v-for="line in aboutIntro" :key="line">{{ line }}</p>
  <div class="kv"><span class="k">Now</span><b>Open to junior UX/UI roles</b></div>
  <ToolStamps />
</template>
