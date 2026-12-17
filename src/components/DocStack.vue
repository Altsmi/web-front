<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import { caseStudies, nextCase } from '@/data/caseStudies'

/**
 * The stack of case sheets in the Work section. When `active` changes, the old top sheet
 * slides out, goes under the stack, and the picked sheet ends on top.
 */
const props = defineProps<{ active: string; animate: boolean }>()
const emit = defineEmits<{ open: [slug: string]; pick: [slug: string] }>()

// Bottom → top: the active sheet is last, so it sits on top.
const order = ref(caseStudies.map((c) => c.slug).reverse())
const toTop = (k: string) => order.value.filter((x) => x !== k).concat(k)
order.value = toTop(props.active)
const top = ref(props.active)
const shuf = ref<string | null>(null)
const rise = ref<string | null>(null)
let timers: number[] = []

watch(
  () => props.active,
  async (k, old) => {
    timers.forEach(clearTimeout)
    timers = []
    if (!props.animate || !old || old === k) {
      order.value = toTop(k)
      top.value = k
      return
    }
    shuf.value = rise.value = null
    await nextTick()
    void document.body.offsetWidth // restart the animation
    shuf.value = old
    rise.value = k
    timers.push(
      window.setTimeout(() => {
        order.value = [old, ...order.value.filter((x) => x !== k && x !== old), k]
        top.value = k
      }, 350),
      window.setTimeout(() => (shuf.value = rise.value = null), 740),
    )
  },
)

const tilt = (j: number) => (j === 0 ? 0 : j % 2 ? -1 : 1)
</script>

<template>
  <div class="stack" :class="{ live: animate }">
    <div
      v-for="(c, j) in caseStudies"
      :key="c.slug"
      class="doc"
      :class="{ top: c.slug === top, shuf: c.slug === shuf, rise: c.slug === rise }"
      :style="{ zIndex: order.indexOf(c.slug) + 1, '--j': j, transform: `rotate(${tilt(j)}deg)` }"
    >
      <!-- The clip holds the top sheet, so it leaves with it on a shuffle -->
      <div class="paperclip" aria-hidden="true"></div>
      <button type="button" class="itab" tabindex="-1" @click="emit('pick', c.slug)">
        {{ c.title }}
      </button>
      <div class="doc-body" :inert="c.slug !== top">
        <h3>{{ c.title }}</h3>
        <p class="meta">{{ c.kind }} / {{ c.timeline }}</p>
        <img
          class="pic"
          decoding="async"
          :src="(c.card ?? c.hero).src"
          :alt="(c.card ?? c.hero).alt"
        />
        <div class="pr"><span class="k">Problem</span><PlaceholderText :text="c.problem" /></div>
        <div class="pr"><span class="k">Result</span><PlaceholderText :text="c.result" /></div>
        <div class="cta">
          <button type="button" class="btn" @click="emit('open', c.slug)">Open case file →</button>
          <button type="button" class="lnk" @click="emit('pick', nextCase(c.slug).slug)">
            Next: {{ nextCase(c.slug).title }} →
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
