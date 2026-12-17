<script setup lang="ts">
import { site } from '@/data/site'

defineProps<{ caption?: string }>()
</script>

<template>
  <figure class="polaroid">
    <img decoding="async" :src="site.photo" :alt="`Photo of ${site.name}`" />
    <figcaption>{{ caption ?? site.photoCaption }}</figcaption>
  </figure>
</template>
