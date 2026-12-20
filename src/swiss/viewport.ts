import { computed, ref } from 'vue'
import { modeFor } from './layout'

/** Window size and the layout mode it picks (desktop, tablet or phone). */
const w = ref(typeof window === 'undefined' ? 1440 : innerWidth)
const h = ref(typeof window === 'undefined' ? 912 : innerHeight)
if (typeof window !== 'undefined')
  addEventListener('resize', () => {
    w.value = innerWidth
    h.value = innerHeight
  })

export const vw = w
export const vh = h
export const mode = computed(() => modeFor(w.value))
