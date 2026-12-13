<script setup lang="ts">
import { site } from '@/data/site'
</script>

<template>
  <figure class="polaroid">
    <img decoding="async" :src="site.photo" :alt="`Photo of ${site.name}`" />
    <figcaption>{{ site.photoCaption }}</figcaption>
  </figure>
</template>
