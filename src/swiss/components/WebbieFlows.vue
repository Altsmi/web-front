<script setup lang="ts">
/** One clickable Webbie flow on X or WhatsApp: a small page of its own, in a picture slot. */
defineProps<{ w: number; h: number; alt?: string; active: boolean; demo?: string }>()
</script>

<template>
  <iframe
    class="flows"
    :src="`/projects/webbie/flows/index.html?embed&flow=${demo}`"
    :title="alt"
    loading="lazy"
  />
</template>

<style scoped>
.flows {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
