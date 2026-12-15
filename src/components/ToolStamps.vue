<script setup lang="ts">
import { computed, ref } from 'vue'
import { tools as aboutTools } from '@/data/about'
import { caseStudies } from '@/data/caseStudies'
import { designProjects } from '@/data/designProjects'

/**
 * Tools as postage stamps. Click one and a postmark lands on it with the
 * number of projects it was used in; the names show underneath.
 * Only the tools listed in about.ts show, and only if something used them.
 */
const COLORS = ['#AC2B24', '#2B47C9', '#201D1C', '#3E6B4F', '#7A5A2E', '#E6A1AC']
/** What a tool was used for, when no project in the data lists it. "[" = red placeholder. */
const NOTES: Record<string, string> = {
  Claude: 'Organizing information',
  Vue: 'This portfolio',
  TypeScript: 'This portfolio',
  'C#': 'ASP.NET backends and desktop apps in Avalonia',
}

const clean = (t: string) => t.replace(/\.$/, '')

const stamps = aboutTools
  .map((name) => ({
    name,
    used: [
      ...caseStudies.filter((c) => c.tools.includes(name)).map((c) => c.title),
      ...designProjects.filter((p) => p.tools.includes(name)).map((p) => clean(p.title)),
    ],
    note: NOTES[name],
  }))
  .filter((s) => s.used.length || s.note)
  .map((s, i) => ({ ...s, color: COLORS[i % COLORS.length]!, shape: i % 3 }))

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
        <span v-if="active === s.name && s.used.length" class="postmark" aria-hidden="true">
          <small>Used in</small><b>{{ s.used.length }}</b
          ><small>{{ s.used.length === 1 ? 'project' : 'projects' }}</small>
        </span>
      </li>
    </ul>
    <p class="st-cap" aria-live="polite">
      <template v-if="current">
        <b>{{ current.name }}:</b>
        {{ current.used.join(', ')
        }}<template v-if="current.used.length && current.note">, </template>
        <span v-if="current.note" :class="{ ph: current.note.startsWith('[') }">{{
          current.note
        }}</span>
      </template>
      <template v-else>Click a stamp to see where I used it.</template>
    </p>
  </div>
</template>
