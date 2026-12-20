import { computed, ref } from 'vue'
import { modeFor } from './layout'

/** Window size and the layout mode it picks (desktop, tablet or phone). */
/* The layout width, not innerWidth: on phones innerWidth follows pinch zoom. */
const width = () => document.documentElement.clientWidth || innerWidth
const w = ref(typeof window === 'undefined' ? 1440 : width())
const h = ref(typeof window === 'undefined' ? 912 : innerHeight)
if (typeof window !== 'undefined')
  addEventListener('resize', () => {
    w.value = width()
    h.value = innerHeight
  })

export const vw = w
export const vh = h
export const mode = computed(() => modeFor(w.value))
