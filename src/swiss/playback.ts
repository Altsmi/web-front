import { ref } from 'vue'

/** False for people whose device asks for less motion. */
export const motionOk =
  typeof matchMedia === 'undefined' || !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Whether the loops run. Only the image viewer can pause them, and closing it starts them again. */
export const playing = ref(motionOk)
