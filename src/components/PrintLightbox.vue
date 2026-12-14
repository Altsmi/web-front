<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { designProjects, findDesign, thumbOf, type DesignProject } from '@/data/designProjects'

/**
 * A creative project lifted off the desk: the print on the left, caption card on the right.
 * The print's paper takes the shape of each image, and resizes as you move through a set.
 */
const props = defineProps<{ slug: string | null }>()
const emit = defineEmits<{ close: []; go: [slug: string] }>()

const shown = ref<DesignProject | undefined>(findDesign(props.slug ?? undefined))
const index = ref(0)
const fading = ref(false)
const closeBtn = ref<HTMLButtonElement>()
const img = ref<HTMLImageElement>()
/** Width / height of the image on show. The paper sizes itself from it in CSS. */
const ar = ref(0.8)

const on = computed(() => !!props.slug)
const images = computed(() => {
  const p = shown.value
  if (!p) return []
  return p.cover ? [{ src: p.cover, alt: p.title }, ...p.images] : p.images
})
const image = computed(() => images.value[index.value])
const multi = computed(() => images.value.length > 1)

/** Fade the print out, change it, and fade back in once the new image has loaded. */
const swap = (fn: () => void) => {
  fading.value = true
  window.setTimeout(async () => {
    fn()
    await nextTick()
    if (img.value?.complete) loaded()
  }, 180)
}

function loaded() {
  const el = img.value
  if (el?.naturalWidth) ar.value = el.naturalWidth / el.naturalHeight
  fading.value = false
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
    <div class="lb-row">
      <figure class="big" :class="{ pile: multi }" :style="{ '--ar': ar }">
        <img
          v-if="image"
          ref="img"
          :src="image.src"
          :alt="image.alt"
          :class="{ fading }"
          draggable="false"
          @load="loaded"
          @error="loaded"
        />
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
              <img :src="thumbOf(im.src)" alt="" />
            </button>
          </div>
        </template>
        <div class="lbnav">
          <button type="button" class="lnk" @click="step(-1)">← Prev</button>
          <button type="button" class="lnk" @click="step(1)">Next →</button>
        </div>
      </div>
    </div>
  </div>
</template>
