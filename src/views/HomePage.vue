<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ArrowIcon from '@/components/ArrowIcon.vue'
import CreativeDeck from '@/components/CreativeDeck.vue'
import DesignStage from '@/components/DesignStage.vue'
import SketchMark from '@/components/SketchMark.vue'
import HandNote from '@/components/HandNote.vue'
import PenLetters from '@/components/PenLetters.vue'
import RuleLine from '@/components/RuleLine.vue'
import StageNote from '@/components/StageNote.vue'
import MarkerText from '@/components/MarkerText.vue'
import SectionHeader from '@/components/SectionHeader.vue'
import WorkCard from '@/components/WorkCard.vue'
import XBox from '@/components/XBox.vue'
import { aboutStatement, aboutIntro, background } from '@/data/about'
import { designProjects } from '@/data/designProjects'
import { illya, shpylka } from '@/data/lettering'
import { uxProjects } from '@/data/uxProjects'

// The UX/UI projects shown on Home. Change the slugs to swap them.
const homeSlugs = ['ninox', 'brew']
const homeProjects = homeSlugs
  .map((slug) => uxProjects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined)

// The four creative pieces shown on Home. Change the slugs to swap them.
const creativeSlugs = ['edit-poster', 'wild-poster', 'album-poster', 'arcane-branding']
const creative = creativeSlugs
  .map((slug) => designProjects.find((p) => p.slug === slug))
  .filter((p) => p !== undefined)

// The sticky note under the name. Change the words here.
const heroNote = 'UX/UI designer with a graphic design background. Toronto.'

