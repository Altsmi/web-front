<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { designProjects, findDesign, type DesignProject } from '@/data/designProjects'

/** A creative project lifted off the desk: big print on the left, caption card on the right. */
const props = defineProps<{ slug: string | null }>()
const emit = defineEmits<{ close: []; go: [slug: string] }>()

const shown = ref<DesignProject | undefined>(findDesign(props.slug ?? undefined))
const index = ref(0)
const fading = ref(false)
const closeBtn = ref<HTMLButtonElement>()

const on = computed(() => !!props.slug)
const images = computed(() => {
  const p = shown.value
  if (!p) return []
  return p.cover ? [{ src: p.cover, alt: p.title }, ...p.images] : p.images
})
const image = computed(() => images.value[index.value])
const multi = computed(() => images.value.length > 1)

const swap = (fn: () => void) => {
  fading.value = true
  window.setTimeout(() => {
    fn()
    fading.value = false
  }, 180)
}

watch(
  () => props.slug,
  async (slug) => {
    if (!slug) return
    const wasOpen = !!shown.value && on.value
    const apply = () => {
      shown.value = findDesign(slug)
      index.value = 0
    }
    if (wasOpen && shown.value?.slug !== slug) swap(apply)
    else apply()
    await nextTick()
    closeBtn.value?.focus({ preventScroll: true })
  },
)

/** Within a set: next print. Single print: next project. */
function step(d: number) {
  const n = images.value.length
  if (n > 1) {
    swap(() => (index.value = (index.value + d + n) % n))
    return
  }
  const i = designProjects.findIndex((p) => p.slug === shown.value?.slug)
  const nextP = designProjects[(i + d + designProjects.length) % designProjects.length]
  if (nextP) emit('go', nextP.slug)
}

function pick(i: number) {
  if (i !== index.value) swap(() => (index.value = i))
}

// Swipe left / right on touch screens.
let sx: number | null = null
const down = (e: PointerEvent) => (sx = e.clientX)
const up = (e: PointerEvent) => {
  if (sx === null) return
  const dx = e.clientX - sx
  sx = null
  if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
}

function onKey(e: KeyboardEvent) {
  if (!props.slug) return
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))
</script>

<template>
  <div
    class="lb"
    :class="{ on }"
    role="dialog"
    aria-modal="true"
    :aria-label="shown?.title ?? 'Print'"
    :inert="!on"
    @pointerdown="down"
    @pointerup="up"
  >
    <div class="dim" @click="emit('close')"></div>
    <button ref="closeBtn" type="button" class="ovx" @click="emit('close')">Close ×</button>
    <figure class="big" :class="{ pile: multi }">
      <img v-if="image" :src="image.src" :alt="image.alt" :class="{ fading }" draggable="false" />
      <figcaption>
        {{ image && 'caption' in image && image.caption ? image.caption : shown?.title }}
      </figcaption>
    </figure>
    <div v-if="shown" class="cap">
      <h2>{{ shown.title }}</h2>
      <div class="kv">
        <span class="k">Tools</span><b>{{ shown.tools.join(', ') }}</b>
      </div>
      <p v-if="shown.description">{{ shown.description }}</p>
      <template v-if="multi">
        <span class="k">In this set</span>
        <div class="thumbs">
          <button
            v-for="(im, i) in images"
            :key="im.src"
            type="button"
            :class="{ on: i === index }"
            :aria-label="`Show print ${i + 1} of ${images.length}`"
            :aria-pressed="i === index"
            @click="pick(i)"
          >
            <img :src="im.src.replace(/\.webp$/, '-thumb.webp')" alt="" />
          </button>
        </div>
      </template>
      <div class="lbnav">
        <button type="button" class="lnk" @click="step(-1)">← Prev</button>
        <button type="button" class="lnk" @click="step(1)">Next →</button>
      </div>
    </div>
  </div>
</template>
