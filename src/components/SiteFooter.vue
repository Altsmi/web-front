<script setup lang="ts">
import ArrowIcon from '@/components/ArrowIcon.vue'
import DesignStage from '@/components/DesignStage.vue'
import SketchMark from '@/components/SketchMark.vue'
import PenLetters from '@/components/PenLetters.vue'
import RuleLine from '@/components/RuleLine.vue'
import { sayHello } from '@/data/lettering'
import MarkerText from '@/components/MarkerText.vue'
import SmileyHat from '@/components/SmileyHat.vue'

// Home gets the full goodbye. Every other page gets a short version.
defineProps<{ home?: boolean }>()

// The red wave under SAY HELLO, drawn like a pen
let wavePath = ''
for (let x = 2; x <= 882; x += 4) {
  const y = 8.6 - 6.4 * Math.sin((2 * Math.PI * (x - 16)) / 31.5)
  wavePath += `${wavePath ? 'L' : 'M'}${x} ${y.toFixed(1)}`
}

const stageButtons = [
  { label: 'Email', x: 48, w: 200, href: 'mailto:illya.shpylka@gmail.com?subject=Hello%20Illya' },
  {
    label: 'LinkedIn',
    x: 282,
    w: 250,
    href: 'https://www.linkedin.com/in/illya-shpylka-a60315198/',
  },
  { label: 'Resume', x: 566, w: 210, href: '/Illya_Shpylka_Resume_UX-UI.pdf' },
]

const links = [
  { label: 'Email', href: 'mailto:illya.shpylka@gmail.com?subject=Hello%20Illya' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/illya-shpylka-a60315198/',
  },
  { label: 'Resume', href: '/Illya_Shpylka_Resume_UX-UI.pdf' },
]
</script>

<template>
  <!-- Home, wide screens: the goodbye exactly as drawn in Figma -->
  <section v-if="home" class="mt-5 hidden lg:block" aria-labelledby="hello">
    <DesignStage :h="560">
      <RuleLine :x="40" :y="0" :w="1370" />
      <div
        v-inview
        class="bar-in bg-accent absolute"
        :style="{
          left: '60px',
          top: '236px',
          width: '700px',
          height: '58px',
          transform: 'rotate(1deg)',
          transformOrigin: '0 0',
        }"
      />
      <h2 id="hello" class="sr-only">Say hello.</h2>
      <PenLetters
        v-inview
        :letters="sayHello"
        label=""
        class="wipe wipe-tilt absolute"
        :style="{ left: '44px', top: '120px' }"
      />
      <SketchMark
        :x="1220"
        :y="150"
        :w="60"
        :h="60"
        color="text-red"
        :sw="3.4"
        d="M8 29.1L52 30.9M20.8 10L39.2 50M42 11.6L18 48.4"
      />
      <svg
        v-draw
        class="draw absolute overflow-visible text-[#E5342B]"
        :style="{ left: '44px', top: '334px' }"
        width="884"
        height="18"
        viewBox="0 0 884 18"
        fill="none"
        stroke="#E5342B"
        stroke-width="4"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path pathLength="1" :d="wavePath" />
      </svg>
      <a
        v-for="(b, i) in stageButtons"
        :key="b.label"
        v-reveal="1500 + i * 150"
        v-sketch.btn
        :href="b.href"
        :target="b.href.startsWith('mailto') ? undefined : '_blank'"
        rel="noopener noreferrer"
        class="btn btn-outline group absolute !p-0 text-[23px]"
        :style="{ left: `${b.x}px`, top: '420px', width: `${b.w}px`, height: '64px' }"
      >
        <span class="block text-center" :style="{ width: `${b.w - 34}px` }">{{ b.label }}</span>
        <ArrowIcon
          dir="up-right"
          class="absolute top-4 right-[14px] size-[30px] transition-transform duration-200 group-hover:translate-x-[4px] group-hover:-translate-y-[4px]"
        />
      </a>
      <p
        v-reveal="2000"
        class="group font-note absolute text-[36px] leading-[40px] font-bold text-[#6b6b6b]"
        :style="{
          left: '1000px',
          top: '408px',
          width: '320px',
          transform: 'rotate(3deg)',
          transformOrigin: '0 0',
        }"
      >
        that's the end.<br />thanks for scrolling!
      </p>
      <span class="group smiley-float absolute" :style="{ left: '1288px', top: '363px' }"
        ><SmileyHat
      /></span>
    </DesignStage>
  </section>

  <footer class="shell mt-24 md:mt-12" :class="{ 'lg:hidden': home }">
    <div class="rule-top relative pt-10 pb-16 md:pt-14 md:pb-24">
      <!-- Home: huge SAY HELLO with a red wave under it -->
      <template v-if="home">
        <h2 id="hello" class="marker text-cta leading-[0.9] tracking-[-0.03em]">
          <span class="hl"><MarkerText text="SAY HELLO." /></span>
        </h2>
        <svg
          v-draw
          class="draw text-red my-7 block h-[26px] w-[min(600px,90%)] overflow-visible"
          viewBox="0 0 600 26"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            pathLength="1"
            stroke-width="3"
            d="M0 13 Q12 -2 25 13 T50 13 T75 13 T100 13 T125 13 T150 13 T175 13 T200 13 T225 13 T250 13 T275 13 T300 13 T325 13 T350 13 T375 13 T400 13 T425 13 T450 13 T475 13 T500 13 T525 13 T550 13 T575 13 T600 13"
          />
        </svg>
      </template>

      <div class="flex flex-wrap items-center justify-between gap-x-10 gap-y-8">
        <h2
          v-if="!home"
          class="marker text-[clamp(2.9rem,6vw,5.5rem)] leading-[0.9] tracking-[-0.03em]"
        >
          <span class="hl">SAY HELLO.</span>
        </h2>
        <ul class="flex flex-wrap gap-x-8 gap-y-6" :class="home ? 'mt-2' : ''">
          <li v-for="link in links" :key="link.label">
            <a
              v-sketch.btn
              :href="link.href"
              :target="link.href.startsWith('mailto') ? undefined : '_blank'"
              rel="noopener noreferrer"
              class="btn btn-outline"
            >
              {{ link.label }}
              <ArrowIcon dir="up-right" />
            </a>
          </li>
        </ul>
      </div>

      <!-- The end of the page -->
      <p
        v-if="home"
        class="group font-note text-quiet mt-12 flex -rotate-2 items-center justify-end gap-4 text-[1.4rem] leading-[1.2] md:gap-5 md:text-[1.75rem]"
      >
        <span>that's the end.<br />thanks for scrolling!</span>
        <SmileyHat />
      </p>
    </div>
  </footer>
</template>
