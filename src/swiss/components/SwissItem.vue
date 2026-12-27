<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Act, Item } from '../layout'
import BrewBanner from './BrewBanner.vue'
import LoopVideo from './LoopVideo.vue'
import NinoxBanner from './NinoxBanner.vue'
import NotTellingBanner from './NotTellingBanner.vue'
import WebbieBanner from './WebbieBanner.vue'
import WebbieFlows from './WebbieFlows.vue'

/**
 * One strip, text block, button or image mount on the grid. Its markup comes from the site's
 * own data (escaped in layout.md), so v-html is safe here.
 */
const props = defineProps<{ item: Item; covered?: boolean }>()
const emit = defineEmits<{ act: [act: Act] }>()
const router = useRouter()
/** Banners drawn live, by project. */
const BANNERS = {
  brew: BrewBanner,
  ninox: NinoxBanner,
  'not-telling': NotTellingBanner,
  webbie: WebbieBanner,
  'webbie-flows': WebbieFlows,
}

const it = computed(() => props.item)
const style = computed(() => {
  const i = it.value
  let s = `left:${i.x}px;top:${i.y}px;width:${i.w}px`
  if (i.h != null) s += `;height:${i.h}px`
  if (i.kind === 'mount' && i.edge) s += `;background:${i.edge}`
  if (i.style) s += `;${i.style}`
  return s
})
const act = computed(() => it.value.act)
const to = computed(() => (act.value && 'to' in act.value ? act.value.to : undefined))
const href = computed(() => (act.value && 'href' in act.value ? act.value : undefined))
/** Element for an item: a real link for page changes and outside links, a button for the rest. */
const tag = computed(() =>
  to.value || href.value
    ? 'a'
    : act.value
      ? 'button'
      : it.value.level
        ? `h${it.value.level}`
        : 'div',
)
const attrs = computed(() => {
  if (to.value) return { href: to.value }
  if (href.value)
    return href.value.ext
      ? { href: href.value.href, target: '_blank', rel: 'noopener' }
      : { href: href.value.href }
  if (act.value) return { type: 'button' }
  return {}
})
function onClick(e: MouseEvent) {
  if (to.value) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    router.push(to.value)
  } else if (act.value && !href.value) emit('act', act.value)
}
const cls = computed(() => [it.value.cls, act.value ? 'act' : ''])
</script>

<template>
  <component
    :is="tag"
    v-if="it.kind === 'head' || it.kind === 'lab' || it.kind === 'link'"
    v-bind="attrs"
    :class="['g', it.kind === 'link' ? 'lnk' : it.kind, cls]"
    :style="style"
    :aria-pressed="it.pressed === undefined ? undefined : String(it.pressed)"
    @click="onClick"
  >
    <span class="in"
      ><span v-html="it.html" />
      <svg
        v-if="it.icon === 'mail'"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 7 9 6 9-6" />
      </svg>
      <svg
        v-else-if="it.icon === 'ext'"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
      <span v-if="href?.ext" class="sr-only"> (opens in a new tab)</span>
    </span>
  </component>
  <component
    :is="tag"
    v-else-if="it.kind === 'card'"
    v-bind="attrs"
    :class="['g card', cls]"
    :style="style"
    @click="onClick"
  >
    <div class="in" v-html="it.html" />
  </component>
  <div v-else-if="it.kind === 'text'" :class="['tx', it.cls]" :style="style" v-html="it.html" />
  <component
    :is="tag"
    v-else-if="it.kind === 'btn'"
    v-bind="attrs"
    class="btn"
    :style="style"
    @click="onClick"
  >
    <span v-html="it.html" />
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  </component>
  <component
    :is="tag"
    v-else-if="it.kind === 'mount'"
    v-bind="attrs"
    :class="['m', cls, { cover: it.cover }]"
    :style="style"
    :aria-label="act ? `Open ${it.alt || (it.video ? 'video' : 'image')}` : undefined"
    @click="onClick"
  >
    <component
      :is="BANNERS[it.live]"
      v-if="it.live"
      :w="it.w"
      :h="it.h ?? it.w"
      :alt="it.alt"
      :active="!covered"
      :demo="it.demo"
    />
    <LoopVideo
      v-else-if="it.video"
      :active="!covered"
      :src="it.video"
      :poster="it.src ?? ''"
      :alt="act ? '' : it.alt"
    />
    <img v-else :src="it.src" :alt="act ? '' : (it.alt ?? '')" loading="lazy" decoding="async" />
  </component>
  <button
    v-else-if="it.kind === 'th'"
    type="button"
    class="th"
    :style="style"
    :aria-label="`Image ${(act && 'i' in act ? act.i : 0) + 1}`"
    :aria-current="it.current ? 'true' : 'false'"
    @click="onClick"
  >
    <img :src="it.src" alt="" loading="lazy" />
  </button>
</template>
