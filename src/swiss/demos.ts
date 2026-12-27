import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

/**
 * Clickable demos that play by themselves. Only one plays at a time: the one nearest the middle
 * of the screen. The others hold where they are.
 */
const frames = new Set<HTMLElement>()
const lead = ref<HTMLElement>()
let asked = 0

const inView = (r: DOMRect) => r.bottom > 0 && r.top < innerHeight
function choose() {
  asked = 0
  let best: HTMLElement | undefined
  let far = Infinity
  for (const el of frames) {
    const r = el.getBoundingClientRect()
    // at least half of it shows, or it fills half the screen
    const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)
    if (seen < Math.min(r.height, innerHeight) / 2) continue
    const d = Math.abs((r.top + r.bottom - innerHeight) / 2)
    if (d < far) [best, far] = [el, d]
  }
  lead.value = best
}
const ask = () => (asked ||= requestAnimationFrame(choose))

export function useDemo(el: Ref<HTMLIFrameElement | null>, on: () => boolean) {
  const ready = ref(false)
  const send = (flow: string) => el.value?.contentWindow?.postMessage({ flow }, location.origin)
  const hear = (e: MessageEvent) => {
    if (e.source === el.value?.contentWindow && e.data?.flow === 'ready') ready.value = true
  }
  let io: IntersectionObserver | undefined
  onMounted(() => {
    const f = el.value!
    if (!frames.size) {
      addEventListener('scroll', ask, { passive: true })
      addEventListener('resize', ask)
    }
    frames.add(f)
    addEventListener('message', hear)
    // someone tried it, then scrolled on: it may play by itself again next time
    io = new IntersectionObserver(([e]) => {
      if (e && !inView(e.boundingClientRect)) send('away')
      ask()
    })
    io.observe(f)
  })
  onBeforeUnmount(() => {
    io?.disconnect()
    removeEventListener('message', hear)
    if (el.value) frames.delete(el.value)
    if (!frames.size) {
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  })
  watch(
    () => ready.value && [on() && !!lead.value && lead.value === el.value],
    (s) => s && send(s[0] ? 'play' : 'hold'),
  )
}
