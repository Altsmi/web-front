<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useAfterFirstPaint } from '@/composables/useAfterFirstPaint'
import { useFolder } from '@/composables/useFolder'
import { hoverPrint } from '@/composables/useHoverPrint'
import {
  deskImage,
  designProjects,
  largeOf,
  thumbOf,
  type DesignProject,
} from '@/data/designProjects'

/**
 * The Creative page: a clear plastic pocket sheet clipped into the binder.
 * Every project sits in its own pocket at its real shape, with its name on a strip.
 * A set shows two of its other prints tucked behind; on hover the stack lifts
 * straight up out of the pocket. Clicking lifts the print out (see PrintLightbox).
 */
defineProps<{ mobile?: boolean }>()
const emit = defineEmits<{ open: [slug: string] }>()

const pockets = computed(() =>
  designProjects.map((p) => {
    const main = deskImage(p)
    const all = [...(p.cover ? [p.cover] : []), ...p.images.map((i) => i.src)]
    return {
      p,
      img: thumbOf(main),
      behind: all
        .filter((s) => s !== main)
        .slice(0, 2)
        .map(thumbOf),
      label: (p.label ?? p.title).replace(/\.$/, ''),
    }
  }),
)

/** Width / height of each main print, read when its image loads. */
const ar = reactive<Record<string, number>>({})
const measure = (slug: string, e: Event) => {
  const im = e.target as HTMLImageElement
  if (im.naturalWidth) ar[slug] = im.naturalWidth / im.naturalHeight
}

/**
 * Opening: the print is pulled up out of its sleeve first, then lifted out (see PrintLightbox).
 * Closing is the reverse: it lands above its sleeve, then slides back down into it.
 */
const { printSlug, section } = useFolder()
/**
 * Thumbs wait until the first screen is done, unless the visitor opened Creative directly,
 * and load at once when Creative is opened before that.
 */
const ready = useAfterFirstPaint(location.pathname.startsWith('/creative'))
watch(section, (s) => {
  if (s === 'creative') ready.value = true
})
const out = ref(printSlug.value)
const pulled = ref(printSlug.value)
/** The print sliding back down into its sleeve after it was put back. */
const homing = ref<string | null>(null)
let timers: number[] = []
const clear = () => {
  timers.forEach(clearTimeout)
  timers = []
}
/** Start loading the full print as soon as the pointer is on it, so the flight out is smooth. */
const warm = new Set<string>()
function preload(p: DesignProject) {
  const src = largeOf(deskImage(p))
  if (!src || warm.has(src)) return
  warm.add(src)
  const i = new Image()
  i.src = src
  void i.decode().catch(() => {})
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function open(slug: string) {
  if (pulled.value === slug && !printSlug.value) return
  clear()
  pulled.value = slug
  if (still()) emit('open', slug)
  else timers.push(window.setTimeout(() => emit('open', slug), 200))
}

watch(printSlug, (slug) => {
  clear()
  if (slug) {
    out.value = pulled.value = slug
    return
  }
  // The print lands above its sleeve, the small one takes over there, then slides back in.
  if (still()) {
    out.value = pulled.value = null
    return
  }
  const back = pulled.value
  timers.push(
    window.setTimeout(() => (out.value = null), 390),
    window.setTimeout(() => {
      pulled.value = null
      homing.value = back
    }, 400),
    window.setTimeout(() => (homing.value = null), 850),
  )
})
</script>

<template>
  <div class="sleeves">
    <ul>
      <li
        v-for="{ p, img, behind, label } in pockets"
        :key="p.slug"
        class="slot"
        @pointerenter="(preload(p), (hoverPrint = p.slug))"
        @pointerdown="preload(p)"
      >
        <div class="pk-in" :style="{ '--ar': ar[p.slug] ?? 0.8 }">
          <span class="pk-back" aria-hidden="true"></span>
          <span
            v-for="(src, k) in behind"
            :key="src"
            class="pc bk"
            :class="`b${k + 1}`"
            aria-hidden="true"
          >
            <img
              :src="ready ? src : undefined"
              alt=""
              loading="lazy"
              decoding="async"
              draggable="false"
            />
            <i></i>
          </span>
          <button
            type="button"
            class="pc print"
            :class="{ gone: out === p.slug, pull: pulled === p.slug, home: homing === p.slug }"
            :data-slug="p.slug"
            :aria-label="`Open ${p.title}`"
            @click="open(p.slug)"
          >
            <img
              :src="ready ? img : undefined"
              alt=""
              loading="lazy"
              decoding="async"
              draggable="false"
              @load="measure(p.slug, $event)"
            />
            <i>{{ label }}</i>
          </button>
          <span class="pk-front" aria-hidden="true"></span>
        </div>
      </li>
    </ul>
  </div>
</template>
