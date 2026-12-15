<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import ResultFlap from '@/components/ResultFlap.vue'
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

const cols = (n: number) => `cols-${Math.min(Math.max(n, 1), 4)}`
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
          <h1 class="cf-title">{{ shown.title }}</h1>
          <p class="lead"><PlaceholderText :text="shown.summary" /></p>
          <ResultFlap :key="shown.slug" :outcome="shown.outcome" />
        </div>
        <dl class="metarow">
          <div>
            <dt class="k">Role</dt>
            <dd><PlaceholderText :text="shown.role" /></dd>
          </div>
          <div>
            <dt class="k">Time</dt>
            <dd><PlaceholderText :text="shown.timeline" /></dd>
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

        <div v-if="shown.overview" class="pso">
          <div>
            <span class="k">Problem</span>
            <p><PlaceholderText :text="shown.overview.problem" /></p>
          </div>
          <div>
            <span class="k">Solution</span>
            <p><PlaceholderText :text="shown.overview.solution" /></p>
          </div>
          <div>
            <span class="k">Outcome</span>
            <p><PlaceholderText :text="shown.overview.outcome" /></p>
          </div>
        </div>

        <section v-for="sec in shown.sections" :key="sec.title" class="csec">
          <span v-if="sec.label" class="k sec-k">{{ sec.label }}</span>
          <h2>{{ sec.title }}</h2>

          <div v-if="sec.quotes?.length" class="cquotes">
            <blockquote v-for="q in sec.quotes" :key="q">
              <PlaceholderText :text="q" />
            </blockquote>
          </div>

          <div v-if="sec.text?.length" class="ctext">
            <p v-for="p in sec.text" :key="p"><PlaceholderText :text="p" /></p>
          </div>

          <div v-if="sec.stats?.length" class="cstats" :class="cols(sec.stats.length)">
            <div v-for="s in sec.stats" :key="s.value + s.label">
              <b><PlaceholderText :text="s.value" /></b>
              <span><PlaceholderText :text="s.label" /></span>
              <small v-if="s.source"><PlaceholderText :text="s.source" /></small>
            </div>
          </div>

          <div v-if="sec.cards?.length" class="ccards" :class="cols(sec.cards.length)">
            <div v-for="c in sec.cards" :key="c.title" class="ccard">
              <span v-if="c.label" class="k">{{ c.label }}</span>
              <b><PlaceholderText :text="c.title" /></b>
              <p><PlaceholderText :text="c.text" /></p>
            </div>
          </div>

          <ul v-if="sec.list?.length" class="clist">
            <li v-for="item in sec.list" :key="item.title">
              <b><PlaceholderText :text="item.title" /></b>
              <span v-if="item.text"><PlaceholderText :text="item.text" /></span>
            </li>
          </ul>

          <div v-for="(row, r) in sec.images ?? []" :key="r" class="crow" :class="cols(row.length)">
            <figure v-for="im in row" :key="im.src + im.alt + (im.video ?? '')">
              <video
                v-if="im.video"
                :src="im.video"
                :poster="im.src"
                :aria-label="im.alt"
                autoplay
                muted
                loop
                playsinline
              ></video>
              <img v-else-if="im.src" :src="im.src" :alt="im.alt" loading="lazy" />
              <div v-else class="cph"><PlaceholderText :text="im.alt" /></div>
              <figcaption v-if="im.caption">{{ im.caption }}</figcaption>
            </figure>
          </div>
        </section>

        <div class="endrow">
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
