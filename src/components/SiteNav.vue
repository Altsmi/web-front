<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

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
  <header class="shell">
    <div class="rule-bottom flex items-center justify-between gap-6 py-4 md:py-5">
      <RouterLink to="/" aria-label="Home" class="shrink-0">
        <img src="/logo_classic.svg" alt="" class="h-9 w-auto md:h-12" />
      </RouterLink>

      <!-- Desktop nav -->
      <nav aria-label="Main" class="hidden items-center gap-9 md:flex">
        <RouterLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item.match) ? 'page' : undefined"
          class="display-caps border-b-[3px] border-transparent pb-1 text-lg tracking-[-0.01em] transition-colors hover:text-accent"
          :class="isActive(item.match) ? '!border-ink' : ''"
        >
          {{ item.label }}
        </RouterLink>
        <a
          href="/Illya_Shpylka_Resume_UX-UI.pdf"
          target="_blank"
          rel="noopener noreferrer"
          class="display-caps border-b-[3px] border-transparent pb-1 text-lg tracking-[-0.01em] transition-colors hover:text-accent"
        >
          Resume
        </a>
      </nav>

      <a
        href="mailto:illya.shpylka@gmail.com?subject=Hello%20Illya"
        class="btn btn-solid max-md:hidden"
      >
        Say hello
      </a>

      <!-- Phone: one button opens the menu -->
      <button
        ref="menuButton"
        type="button"
        class="btn btn-outline min-h-11 px-5 py-2.5 md:hidden"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        :aria-expanded="open"
        @click="open = true"
      >
        Menu
      </button>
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
          <RouterLink to="/" aria-label="Home" class="shrink-0">
            <img src="/logo_classic.svg" alt="" class="h-9 w-auto" />
          </RouterLink>
          <button
            ref="closeButton"
            type="button"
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
            class="btn btn-solid w-full"
          >
            Say hello
          </a>
        </div>
      </div>
    </Transition>
  </header>
</template>
