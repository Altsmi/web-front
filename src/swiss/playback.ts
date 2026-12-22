import { ref } from 'vue'

/** Whether the looping videos run. Off from the start for people who ask for less motion. */
export const playing = ref(
  typeof matchMedia === 'undefined' || !matchMedia('(prefers-reduced-motion: reduce)').matches,
)
/** True while the case panel or the viewer sits over the page, so the page's videos rest. */
export const pageCovered = ref(false)
