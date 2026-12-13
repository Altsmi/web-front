<script setup lang="ts">
import { isPlaceholder } from '@/data/caseStudies'

defineProps<{ text: string }>()
</script>

<!-- Text that starts with "[" is a placeholder: it shows in red until it's replaced. -->
<template>
  <span :class="{ ph: isPlaceholder(text) }">{{ text }}</span>
</template>
