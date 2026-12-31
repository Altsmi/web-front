<script setup lang="ts">
/** The goose's beak and eye, drawn on top of its outline. Both halves of the beak turn on one hinge. */
import { computed } from 'vue'
import { GOOSE_FACE as F } from '../brewGoose'

/** open: 0 is closed, 1 is wide open. */
const props = withDefaults(
  defineProps<{ ground: string; beak: string; open?: number; shut?: boolean }>(),
  { open: 0 },
)

/** The inside of the beak, somewhere between its closed and its open outline. */
const OPEN = F.open.match(/-?[\d.]+/g)!.map(Number)
const lining = computed(() => {
  let i = 0
  return F.shut.replace(/-?[\d.]+/g, (v) => {
    const from = Number(v)
    return (from + (OPEN[i++]! - from) * props.open).toFixed(1)
  })
})
</script>

<template>
  <g>
    <path :d="lining" fill="#17130D" />
    <path class="low" :d="F.lower" :fill="beak" :transform="`rotate(${-26 * open} -62 11)`" />
    <g :transform="`rotate(${10 * open} -62 11)`">
      <path :d="F.upper" :fill="beak" />
      <path :d="F.nostril" fill="#17130D" />
    </g>
    <path
      v-if="shut"
      d="M-42 -26C-32 -14 -12 -14 -2 -26"
      :stroke="ground"
      stroke-width="11"
      fill="none"
      stroke-linecap="round"
    />
    <template v-else>
      <path :d="F.eye" :fill="ground" />
      <path :d="F.pupil" fill="#17130D" />
    </template>
  </g>
</template>
