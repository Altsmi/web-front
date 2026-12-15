<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

// Split out every "[...]" (a placeholder, shown in red) and "**...**" (shown bold).
const parts = computed(() =>
  props.text
    .split(/(\[[^\]]*\]?|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((t) =>
      t.startsWith('**') && t.endsWith('**') && t.length > 4
        ? { t: t.slice(2, -2), kind: 'b' }
        : { t, kind: t.startsWith('[') ? 'ph' : '' },
    ),
)
</script>

<!-- Text in "[brackets]" is a placeholder: it shows in red until it's replaced. "**text**" is bold. -->
<template>
  <span
    ><template v-for="(p, i) in parts" :key="i"
      ><strong v-if="p.kind === 'b'">{{ p.t }}</strong
      ><span v-else :class="{ ph: p.kind === 'ph' }">{{ p.t }}</span></template
    ></span
  >
</template>
