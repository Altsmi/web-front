<script setup lang="ts">
/**
 * One piece of work on the home page: its live tile or its picture, never cropped, with its name.
 * A picture that doesn't have the shape of its box sits on its own edge colour.
 */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { edgeOf } from '../layout'
import type { WorkTile } from '../work'
import BrewTile from './BrewTile.vue'
import NinoxTile from './NinoxTile.vue'
import NotTellingTile from './NotTellingTile.vue'
import SoonTile from './SoonTile.vue'
import WebbieTile from './WebbieTile.vue'

const props = defineProps<{
  it: WorkTile
  w: number
  h: number
  /** The name on a strip over the picture, or under it. */
  name: 'over' | 'under'
  /** Only the name, for narrow columns. */
  short?: boolean
  /** A repeat in an endless wall: skipped by the keyboard and screen readers. */
  repeat?: boolean
  /** False while something covers the home page. */
  running: boolean
}>()
const router = useRouter()
const wide = computed(() => props.w > props.h * 1.2)

function open(e: MouseEvent) {
  if (!props.it.to || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  e.preventDefault()
  router.push(props.it.to)
}
</script>

<template>
  <component
    :is="it.to ? 'a' : 'div'"
    class="piece"
    :href="it.to"
    :aria-label="`${it.title}, ${it.soon ? 'coming soon' : it.type}`"
    :tabindex="repeat ? -1 : undefined"
    :aria-hidden="repeat || undefined"
    draggable="false"
    @click="open"
  >
    <span
      class="tile"
      :data-work="it.slug"
      :class="{ live: it.live, soon: it.soon }"
      :style="{
        width: w + 'px',
        height: h + 'px',
        background: it.live || it.soon ? undefined : edgeOf(it.thumb),
      }"
    >
      <BrewTile v-if="it.live === 'brew'" :running="running" />
      <NinoxTile v-else-if="it.live === 'ninox'" :side="Math.min(w, h)" :running="running" />
      <NotTellingTile v-else-if="it.live === 'not-telling'" :wide="wide" />
      <WebbieTile v-else-if="it.live === 'webbie'" :running="running" />
      <SoonTile v-else-if="it.soon" :mark="it.soon" :wide="wide" />
      <img v-else :src="it.thumb" alt="" draggable="false" loading="lazy" decoding="async" />
    </span>
    <span class="nm" :class="name">
      <b>{{ it.title }}</b>
      <template v-if="!short">{{ it.type }}</template>
    </span>
  </component>
</template>
