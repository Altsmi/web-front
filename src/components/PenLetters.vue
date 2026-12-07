<script setup lang="ts">
import { useId } from 'vue'
import type { Lettering } from '@/data/lettering'

/**
 * Big hand-drawn lettering, drawn from the vector shapes in the Figma file.
 * The text is also in the page for screen readers and search engines.
 */
defineProps<{ letters: Lettering; label: string }>()

const uid = useId()
</script>

<template>
  <span class="pen-letters block">
    <span class="sr-only">{{ label }}</span>
    <svg
      :viewBox="`0 0 ${letters.w} ${letters.h}`"
      :width="letters.w"
      :height="letters.h"
      class="block overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path :id="`${uid}-g`" :d="letters.ghost" />
        <path :id="`${uid}-p`" :d="letters.pen" />
        <!-- each outline only shows on the outside of its own letters -->
        <mask
          :id="`${uid}-gm`"
          maskUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          :width="letters.w + 40"
          :height="letters.h + 40"
        >
          <rect x="-20" y="-20" :width="letters.w + 40" :height="letters.h + 40" fill="#fff" />
          <use :href="`#${uid}-g`" fill="#000" />
        </mask>
        <mask
          :id="`${uid}-pm`"
          maskUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          :width="letters.w + 40"
          :height="letters.h + 40"
        >
          <rect x="-20" y="-20" :width="letters.w + 40" :height="letters.h + 40" fill="#fff" />
          <use :href="`#${uid}-p`" fill="#000" />
        </mask>
      </defs>
      <rect
        v-if="letters.swipe"
        :x="letters.swipe.x"
        :y="letters.swipe.y"
        :width="letters.swipe.w"
        :height="letters.swipe.h"
        :transform="`rotate(${letters.swipe.r} ${letters.swipe.x} ${letters.swipe.y})`"
        fill="#EC5D3D"
      />
      <path :d="letters.fill" fill="#141414" />
      <use
        :href="`#${uid}-g`"
        fill="none"
        stroke="#141414"
        stroke-opacity="0.35"
        stroke-width="3.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        :mask="`url(#${uid}-gm)`"
      />
      <use
        :href="`#${uid}-p`"
        fill="none"
        stroke="#141414"
        stroke-width="5.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        :mask="`url(#${uid}-pm)`"
      />
    </svg>
  </span>
</template>
