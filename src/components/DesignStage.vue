<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * A layout drawn at a fixed design size (the Figma frame) and scaled to fit the width.
 * Children are placed with absolute left/top in design pixels, so what you see is the
 * Figma frame, 1:1, at any screen width.
 */
const props = withDefaults(defineProps<{ w?: number; h: number }>(), { w: 1440 })

const root = ref<HTMLElement | null>(null)
const scale = ref(1)
let ro: ResizeObserver | undefined

onMounted(() => {
  const el = root.value
  if (!el) return
  const measure = () => (scale.value = el.clientWidth / props.w)
  measure()
  ro = new ResizeObserver(measure)
  ro.observe(el)
})
onBeforeUnmount(() => ro?.disconnect())

const outer = computed(() => ({ height: `${props.h * scale.value}px` }))
const inner = computed(() => ({
  width: `${props.w}px`,
  height: `${props.h}px`,
  transform: `scale(${scale.value})`,
}))
</script>

<template>
  <div ref="root" class="relative mx-auto w-full max-w-[1760px]" :style="outer">
    <div class="absolute top-0 left-0 origin-top-left" :style="inner">
      <slot />
    </div>
  </div>
</template>
