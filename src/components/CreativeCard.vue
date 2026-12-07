<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { imageSizes } from '@/data/imageSizes'
import { useGalleryViewer } from '@/composables/useGalleryViewer'
import type { DesignProject } from '@/data/designProjects'

const props = defineProps<{
  project: DesignProject
  /** Load right away. Use for the first cards on the page. */
  eager?: boolean
  /** Position in the grid. Decides how the print is turned and what holds it up. */
  index?: number
}>()

// Each print is turned a little differently, like they were pinned up by hand.
const tilts = ['-1.2deg', '1deg', '-0.6deg', '1.4deg']
const tilt = computed(() => tilts[(props.index ?? 0) % tilts.length])
const holder = computed(() => ((props.index ?? 0) % 3 === 1 ? 'pin' : 'tape'))

const { open } = useGalleryViewer()
const cover = computed(() => props.project.images[0])
/** Small copy for the grid. The big one is used only in the zoom viewer. */
const thumb = (src: string) =>
  src.startsWith('/design_img/') ? src.replace(/\.webp$/, '-thumb.webp') : src
const tags = computed(() => props.project.tools)
/** Width and height let the browser keep the space before the image loads. */
const size = computed(() => (cover.value ? imageSizes[cover.value.src] : undefined))
const loaded = ref(false)
const img = ref<HTMLImageElement | null>(null)
onMounted(() => {
  if (img.value?.complete) loaded.value = true
})
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
</script>

<template>
  <button
    v-if="cover"
    type="button"
    class="group relative block w-full rotate-(--r) bg-white p-3 pb-4 text-left shadow-[5px_10px_22px_rgb(0_0_0/0.26)] transition-[rotate,translate] duration-300 hover:-translate-y-1 hover:rotate-0 motion-reduce:transition-none"
    :style="{ '--r': tilt }"
    data-cursor="Open"
    :aria-label="`${project.title}, ${project.images.length} images`"
    @click="open(project, 0, $event.currentTarget as HTMLElement)"
  >
    <i :class="holder" aria-hidden="true"></i>
    <span
      v-sketch="{ w: 3 }"
      class="relative block overflow-hidden bg-soft"
      :class="cover.video ? 'aspect-square' : ''"
    >
      <img
        ref="img"
        :src="thumb(cover.src)"
        :alt="cover.alt"
        :width="size?.[0]"
        :height="size?.[1]"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : 'auto'"
        decoding="async"
        class="block w-full transition-[opacity,transform] duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        :class="[
          cover.video ? 'absolute inset-0 h-full object-cover' : 'h-auto',
          loaded ? 'opacity-100' : 'opacity-0',
        ]"
        @load="loaded = true"
        @error="loaded = true"
      />
      <video
        v-if="cover.video"
        :src="cover.video"
        :poster="thumb(cover.src)"
        :autoplay="!reduceMotion"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover"
        muted
        loop
        playsinline
        preload="metadata"
        tabindex="-1"
        aria-hidden="true"
      ></video>
    </span>
    <span class="font-note mt-3 block px-1 text-3xl leading-[1.1] font-bold">
      {{ project.title }}
    </span>
    <span class="text-caption text-quiet block px-1">{{ tags.join(' · ') }}</span>
  </button>
</template>
