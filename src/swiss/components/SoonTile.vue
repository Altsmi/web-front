<script setup lang="ts">
/**
 * A UX/UI project that is still in progress: its mark with "Coming soon" under it. It is not a link.
 * The background is CSS and the drawing is fitted inside it, so the tile can be any shape uncropped.
 * Every 8 seconds the mark moves once, as quietly as the Brew tile. The Arcane mascot is the Figma
 * vector ("sticker 1"); the Swift Venture mark is drawn on its own construction circle.
 */
defineProps<{
  mark: 'arcane' | 'swift'
  /** One row tall: less space around the drawing, so the text stays readable. */
  wide?: boolean
}>()
</script>

<template>
  <svg
    class="soon"
    :class="mark"
    :viewBox="wide ? '0 20 400 352' : '0 0 400 400'"
    aria-hidden="true"
  >
    <g v-if="mark === 'arcane'" transform="translate(110.2 46) scale(0.22)">
      <path
        fill="#fff"
        d="M407.98 1055.11C183.02 1055.09 0 872.07 0 647.12C0 611.61 4.6 576.32 13.68 542.24C27.1 491.84 49.92 444.92 81.53 402.78C106.11 370.01 135.02 341.44 167.75 317.54L22.53 99.7C9.39 79.97 8.17 54.75 19.34 33.87C30.52 12.98 52.19 0 75.89 0H739.67C763.37 0 785.03 12.98 796.21 33.87C807.38 54.75 806.16 79.97 793.03 99.69L647.93 317.33C680.73 341.24 709.7 369.82 734.33 402.63C765.99 444.8 788.86 491.77 802.29 542.25C811.27 575.95 815.87 610.85 815.97 645.95C816.28 753.2 774.86 854.79 699.35 932.03C623.85 1009.27 523.22 1052.96 415.99 1055.04C413.46 1055.09 410.85 1055.11 408.03 1055.11Z"
      />
      <path
        d="M776.07 654.97C775.98 622.62 771.69 591.28 763.73 561.41C721.88 404.16 578.26 287.94 407.99 287.94C237.72 287.94 94.09 404.16 52.24 561.41C44.2 591.61 39.9 623.3 39.9 656.02C39.9 861.39 208.97 1028.02 415.23 1024.04C615.11 1020.18 776.63 854.88 776.07 654.97ZM128.82 647.67V647.54C128.82 641.4 123.04 637 117.13 638.68C103.63 642.51 89.64 645.19 75.28 646.58C69.62 647.13 64.82 642.48 65.14 636.8C75.13 456.35 225.11 312.65 407.99 312.65C590.87 312.65 740.84 456.36 750.83 636.81C751.15 642.48 746.36 647.13 740.7 646.59C726.34 645.21 712.33 642.55 698.83 638.7C692.93 637.02 687.15 641.41 687.15 647.54V647.67C687.15 801.59 561.9 926.84 407.99 926.84C254.08 926.84 128.82 801.59 128.82 647.67Z"
      />
      <path
        d="M662.44 647.67C662.44 641.63 662.24 635.64 661.79 629.72C661.56 626.52 659.57 623.73 656.71 622.27C634.17 610.82 613.69 595.89 596.01 578.21C566.75 548.95 545.12 512.03 534.31 470.77C533.85 469.03 532.3 467.82 530.51 467.82C528.33 467.82 526.56 469.59 526.56 471.77V527.16C526.56 591.71 475.71 645.9 411.19 647.64C377.21 648.52 346.26 635.06 324.14 612.94C302.71 591.51 289.42 561.85 289.42 529.1V471.77C289.42 469.59 287.64 467.82 285.46 467.82C283.66 467.82 282.12 469.03 281.66 470.77C264.31 536.98 219.08 591.89 159.27 622.21C156.4 623.66 154.42 626.45 154.18 629.66C153.74 635.62 153.53 641.62 153.53 647.67C153.53 787.99 267.67 902.13 407.99 902.13C548.31 902.13 662.44 787.99 662.44 647.67Z"
      />
      <path
        d="M297.16 410.28H518.39C525.98 410.28 533.07 406.48 537.28 400.17L761.12 64.4C767.51 54.82 760.64 41.98 749.12 41.98H66.42C54.9 41.98 48.03 54.82 54.42 64.4L278.27 400.17C282.48 406.48 289.57 410.28 297.16 410.28Z"
      />
      <g class="face">
        <rect x="315.7" y="466.54" width="61.38" height="10.23" rx="5.1" />
        <rect x="438.46" y="466.54" width="61.38" height="10.23" rx="5.1" />
        <rect x="377.08" y="533.04" width="61.38" height="30.69" rx="15.3" />
      </g>
    </g>
    <g v-else transform="translate(18.86 -17.6) scale(0.61)">
      <path
        class="speed"
        fill="#F9FAFA"
        d="M317 146.3A162 162 0 0 0 142.4 257H277V286H135.9A162 162 0 0 0 135.9 328H317V215H217.6A121 121 0 0 1 317 187.7Z"
      />
      <path
        fill="#071C17"
        d="M357 156.9A162 162 0 0 1 458.5 307V469H296.5A162 162 0 0 1 146.4 368H357Z"
      />
    </g>
    <text x="200" y="346" text-anchor="middle" fill="#fff">Coming soon</text>
  </svg>
</template>

<style scoped>
.soon {
  display: block;
  width: 100%;
  height: 100%;
}
.arcane {
  background: #0a0a0a;
}
.swift {
  background: #d62730;
}
text {
  font: 700 34px 'Hanken Grotesk';
}
.face {
  animation: look 8s ease-in-out infinite;
}
.speed {
  animation: dash 8s ease-in-out infinite;
}
/* looks to one side, then the other */
@keyframes look {
  0%,
  30%,
  66%,
  100% {
    transform: none;
  }
  36%,
  44% {
    transform: translateX(-20px);
  }
  52%,
  60% {
    transform: translateX(20px);
  }
}
/* pulls back a little and drives home */
@keyframes dash {
  0%,
  56%,
  68%,
  100% {
    transform: none;
  }
  63% {
    transform: translateX(-16px);
  }
}
</style>
