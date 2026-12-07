<script setup lang="ts">
/** A hand-drawn rule placed in a DesignStage. `double` is the two-line rule under the nav. */
withDefaults(
  defineProps<{ x: number; y: number; w: number; kind?: 'double' | 'single' | 'thin' }>(),
  { kind: 'double' },
)
const paths = {
  double: {
    h: 24,
    sw: 3,
    o: 1,
    d: 'M6.6 12.1C455.7 19.5 904.8 18.7 1353.9 9.8M8.7 15C456.8 7.6 904.8 8.4 1352.8 17.3',
  },
  single: { h: 20, sw: 3, o: 1, d: 'M6 10C260 12 520 7 774 10.5' },
  thin: { h: 20, sw: 2, o: 0.7, d: 'M7 10C260 12 520 8 772 10.5' },
}
const vbW = { double: 1370, single: 780, thin: 780 }
</script>

<template>
  <svg
    class="pointer-events-none absolute overflow-visible"
    :style="{ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${paths[kind].h}px` }"
    :viewBox="`0 0 ${vbW[kind]} ${paths[kind].h}`"
    preserveAspectRatio="none"
    fill="none"
    stroke="#141414"
    stroke-linecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[kind].d" :stroke-width="paths[kind].sw" :opacity="paths[kind].o" />
  </svg>
</template>
