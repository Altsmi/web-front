<script setup lang="ts">
/** The goose's beak and eye, drawn on top of its outline. Both halves of the beak turn on one hinge. */
import { GOOSE_FACE as F } from '../brewGoose'

defineProps<{ ground: string; beak: string; open?: boolean; shut?: boolean }>()
</script>

<template>
  <g>
    <path :d="open ? F.open : F.shut" fill="#17130D" />
    <path class="low" :d="F.lower" :fill="beak" :transform="open ? 'rotate(-26 -62 11)' : ''" />
    <g :transform="open ? 'rotate(10 -62 11)' : ''">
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
