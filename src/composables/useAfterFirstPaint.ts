import { onMounted, ref } from 'vue'

/**
 * True once the first screen has loaded and the browser is idle.
 * Images that are hidden behind other pages wait for it, so the cover shows faster.
 * `now` skips the wait (e.g. the visitor landed straight on that page).
 */
export function useAfterFirstPaint(now = false) {
  const ready = ref(now)
  onMounted(() => {
    if (ready.value) return
    const go = () => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
      idle(() => (ready.value = true), { timeout: 1500 })
    }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
  })
  return ready
}
