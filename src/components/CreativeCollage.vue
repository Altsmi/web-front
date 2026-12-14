<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useFolder } from '@/composables/useFolder'
import { deskImage, designProjects, thumbOf } from '@/data/designProjects'

/**
 * Prints taped to the Creative divider. Each slot is [x, y, width, height, tilt].
 * There is one slot per project. Add a slot when you add a project.
 */
const props = defineProps<{ mobile?: boolean }>()
defineEmits<{ open: [slug: string] }>()

// Desktop: px on the 600 × 740 divider.
const DESK: number[][] = [
  [16, 22, 300, 250, -2],
  [300, 30, 272, 200, 2.5],
  [20, 262, 250, 172, 1.5],
  [255, 222, 168, 212, -3],
  [408, 226, 168, 160, 2],
  [468, 140, 110, 92, 6],
  [28, 430, 180, 200, -1.5],
  [196, 420, 212, 150, 2],
  [404, 372, 176, 222, -2],
  [150, 388, 112, 84, -5],
  [200, 556, 172, 170, 1],
  [22, 612, 170, 118, 3],
  [362, 572, 218, 156, -1],
]
// Mobile: x and width in % of the sheet, y and height in px.
const MOB: number[][] = [
  [0, 0, 56, 180, -2],
  [53, 25, 47, 148, 2.5],
  [3, 194, 44, 115, 1.5],
  [47, 184, 53, 107, -3],
  [50, 302, 50, 164, 2],
  [0, 344, 47, 98, 4],
  [3, 456, 56, 164, -1.5],
  [61, 480, 39, 123, 2],
  [0, 631, 44, 90, -4],
  [47, 617, 53, 172, 1],
  [3, 738, 41, 131, 3],
  [47, 804, 53, 107, -1],
  [12, 871, 44, 82, -3],
]

const prints = computed(() =>
  designProjects.map((p, i) => {
    const slots = props.mobile ? MOB : DESK
    const [x, y, w, h, r] = slots[i % slots.length]!
    const dy = Math.floor(i / slots.length) * (props.mobile ? 980 : 0) // extra projects go below
    const style = props.mobile
      ? { left: `${x}%`, top: `${y! + dy}px`, width: `${w}%`, height: `${h}px` }
      : { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }
    return { p, img: thumbOf(deskImage(p)), style: { ...style, '--r': `${r}deg` } }
  }),
)
/**
 * The print that is lifted off the board. It leaves its tape and an outline behind.
 * When it's put back, wait for it to fly home before showing it again.
 */
const { printSlug } = useFolder()
const out = ref(printSlug.value)
let timer = 0
watch(printSlug, (slug) => {
  clearTimeout(timer)
  if (slug) out.value = slug
  else timer = window.setTimeout(() => (out.value = null), 520)
})

const height = computed(() =>
  props.mobile ? `${Math.ceil(designProjects.length / MOB.length) * 980}px` : undefined,
)
</script>

<template>
  <div class="collage" :style="{ height }">
    <template v-for="{ p, img, style } in prints" :key="p.slug">
      <span v-if="out === p.slug" class="ghost" :style="style" aria-hidden="true">
        <span class="tp"></span>
      </span>
      <button
        type="button"
        class="print"
        :class="{ pile: p.images.length + (p.cover ? 1 : 0) > 1, gone: out === p.slug }"
        :style="style"
        :data-slug="p.slug"
        :aria-label="`Open ${p.title}`"
        @click="$emit('open', p.slug)"
      >
        <span v-if="mobile" class="tp" aria-hidden="true"></span>
        <img :src="img" alt="" loading="lazy" decoding="async" draggable="false" />
        <span v-if="!mobile" class="tag">{{ p.title }}</span>
      </button>
    </template>
    <template v-if="!mobile">
      <span class="tape" style="left: 120px; top: 10px; width: 90px; rotate: -5deg"></span>
      <span class="tape" style="left: 410px; top: 20px; width: 80px; rotate: 4deg"></span>
      <span class="tape" style="left: 270px; top: 410px; width: 84px; rotate: -3deg"></span>
    </template>
  </div>
</template>
