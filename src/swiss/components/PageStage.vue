<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import type { Act, Mode, Page } from '../layout'
import { gridSvg, reveal } from '../dom'
import SwissItem from './SwissItem.vue'

/** A page: the printed grid, then its strips. Strips slide in whenever `revealKey` changes. */
const props = defineProps<{
  page: Page
  mode: Mode
  revealKey: string
  /** Shift of the grid, so a panel lines up with the page under it. */
  gridOffset?: number
  width?: number
  /** Something sits over this page, or it is closed: its videos rest. */
  covered?: boolean
}>()
defineEmits<{ act: [act: Act] }>()
const el = ref<HTMLElement>()
const grid = computed(() => gridSvg(props.mode, props.page.height, props.gridOffset ?? 0))
const items = computed(() => props.page.items.filter((i) => i.kind !== 'mos' && i.kind !== 'lbimg'))

async function run() {
  await nextTick()
  if (el.value) reveal(el.value)
}
onMounted(run)
watch(() => props.revealKey, run)
defineExpose({ el, replay: run })
</script>

<template>
  <div
    ref="el"
    class="stage-in"
    :style="{
      position: 'relative',
      height: page.height + 'px',
      width: width ? width + 'px' : undefined,
    }"
  >
    <div v-html="grid" style="display: contents" />
    <SwissItem
      v-for="(it, i) in items"
      :key="i"
      :item="it"
      :covered="covered"
      @act="$emit('act', $event)"
    />
    <slot />
  </div>
</template>
