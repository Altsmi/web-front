<script setup lang="ts">
import PrintLightbox from '@/components/PrintLightbox.vue'
import { useFolder } from '@/composables/useFolder'

/**
 * The open print, wired to the URL on its own. Opening a print then only renders this,
 * not the whole binder around it.
 */
const { printSlug, closePrint, stepPrint } = useFolder()
</script>

<template>
  <PrintLightbox :slug="printSlug" @close="closePrint" @go="stepPrint" />
</template>
