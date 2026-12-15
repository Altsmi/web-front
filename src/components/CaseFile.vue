<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import ResultFlap from '@/components/ResultFlap.vue'
import CaseSectionBlock from '@/components/CaseSectionBlock.vue'
import { findCase, nextCase, type CaseStudy } from '@/data/caseStudies'

/**
 * A case file pulled out of the folder: one long paper sheet that scrolls,
 * with the red folder lip pinned at the bottom of the screen.
 */
const props = defineProps<{ slug: string | null }>()
const emit = defineEmits<{ close: []; next: [slug: string] }>()

// Keep the last file on screen while the paper slides back down.
const shown = ref<CaseStudy | undefined>(findCase(props.slug ?? undefined))
const scroller = ref<HTMLElement>()
const closeBtn = ref<HTMLButtonElement>()
const away = ref<string>('')
let backT = 0

// Set one frame after the paper exists, so the first open slides up too.
const on = ref(!!props.slug)
const next = computed(() => (shown.value ? nextCase(shown.value.slug) : undefined))

watch(
  () => props.slug,
  async (slug) => {
    window.clearTimeout(backT)
    const sc = scroller.value
    if (slug) {
      shown.value = findCase(slug)
      away.value = ''
      await nextTick()
      if (scroller.value) scroller.value.scrollTop = 0
      void scroller.value?.offsetHeight // start from the closed position
      on.value = true
      await nextTick()
      closeBtn.value?.focus({ preventScroll: true })
    } else if (sc) {
      on.value = false
      // Slide the paper down from where it is now, then reset.
      away.value = `translateY(${sc.scrollTop + sc.clientHeight + 200}px)`
      backT = window.setTimeout(() => {
        sc.scrollTop = 0
        away.value = ''
      }, 950)
    }
  },
)

// With a story, the preview stays on the first sheet and the deep dive sits on the next one.
const top = computed(() => {
  const s = shown.value
  if (!s) return []
  return s.story?.length ? s.sections.slice(0, 1) : s.sections
})
// "4 weeks" shows as a big 4 on the tear-off stub; words like "Ongoing" stay as words.
const time = computed(() => {
  const m = /^(\d+)\s*(.*)$/.exec(shown.value?.timeline ?? '')
  return m ? { num: m[1], unit: m[2] } : { num: '', unit: shown.value?.timeline ?? '' }
})
const restEl = ref<HTMLElement>()
const toRest = () => restEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const rest = computed(() => {
  const s = shown.value
  return s?.story?.length ? s.sections.slice(1) : []
})
</script>

<template>
  <div
    class="case"
    :class="{ on }"
    role="dialog"
    aria-modal="true"
    :aria-label="shown ? `${shown.title} case file` : 'Case file'"
    :inert="!on"
  >
    <div class="dim"></div>
    <button ref="closeBtn" type="button" class="ovx" @click="emit('close')">Close ×</button>
    <div ref="scroller" class="scroller" @click.self="emit('close')">
      <article v-if="shown" class="paperdoc" :style="{ transform: away || undefined }">
        <figure class="hero">
          <img :src="shown.hero.src" :alt="shown.hero.alt" />
          <span class="tape" aria-hidden="true"></span>
        </figure>

        <div class="cf-head">
          <div class="cf-name">
            <h1 class="cf-title">{{ shown.title }}</h1>
            <p v-if="shown.story?.length" class="cf-kind">{{ shown.kind }}</p>
            <p v-else class="lead"><PlaceholderText :text="shown.summary" /></p>
          </div>
          <ResultFlap :key="shown.slug" :outcome="shown.outcome" />
        </div>
        <div class="cform">
          <dl class="cf-fields">
            <div>
              <dt class="k">Role</dt>
              <dd><PlaceholderText :text="shown.role" /></dd>
            </div>
            <div>
              <dt class="k">Tools</dt>
              <dd><PlaceholderText :text="shown.tools.join(', ')" /></dd>
            </div>
            <div>
              <dt class="k">Platform</dt>
              <dd><PlaceholderText :text="shown.platform" /></dd>
            </div>
          </dl>
          <div class="cf-stub">
            <span class="k">Time</span>
            <template v-if="time.num">
              <b>{{ time.num }}</b>
              <span class="k">{{ time.unit }}</span>
            </template>
            <b v-else class="word">{{ time.unit }}</b>
          </div>
        </div>

        <div v-if="shown.story?.length" class="cstory">
          <span class="k">The story</span>
          <p v-for="p in shown.story" :key="p"><PlaceholderText :text="p" /></p>
        </div>

        <CaseSectionBlock v-for="sec in top" :key="sec.title" :sec="sec" />

        <div v-if="rest.length" class="cutline">
          <div>
            <span class="k">That’s the short version</span>
            <h3>Want the long one? {{ rest[0]?.label ?? 'More' }} is next.</h3>
          </div>
          <button type="button" class="btn" @click="toRest">
            Read the {{ (rest[0]?.label ?? 'rest').toLowerCase() }} ↓
          </button>
        </div>

        <div v-if="rest.length" ref="restEl" class="nextsheet">
          <span v-if="rest[0]?.label" class="ntab">{{ rest[0].label }}</span>
          <CaseSectionBlock v-for="sec in rest" :key="sec.title" :sec="sec" />
          <div class="endrow">
            <button type="button" class="lnk" @click="emit('close')">↓ Put it back</button>
            <button v-if="next" type="button" class="lnk red" @click="emit('next', next.slug)">
              Next file: {{ next.title }} →
            </button>
          </div>
        </div>
        <div v-else class="endrow">
          <button type="button" class="lnk" @click="emit('close')">↓ Put it back</button>
          <button v-if="next" type="button" class="lnk red" @click="emit('next', next.slug)">
            Next file: {{ next.title }} →
          </button>
        </div>
      </article>
    </div>

    <div class="pocket">
      <span>{{ shown?.title }}</span>
      <button v-if="next" type="button" class="pk-next" @click="emit('next', next.slug)">
        Next file: {{ next.title }} →
      </button>
    </div>
  </div>
</template>
