<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DesignStage from '@/components/DesignStage.vue'
import RuleLine from '@/components/RuleLine.vue'
import SketchLogo from '@/components/SketchLogo.vue'

const route = useRoute()

const links = [
  { label: 'Ux/Ui', to: '/work', match: '/work' },
  { label: 'Creative', to: '/creative', match: '/creative' },
  { label: 'About', to: '/about', match: '/about' },
]

const current = computed(() => route.path)
const isActive = (match: string) => current.value === match || current.value.startsWith(`${match}/`)

// Phone menu: opens over the page, closes on link tap, Escape or route change.
const open = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

watch(open, async (value) => {
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) {
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    closeButton.value?.focus({ preventScroll: true })
  } else {
    window.removeEventListener('keydown', onKeydown)
    menuButton.value?.focus({ preventScroll: true })
  }
})

watch(
  () => route.fullPath,
  () => (open.value = false),
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header>
    <!-- Wide screens: the nav exactly as drawn in Figma -->
    <DesignStage :h="130" class="hidden lg:block">
      <RouterLink
        to="/"
        aria-label="Home"
        class="group absolute"
        :style="{ left: '36px', top: '18px' }"
      >
        <SketchLogo class="h-[76px] w-[220px]" />
      </RouterLink>
      <nav aria-label="Main">
        <RouterLink
          v-for="(item, i) in links"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item.match) ? 'page' : undefined"
          class="nav-link absolute !p-0"
          :class="{ 'is-active': isActive(item.match) }"
          :style="{ left: `${[520, 620, 760][i]}px`, top: '34px' }"
        >
          {{ item.label }}
        </RouterLink>
        <a
          href="/Illya_Shpylka_Resume_UX-UI.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-link absolute !p-0"
          :style="{ left: '872px', top: '34px' }"
        >
          Resume
        </a>
      </nav>
      <a
        href="mailto:illya.shpylka@gmail.com?subject=Hello%20Illya"
        v-sketch.btn
        class="btn btn-solid absolute !p-0 text-[24px]"
        :style="{ left: '1182px', top: '26px', width: '206px', height: '60px' }"
      >
        Say hello
      </a>
      <RuleLine :x="40" :y="100" :w="1370" />
    </DesignStage>

    <div class="shell lg:hidden">
      <div class="rule-bottom flex items-center justify-between gap-6 py-4 md:py-5">
        <RouterLink to="/" aria-label="Home" class="group shrink-0">
          <SketchLogo class="h-9 w-auto md:h-12" />
        </RouterLink>

        <!-- Desktop nav -->
        <nav aria-label="Main" class="hidden items-center gap-6 md:flex lg:gap-9">
          <RouterLink
            v-for="item in links"
            :key="item.to"
            :to="item.to"
            :aria-current="isActive(item.match) ? 'page' : undefined"
            class="nav-link"
            :class="{ 'is-active': isActive(item.match) }"
          >
            {{ item.label }}
          </RouterLink>
          <a
            href="/Illya_Shpylka_Resume_UX-UI.pdf"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-link"
          >
            Resume
          </a>
        </nav>

        <a
          href="mailto:illya.shpylka@gmail.com?subject=Hello%20Illya"
          v-sketch.btn
          class="btn btn-solid whitespace-nowrap max-md:hidden"
        >
          Say hello
        </a>

        <!-- Phone: one button opens the menu -->
        <button
          ref="menuButton"
          type="button"
          v-sketch.btn
          class="btn btn-outline min-h-11 px-5 py-2.5 md:hidden"
          aria-haspopup="dialog"
          aria-controls="mobile-menu"
          :aria-expanded="open"
          @click="open = true"
        >
          Menu
        </button>
      </div>
    </div>

    <!-- Phone menu -->
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out motion-reduce:transition-none"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 ease-in motion-reduce:transition-none"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        class="bg-paper fixed inset-0 z-50 flex flex-col overflow-y-auto md:hidden"
      >
        <div class="shell flex w-full items-center justify-between gap-6 py-4">
          <RouterLink to="/" aria-label="Home" class="group shrink-0">
            <SketchLogo class="h-9 w-auto" />
          </RouterLink>
          <button
            ref="closeButton"
            type="button"
            v-sketch.btn
            class="btn btn-solid min-h-11 px-5 py-2.5"
            @click="open = false"
          >
            Close
          </button>
        </div>

        <nav aria-label="Main" class="shell flex w-full flex-1 flex-col justify-center py-6">
          <RouterLink
            v-for="item in links"
            :key="item.to"
            :to="item.to"
            :aria-current="isActive(item.match) ? 'page' : undefined"
            class="display-caps border-ink/20 flex min-h-16 items-center border-b-2 text-4xl tracking-[-0.02em]"
            :class="isActive(item.match) ? 'text-accent' : ''"
          >
            {{ item.label }}
          </RouterLink>
          <a
            href="/Illya_Shpylka_Resume_UX-UI.pdf"
            target="_blank"
            rel="noopener noreferrer"
            class="display-caps border-ink/20 flex min-h-16 items-center border-b-2 text-4xl tracking-[-0.02em]"
          >
            Resume
          </a>
        </nav>

        <div class="shell w-full pb-8">
          <a
            href="mailto:illya.shpylka@gmail.com?subject=Hello%20Illya"
            v-sketch.btn
            class="btn btn-solid w-full"
          >
            Say hello
          </a>
        </div>
      </div>
    </Transition>
  </header>
</template>
