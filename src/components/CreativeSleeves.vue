<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useFolder } from '@/composables/useFolder'
import { deskImage, designProjects, thumbOf } from '@/data/designProjects'

/**
 * The Creative page: a clear plastic pocket sheet clipped into the binder.
 * Every project sits in its own pocket at its real shape, with its name on a strip.
 * A set shows two of its other prints tucked behind; on hover the stack lifts
 * straight up out of the pocket. Clicking lifts the print out (see PrintLightbox).
 */
defineProps<{ mobile?: boolean }>()
defineEmits<{ open: [slug: string] }>()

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
 * The print that is lifted out. Its stack stays in the pocket.
 * When it's put back, wait for it to fly home before showing it again.
 */
const { printSlug } = useFolder()
const out = ref(printSlug.value)
let timer = 0
watch(printSlug, (slug) => {
  clearTimeout(timer)
  if (slug) out.value = slug
  else timer = window.setTimeout(() => (out.value = null), 300)
})
</script>

<template>
  <div class="sleeves">
    <span class="holes" aria-hidden="true"><b></b><b></b><b></b></span>
    <ul>
      <li v-for="{ p, img, behind, label } in pockets" :key="p.slug" class="slot">
        <div class="pk-in" :style="{ '--ar': ar[p.slug] ?? 0.8 }">
          <span class="pk-back" aria-hidden="true"></span>
          <span
            v-for="(src, k) in behind"
            :key="src"
            class="pc bk"
            :class="`b${k + 1}`"
            aria-hidden="true"
          >
            <img :src="src" alt="" loading="lazy" decoding="async" draggable="false" />
            <i></i>
          </span>
          <button
            type="button"
            class="pc print"
            :class="{ gone: out === p.slug }"
            :data-slug="p.slug"
            :aria-label="`Open ${p.title}`"
            @click="$emit('open', p.slug)"
          >
            <img
              :src="img"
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
