<script setup lang="ts">
import { ref } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'

/** The case result, folded into the paper. Unfold it to read. */
defineProps<{ text: string }>()
const open = ref(false)
</script>

<template>
  <div class="rflap" :class="{ open }">
    <div class="rf-card">
      <div class="rf-front" :inert="!open">
        <span class="k">The result</span>
        <p><PlaceholderText :text="text" /></p>
        <button type="button" class="lnk" @click="open = false">← Fold it back</button>
      </div>
      <button
        type="button"
        class="rf-back"
        :aria-expanded="open"
        :tabindex="open ? -1 : 0"
        @click="open = true"
      >
        <b>The result</b>
        <span>Unfold →</span>
      </button>
    </div>
  </div>
</template>
