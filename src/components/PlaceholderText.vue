<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

// Split out every "[...]" so a placeholder inside a sentence shows in red too.
const parts = computed(() =>
  props.text
    .split(/(\[[^\]]*\]?)/)
    .filter(Boolean)
    .map((t) => ({ t, ph: t.startsWith('[') })),
)
</script>

<!-- Text in "[brackets]" is a placeholder: it shows in red until it's replaced. -->
<template>
  <span
    ><span v-for="(p, i) in parts" :key="i" :class="{ ph: p.ph }">{{ p.t }}</span></span
  >
</template>
