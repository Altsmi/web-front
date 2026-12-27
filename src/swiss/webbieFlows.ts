import { ref } from 'vue'

/** The clickable Webbie demo: which flow it shows, and whether it is playing by itself. */
export const flow = ref('replies')
export const watching = ref(false)
/** Goes up by one each time "Watch it" is pressed. */
export const watchAsked = ref(0)

export const FLOWS = [
  ['replies', 'Delete old replies'],
  ['bots', 'Cross out bots'],
  ['chat', 'Take back messages'],
] as const
