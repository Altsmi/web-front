<script setup lang="ts">
import { computed, ref } from 'vue'
import PlaceholderText from '@/components/PlaceholderText.vue'
import { tools as aboutTools } from '@/data/about'
import { caseStudies } from '@/data/caseStudies'
import { designProjects } from '@/data/designProjects'

/**
 * Tools as postage stamps. Click one and a postmark lands on it with the
 * number of projects it was used in; the names show underneath.
 */
const CODE = ['Vue', 'TypeScript']
const COLORS = ['#AC2B24', '#2B47C9', '#201D1C', '#3E6B4F', '#7A5A2E', '#E6A1AC']

const clean = (t: string) => t.replace(/\.$/, '')
const order = ['Figma', 'FigJam', 'Maze', 'Illustrator', 'Photoshop', 'InDesign']
const names = [
  ...new Set([
    ...order,
    ...aboutTools,
    ...designProjects.flatMap((p) => p.tools),
    ...caseStudies.flatMap((c) => c.tools),
  ]),
]

const stamps = names.map((name, i) => {
  const used = [
    ...caseStudies.filter((c) => c.tools.includes(name)).map((c) => c.title),
    ...designProjects.filter((p) => p.tools.includes(name)).map((p) => clean(p.title)),
    ...(CODE.includes(name) ? ['This portfolio'] : []),
  ]
  return { name, used, color: COLORS[i % COLORS.length]!, shape: i % 3 }
})

const active = ref<string | null>(null)
const current = computed(() => stamps.find((s) => s.name === active.value))
function hit(name: string) {
  // Re-trigger the postmark animation when the same stamp is clicked again.
  active.value = null
  requestAnimationFrame(() => (active.value = name))
}
</script>

<template>
  <div class="stamps">
    <span class="k">Tools</span>
    <ul>
      <li v-for="s in stamps" :key="s.name">
        <button
          type="button"
          class="stamp"
          :class="[`sh${s.shape}`, { on: active === s.name, pale: s.color === '#E6A1AC' }]"
          :aria-pressed="active === s.name"
          @click="hit(s.name)"
        >
          <span class="st-in" :style="{ backgroundColor: s.color }">
            <b>{{ s.name }}</b>
          </span>
        </button>
        <span v-if="active === s.name" class="postmark" aria-hidden="true">
          <small>Used in</small><b>{{ s.used.length || '?' }}</b
          ><small>{{ s.used.length === 1 ? 'project' : 'projects' }}</small>
        </span>
      </li>
    </ul>
    <p class="st-cap" aria-live="polite">
      <template v-if="current">
        <b>{{ current.name }}:</b>
        <PlaceholderText v-if="current.used.length" :text="current.used.join(', ')" />
        <PlaceholderText v-else text="[add the projects you used it in]" />
      </template>
      <template v-else>Click a stamp to see where I used it.</template>
    </p>
  </div>
</template>
