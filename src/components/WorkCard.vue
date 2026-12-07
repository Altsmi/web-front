<script setup lang="ts">
import ArrowIcon from '@/components/ArrowIcon.vue'
import { useProjectLink } from '@/composables/useProjectLink'
import { projectPath, type Project } from '@/data/uxProjects'

const props = defineProps<{ project: Project }>()
const { tag, attrs, isExternal } = useProjectLink(() => projectPath(props.project))
</script>

<template>
  <div class="relative">
    <component :is="tag" v-bind="attrs" class="group block space-y-5" data-cursor="View">
      <!-- Drawn frame with a hatched shadow, like a sketched screen -->
      <div
        v-sketch.thick
        class="hatch-shadow aspect-656/420 overflow-hidden bg-soft transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[0.7deg]"
      >
        <img
          :src="project.preview ?? project.image"
          :alt="project.previewAlt ?? project.alt"
          class="h-full w-full object-cover"
        />
      </div>

      <div class="space-y-1 pt-3">
        <h3 class="text-card">
          <span class="hl">{{ project.title }}</span>
        </h3>
        <p v-if="project.kind" class="text-caption text-quiet">UX/UI · {{ project.kind }}</p>
      </div>

      <span class="link text-ui inline-flex items-center gap-3 group-hover:text-accent">
        View work
        <ArrowIcon :dir="isExternal ? 'up-right' : 'right'" />
      </span>
    </component>

    <!-- Sticky note you can move around. It sits outside the link, so dragging never opens it.
         The layer has the same shape as the image, so the note's position is a % of the image. -->
    <div v-if="project.note" class="pointer-events-none absolute inset-x-0 top-0 aspect-656/420">
      <p
        v-drag
        class="sticky-note phys pointer-events-auto absolute z-10 w-[26%] min-w-40 max-lg:right-3! max-md:w-[48%] max-md:min-w-0"
        :style="{
          top: project.note.top,
          right: project.note.right,
          '--r': project.note.tilt,
          '--c': project.note.color,
        }"
      >
        {{ project.note.text }}
      </p>
    </div>

    <!-- Margin scribbles, e.g. a HandNote or a doodle -->
    <slot />
  </div>
</template>