/** A wavy line sampled like a pen would draw it: y = mid - amp * sin(...) */
function wave(x0: number, x1: number, mid: number, amp: number, period: number, phase: number) {
  let d = ''
  for (let x = x0; x <= x1; x += 4) {
    const y = mid - amp * Math.sin((2 * Math.PI * (x - phase)) / period)
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`
  }
  return d
}
const introWave = wave(6, 414, 10.2, 3.1, 27, 16)

const factRows = [
  {
    y: 408,
    label: 'NOW',
    text: 'Contract graphic designer, MediaCorp Canada · since Sept 2024',
    rule: 476,
  },
  {
    y: 498,
    label: 'FREELANCE',
    text: 'Brand identity, logos, posters and album artwork',
    rule: 544,
  },
  { y: 568, label: 'DIPLOMA', text: 'Interactive Media Design, Algonquin College', rule: 614 },
]
</script>

<template>
  <div class="flex-1">
    <!-- Hero, as drawn in Figma (wide screens) -->
    <section class="hidden lg:block" aria-labelledby="hero-title">
      <h1 id="hero-title" class="sr-only">Illya Shpylka, UX/UI designer</h1>
      <DesignStage :h="780">
        <div
          class="absolute bg-accent"
          :style="{
            left: '56px',
            top: '350px',
            width: '740px',
            height: '62px',
            transform: 'rotate(1deg)',
            transformOrigin: '0 0',
          }"
        />
        <PenLetters
          :letters="illya"
          label="Illya-"
          class="absolute"
          :style="{ left: '40.2px', top: '107.6px' }"
        />
        <PenLetters
          :letters="shpylka"
          label="Shpylka"
          class="absolute"
          :style="{ left: '44.3px', top: '299.5px' }"
        />

        <!-- stamp -->
        <div
          class="absolute bg-paper"
          :style="{ left: '1170px', top: '24px', width: '176px', height: '50px' }"
        />
        <svg
          class="absolute overflow-visible"
          :style="{ left: '1158px', top: '12px' }"
          width="200"
          height="74"
          viewBox="0 0 200 74"
          fill="none"
          stroke="#E5342B"
          stroke-width="3"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path
            d="M5.5 13.9C68.1 11.2 130.8 10.2 193.4 10.8M187.2 5.5C188.2 27.1 189 48.7 189.5 70.3M196.3 62.9C131.9 61.5 67.6 60.8 3.3 60.8M12.4 70.7C11.7 48.9 11.3 27.2 11.2 5.4M5.8 10.9C68.6 13.3 131.3 14 194 12.8M185.6 4.6C186.3 26.7 187.3 48.8 188.7 71M193.5 60.3C130.5 61.9 67.4 63 4.3 63.5M11.9 69.9C11.9 48.9 12.4 27.9 13.5 6.9"
          />
        </svg>
        <p
          class="font-note text-red absolute text-center text-[34px] leading-[43px] font-bold"
          :style="{ left: '1168px', top: '28px', width: '176px', transform: 'rotate(0.15deg)' }"
        >
          FINAL V12
        </p>

        <!-- name note -->
        <p
          class="font-anno text-red absolute text-[36px] leading-[52px] whitespace-nowrap"
          :style="{
            left: '910px',
            top: '110px',
            transform: 'rotate(3deg)',
            transformOrigin: '0 0',
          }"
        >
          name = BIG.<br />(the 60-second test)
        </p>
        <SketchMark
          :x="760"
          :y="160"
          :w="150"
          :h="110"
          color="text-red"
          :sw="3.2"
          d="M140 10C87.6 24.2 45 52.9 12 96M26.6 89.5L12 96L14.5 80.2"
        />

        <!-- asterisks -->
        <SketchMark
          :x="872"
          :y="330"
          :w="60"
          :h="60"
          color="text-red"
          :sw="3.4"
          d="M8 29.1L52 30.9M20.8 10L39.2 50M42 11.6L18 48.4"
        />
        <SketchMark
          :x="820"
          :y="470"
          :w="50"
          :h="50"
          :sw="3"
          d="M9 25.8L41 24.2M19.6 9.9L30.4 40.1M34 11.8L16 38.2"
        />

        <!-- intro -->
        <p
          class="absolute text-[28px] leading-[40px] whitespace-nowrap"
          :style="{ left: '984px', top: '372px' }"
        >
          I care about the small stuff: the<br />button that's easy to find, the<br />form that
          works with you.
        </p>
        <svg
          class="absolute overflow-visible"
          :style="{ left: '972px', top: '500px' }"
          width="420"
          height="20"
          viewBox="0 0 420 20"
          fill="none"
          stroke="#141414"
          stroke-width="2.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          opacity="0.8"
          aria-hidden="true"
        >
          <path :d="introWave" />
        </svg>

        <RouterLink
          v-sketch.btn
          to="/work"
          class="btn btn-solid absolute !p-0 text-[24px]"
          :style="{ left: '984px', top: '540px', width: '190px', height: '66px' }"
          >View work</RouterLink
        >
        <a
          v-sketch.btn
          href="/Illya_Shpylka_Resume_UX-UI.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-outline absolute !p-0 text-[24px]"
          :style="{ left: '1200px', top: '540px', width: '170px', height: '66px' }"
          >Resume</a
        >

        <p
          class="font-note text-red absolute text-[34px] leading-[43px] font-bold whitespace-nowrap"
          :style="{
            left: '826px',
            top: '640px',
            transform: 'rotate(4deg)',
            transformOrigin: '0 0',
          }"
        >
          start here!
        </p>
        <SketchMark
          :x="906"
          :y="610"
          :w="70"
          :h="54"
          color="text-red"
          :sw="3"
          d="M8 43.5C15.5 20.1 31.5 8.8 56 9.5M42.2 1.5L56 9.5L41.8 16.8"
        />

        <p
          class="font-note absolute text-[34px] leading-[43px] font-bold"
          :style="{ left: '650px', top: '692px' }"
        >
          scroll
        </p>
        <SketchMark
          :x="690"
          :y="730"
          :w="60"
          :h="56"
          :sw="3.2"
          d="M30 4C20.6 18.6 20.6 33.3 30 48M28.9 32L30 48L16 40.3"
        />

        <StageNote :x="189.5" :y="530.3" :w="337.4" :h="167.1" :rot="-3" :tape-x="119" :tape-w="80"
          >MOVES (physical):<br />prints, sticky notes<br />FIXED: text, nav, buttons</StageNote
        >
      </DesignStage>
    </section>

    <section class="shell pt-10 md:pt-16 lg:hidden" aria-labelledby="hero-title-sm">
      <div class="grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(16rem,26rem)] xl:gap-12">
        <div class="relative">
          <h1
            id="hero-title-sm"
            class="marker text-[clamp(3.5rem,14.2vw,15.6rem)] leading-[0.95] tracking-[-0.03em]"
          >
            <span class="block"
              ><span class="hl"><MarkerText text="Illya-" /></span
            ></span>
            <span class="block"
              ><span class="hl"><MarkerText text="Shpylka" :offset="6" /></span
            ></span>
          </h1>
          <!-- Stamp, top right of the title -->
          <p
            v-sketch.box
            class="font-note absolute top-0 right-0 hidden -rotate-6 px-3 py-1 text-xl text-red md:block"
            aria-hidden="true"
          >
            FINAL V12
          </p>
          <HandNote
            class="top-8 left-[54%] -rotate-3 max-md:hidden"
            view-box="0 0 60 30"
            arrow-class="top-6 -left-14 h-8 w-14"
            :paths="['M58 6 C 40 2, 20 8, 4 24', 'M4 12 L4 24 L16 24']"
          >
            name = BIG
          </HandNote>
          <!-- Pick it up and move it -->
          <p
            v-drag
            class="sticky-note phys relative z-10 mt-8 ml-[6%] w-72 md:mt-10"
            :style="{ '--r': '-3deg' }"
          >
            {{ heroNote }}
          </p>
        </div>

        <div class="relative space-y-6 xl:pt-[17rem]">
          <p class="text-lead">
            <span class="md:block md:text-balance">I care about the small stuff: </span>
            <span class="md:block md:text-balance">the button that's easy to find, </span>
            <span class="md:block md:text-balance">the form that works with you.</span>
          </p>
          <svg
            v-draw
            class="draw text-ink block h-3.5 w-full overflow-visible"
            viewBox="0 0 400 14"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              pathLength="1"
              stroke-width="2.2"
              d="M0 7 Q12 -2 25 7 T50 7 T75 7 T100 7 T125 7 T150 7 T175 7 T200 7 T225 7 T250 7 T275 7 T300 7 T325 7 T350 7 T375 7 T400 7"
            />
          </svg>
          <div class="relative flex flex-col gap-5 md:flex-row md:flex-wrap md:gap-x-6">
            <RouterLink v-sketch.btn to="/work" class="btn btn-solid">View work</RouterLink>
            <a
              v-sketch.btn
              href="/Illya_Shpylka_Resume_UX-UI.pdf"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-outline"
            >
              Resume
            </a>
            <HandNote
              class="top-full left-24 mt-10 -rotate-3 max-md:hidden"
              view-box="0 0 56 40"
              arrow-class="-top-10 -left-14 h-10 w-14"
              :paths="['M52 36 C 40 30, 16 24, 6 6', 'M2 18 L6 4 L18 12']"
            >
              start here!
            </HandNote>
          </div>
        </div>
      </div>

      <p class="font-note animate-bob mt-14 text-center text-[1.6rem]" aria-hidden="true">
        scroll
        <svg
          viewBox="0 0 22 34"
          class="mx-auto mt-1 block h-8 w-5"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M11 2 L11 30 M3 22 L11 31 L19 22" />
        </svg>
      </p>
    </section>

    <div class="shell space-y-24 pt-24 md:space-y-32 lg:pt-8">
      <!-- UX/UI work -->
      <section class="space-y-10">
        <SectionHeader title="UX/UI work:" link-label="All work" to="/work" />
        <ul class="grid gap-14 md:grid-cols-2 md:gap-10">
          <li v-for="(project, index) in homeProjects" :key="project.slug" v-reveal="index * 120">
            <WorkCard :project="project">
              <HandNote
                v-if="index === 0"
                class="top-[calc(100%-4.5rem)] left-72 max-md:hidden"
                view-box="0 0 60 40"
                arrow-class="-top-12 left-2 h-12 w-14"
                :paths="['M10 38 C 4 26, 14 12, 30 4', 'M18 2 L31 3 L28 15']"
              >
                project preview
              </HandNote>
              <svg
                v-if="index === 1"
                v-draw
                class="draw text-ink absolute right-8 -bottom-4 h-24 w-16 overflow-visible max-md:hidden"
                viewBox="0 0 90 120"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  pathLength="1"
                  stroke-width="2.4"
                  d="M60 6 C 82 -2 92 24 62 34 C 32 44 80 58 52 66 C 24 74 70 92 46 104 C 30 112 20 106 30 98"
                />
              </svg>
            </WorkCard>
          </li>
        </ul>
      </section>

      <!-- Creative work -->
      <section class="space-y-10">
        <SectionHeader title="Creative work:" link-label="Full grid" to="/creative" />
        <CreativeDeck :projects="creative" />
      </section>
    </div>

    <!-- About, as drawn in Figma (wide screens) -->
    <section class="mt-24 hidden lg:block" aria-labelledby="about-title-lg">
      <DesignStage :h="752">
        <RuleLine :x="40" :y="0" :w="1370" />
        <div
          class="bg-accent absolute"
          :style="{
            left: '48px',
            top: '188px',
            width: '260px',
            height: '36px',
            transform: 'rotate(0.6deg)',
            transformOrigin: '0 0',
          }"
        />
        <h2
          id="about-title-lg"
          class="font-display absolute text-[50px] leading-[61px] font-extrabold uppercase"
          :style="{
            left: '48px',
            top: '50px',
            width: '780px',
            letterSpacing: '-0.005em',
            textShadow: '2px 2px 0 rgb(20 20 20 / 0.28)',
            WebkitTextStroke: '0.012em #141414',
          }"
        >
          {{ aboutStatement }}
        </h2>
        <p
          class="absolute text-[26px] leading-[38px]"
          :style="{ left: '48px', top: '263px', width: '760px' }"
        >
          {{ aboutIntro[0] }}
        </p>

        <RuleLine :x="40" :y="392" :w="780" kind="single" />
        <template v-for="row in factRows" :key="row.label">
          <XBox class="absolute !size-[52px]" :style="{ left: '36px', top: `${row.y}px` }" />
          <p
            class="font-note text-quiet absolute text-[28px] leading-[35px] font-bold"
            :style="{ left: '98px', top: `${row.y + 10}px` }"
          >
            {{ row.label }}
          </p>
          <p
            class="absolute text-[22px] leading-[30px]"
            :style="{ left: '240px', top: `${row.y + 6}px`, width: '560px' }"
          >
            {{ row.text }}
          </p>
          <RuleLine :x="40" :y="row.rule" :w="780" kind="thin" />
        </template>

        <RouterLink
          v-sketch.btn
          to="/about"
          class="btn btn-outline absolute !p-0 text-[23px]"
          :style="{ left: '48px', top: '646px', width: '264px', height: '66px' }"
          >More about me</RouterLink
        >

        <div
          v-sketch.thick
          class="hatch-shadow bg-soft absolute"
          :style="{ left: '900px', top: '50px', width: '492px', height: '540px' }"
        >
          <img src="/Illya.webp" alt="Illya Shpylka" class="h-full w-full object-cover" />
        </div>
        <StageNote :x="1190.7" :y="18" :w="206" :h="110" :rot="-4" :tape-x="59" :tape-w="64"
          >Need to find a<br />better picture!</StageNote
        >

        <p
          class="font-anno text-red absolute text-[32px] leading-[40px] whitespace-nowrap"
          :style="{
            left: '944px',
            top: '636px',
            transform: 'rotate(3deg)',
            transformOrigin: '0 0',
          }"
        >
          ok this is me.
        </p>
        <SketchMark
          :x="1098"
          :y="564"
          :w="122"
          :h="139"
          color="text-red"
          :sw="3"
          d="M22.2 104.4C56.8 96.6 83.8 77.8 103 48.1M101.8 64.1L103 48.1L89 55.7"
        />
        <SketchMark
          :x="820"
          :y="528"
          :w="50"
          :h="50"
          color="text-red"
          :sw="3.4"
          d="M7 24.3L43 25.7M16.2 9.3L33.8 40.7M34.5 9.7L15.5 40.3"
        />
        <SketchMark
          :x="1360"
          :y="610"
          :w="50"
          :h="50"
          :sw="3"
          d="M9.1 23.1L40.9 26.9M14.6 12.8L35.4 37.2M33.1 11.2L16.9 38.7"
        />
      </DesignStage>
    </section>

    <div class="shell mt-24 lg:hidden">
      <!-- About -->
      <section
        class="rule-top grid gap-12 pt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] md:gap-16 md:pt-16 lg:hidden"
      >
        <div class="space-y-8">
          <h2 id="about-title" class="text-statement">{{ aboutStatement }}</h2>
          <p class="text-lead max-w-3xl">{{ aboutIntro[0] }}</p>
          <ul class="rule-top">
            <li
              v-for="row in background.slice(0, 3)"
              :key="row.title"
              class="rule-bottom grid grid-cols-[2.25rem_6rem_1fr] items-center gap-3 py-4 md:grid-cols-[2.25rem_8rem_1fr]"
            >
              <XBox />
              <span class="text-caption text-quiet uppercase">{{ row.label }}</span>
              <span>{{ row.title }}, {{ row.meta }}</span>
            </li>
          </ul>
          <RouterLink v-sketch.btn to="/about" class="btn btn-outline">
            More about me
            <ArrowIcon />
          </RouterLink>
        </div>

        <div class="relative pb-24 md:order-2">
          <div v-sketch.thick class="hatch-shadow aspect-420/572 w-full bg-soft">
            <img src="/Illya.webp" alt="Illya Shpylka" class="h-full w-full object-cover" />
          </div>
          <svg
            v-draw
            class="draw text-red absolute top-72 -left-11 h-8 w-8 overflow-visible max-md:hidden"
            viewBox="0 0 34 34"
            aria-hidden="true"
            focusable="false"
          >
            <path pathLength="1" stroke-width="3.2" d="M17 3 V31 M4 10 L30 24 M30 10 L4 24" />
          </svg>
          <p
            v-drag
            class="sticky-note phys absolute top-6 -right-4 z-10 w-40 max-md:hidden"
            :style="{ '--r': '3deg', '--c': 'var(--color-sticky-green)' }"
          >
            Need to find a better picture!
          </p>
          <HandNote
            class="bottom-6 left-8 -rotate-2"
            view-box="0 0 110 50"
            arrow-class="-top-9 left-52 h-12 w-28"
            :paths="['M4 40 C 30 40, 70 30, 100 8', 'M82 6 L101 7 L96 25']"
          >
            ok this is me.
          </HandNote>
        </div>
      </section>
    </div>
  </div>
</template>
