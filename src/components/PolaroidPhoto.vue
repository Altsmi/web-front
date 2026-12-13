<script setup lang="ts">
import { site } from '@/data/site'
</script>

<template>
  <figure class="polaroid">
    <img :src="site.photo" :alt="`Photo of ${site.name}`" />
    <figcaption>{{ site.photoCaption }}</figcaption>
  </figure>
</template>
