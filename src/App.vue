<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BinderDesk from '@/components/BinderDesk.vue'
import BinderMobile from '@/components/BinderMobile.vue'
import { useFolder } from '@/composables/useFolder'
import { useMedia } from '@/composables/useMedia'
import { caseStudies } from '@/data/caseStudies'

const mobile = useMedia('(max-width: 899px)')
const { section, caseSlug, printSlug, go, closeCase, closePrint } = useFolder()

// Which case sheet is on top of the Work stack.
const file = ref(caseSlug.value ?? caseStudies[0]!.slug)
watch(caseSlug, (s) => {
  if (s) file.value = s
})

function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (printSlug.value) closePrint()
  else if (caseSlug.value) closeCase()
  else if (section.value !== 'cover') go('cover')
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
</script>

<template>
  <main>
    <h1 class="sr-only">Illya Shpylka, UX/UI designer</h1>
    <BinderMobile v-if="mobile" :file="file" @file="file = $event" />
    <BinderDesk v-else :file="file" @file="file = $event" />
  </main>
</template>
