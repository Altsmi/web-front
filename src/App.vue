<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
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

// First visit: the cover opens itself once, so people see it's a binder and land on the work.
// Later visits start closed. Any click, key or navigation first cancels it.
const SEEN = 'binder-opened'
const router = useRouter()
const seen = () => {
  try {
    return localStorage.getItem(SEEN) === '1'
  } catch {
    return true
  }
}
const remember = () => {
  try {
    localStorage.setItem(SEEN, '1')
  } catch {
    /* private mode: just open every time */
  }
}
let autoT = 0
const cancelAuto = () => {
  window.clearTimeout(autoT)
  removeEventListener('pointerdown', cancelAuto)
  removeEventListener('keydown', cancelAuto)
}
watch(section, (s) => {
  if (s !== 'cover') {
    remember()
    cancelAuto()
  }
})
onMounted(async () => {
  await router.isReady()
  if (section.value !== 'cover') return remember()
  if (seen()) return
  addEventListener('pointerdown', cancelAuto)
  addEventListener('keydown', cancelAuto)
  autoT = window.setTimeout(() => {
    cancelAuto()
    if (section.value === 'cover') go('work')
  }, 1200)
})
onBeforeUnmount(cancelAuto)
</script>

<template>
  <main>
    <h1 class="sr-only">Illya Shpylka, UX/UI designer</h1>
    <BinderMobile v-if="mobile" :file="file" @file="file = $event" />
    <BinderDesk v-else :file="file" @file="file = $event" />
  </main>
</template>
