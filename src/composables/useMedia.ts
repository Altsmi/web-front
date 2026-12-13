import { onBeforeUnmount, ref } from 'vue'

/** True while the media query matches. */
export function useMedia(query: string) {
  const mq = window.matchMedia(query)
  const matches = ref(mq.matches)
  const update = () => (matches.value = mq.matches)
  mq.addEventListener('change', update)
  onBeforeUnmount(() => mq.removeEventListener('change', update))
  return matches
}
