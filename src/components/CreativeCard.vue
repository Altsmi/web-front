<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { imageSizes } from '@/data/imageSizes'
import { useGalleryViewer } from '@/composables/useGalleryViewer'
import type { DesignProject } from '@/data/designProjects'

const props = defineProps<{
  project: DesignProject
  /** Load right away. Use for the first cards on the page. */
  eager?: boolean
}>()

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
    class="group block w-full border-2 border-soft p-2 text-left"
    data-cursor="Open"
    :aria-label="`${project.title}, ${project.images.length} images`"
    @click="open(project, 0, $event.currentTarget as HTMLElement)"
  >
    <span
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
      <span class="absolute inset-x-3 bottom-3 flex flex-wrap gap-1.5">
        <span class="text-ui bg-paper px-3 py-1.5 text-xs text-ink">{{ project.title }}</span>
        <span v-for="tag in tags" :key="tag" class="text-ui bg-ink px-3 py-1.5 text-xs text-paper">
          {{ tag }}
        </span>
      </span>
    </span>
  </button>
</template>
