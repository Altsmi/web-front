<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Lettering } from '@/data/lettering'

/**
 * Big hand-drawn lettering, drawn from the vector shapes in the Figma file.
 * The text is also in the page for screen readers and search engines.
 * With `drop`, every letter is its own group, so the letters can drop in one after another
 * and the highlighter bar swipes in behind them (see .glyph and .swipe-bar in style.css).
 */
const props = defineProps<{
  letters: Lettering
  label: string
  /** Animate letter by letter. */
  drop?: boolean
  /** Position of the first letter in the opening sequence, so a second word starts after the first. */
  offset?: number
}>()

const uid = useId()

interface Glyph {
  fill: string
  ghost: string
  pen: string
}

/** Cut a path into its subpaths (every one starts with M). */
const subpaths = (d: string) => d.split(/(?=M)/).filter(Boolean)

/** Bounding box of a path made of absolute M/L/C/Z commands. */
function box(d: string) {
  const n = d.match(/-?\d*\.?\d+/g)?.map(Number) ?? []
  const xs = n.filter((_, i) => i % 2 === 0)
  const ys = n.filter((_, i) => i % 2 === 1)
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

/**
 * Group the shapes into letters. A hole (the inside of A or P) sits inside another shape,
 * so it goes with that letter. The ghost and pen outlines have the same shapes in the same order.
 */
const glyphs = computed<Glyph[] | null>(() => {
  if (!props.drop) return null
  const fill = subpaths(props.letters.fill)
  const ghost = subpaths(props.letters.ghost)
  const pen = subpaths(props.letters.pen)
  if (fill.length !== ghost.length || fill.length !== pen.length) return null

  const boxes = fill.map(box)
  const owner = boxes.map((b, i) =>
    boxes.findIndex(
      (o, j) => j !== i && o.x0 <= b.x0 && o.x1 >= b.x1 && o.y0 <= b.y0 && o.y1 >= b.y1,
    ),
  )
  const outers = boxes
    .map((b, i) => ({ i, x: b.x0 }))
    .filter((o) => owner[o.i] === -1)
    .sort((a, b) => a.x - b.x)

  return outers.map(({ i }) => {
    const parts = fill.map((_, j) => j).filter((j) => j === i || owner[j] === i)
    const join = (list: string[]) => parts.map((j) => list[j]).join('')
    return { fill: join(fill), ghost: join(ghost), pen: join(pen) }
  })
})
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
      <defs v-if="!glyphs">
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
      <g :class="{ 'swipe-bar': drop }" :style="drop ? { '--i': offset ?? 0 } : undefined">
        <rect
          v-if="letters.swipe"
          :x="letters.swipe.x"
          :y="letters.swipe.y"
          :width="letters.swipe.w"
          :height="letters.swipe.h"
          :transform="`rotate(${letters.swipe.r} ${letters.swipe.x} ${letters.swipe.y})`"
          fill="#EC5D3D"
        />
      </g>
      <template v-if="!glyphs">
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
      </template>
      <template v-else>
        <defs>
          <template v-for="(g, k) in glyphs" :key="k">
            <path :id="`${uid}-g${k}`" :d="g.ghost" />
            <path :id="`${uid}-p${k}`" :d="g.pen" />
            <mask
              :id="`${uid}-gm${k}`"
              maskUnits="userSpaceOnUse"
              x="-20"
              y="-20"
              :width="letters.w + 40"
              :height="letters.h + 40"
            >
              <rect x="-20" y="-20" :width="letters.w + 40" :height="letters.h + 40" fill="#fff" />
              <use :href="`#${uid}-g${k}`" fill="#000" />
            </mask>
            <mask
              :id="`${uid}-pm${k}`"
              maskUnits="userSpaceOnUse"
              x="-20"
              y="-20"
              :width="letters.w + 40"
              :height="letters.h + 40"
            >
              <rect x="-20" y="-20" :width="letters.w + 40" :height="letters.h + 40" fill="#fff" />
              <use :href="`#${uid}-p${k}`" fill="#000" />
            </mask>
          </template>
        </defs>
        <g v-for="(g, k) in glyphs" :key="k" class="glyph" :style="{ '--i': k + (offset ?? 0) }">
          <path :d="g.fill" fill="#141414" />
          <use
            :href="`#${uid}-g${k}`"
            fill="none"
            stroke="#141414"
            stroke-opacity="0.35"
            stroke-width="3.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            :mask="`url(#${uid}-gm${k})`"
          />
          <use
            :href="`#${uid}-p${k}`"
            fill="none"
            stroke="#141414"
            stroke-width="5.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            :mask="`url(#${uid}-pm${k})`"
          />
        </g>
      </template>
    </svg>
  </span>
</template>
