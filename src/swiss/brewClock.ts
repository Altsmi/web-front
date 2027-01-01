import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from 'vue'

/** Seconds into the loop, the same for every goose tile on the page. */
const time = ref(0)
/** Each tile on the page: whether it is near the screen, and whether it may move. */
const tiles = new Map<Element, { near: boolean; on: () => boolean }>()
let raf = 0
let last = 0

/**
 * The goose tile's clock. It runs while any tile is near the screen and holds its place otherwise,
 * so a copy that the wall scrolls in is always in the same pose as the one that left.
 */
export function useBrewClock(
  root: Readonly<Ref<SVGSVGElement | null>>,
  loop: number,
  on: () => boolean,
) {
  function tick(now: number) {
    // a tab that was in the background carries on from where it was
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if ([...tiles.values()].some((t) => t.near && t.on())) time.value = (time.value + dt) % loop
    raf = requestAnimationFrame(tick)
  }
  let el: SVGSVGElement
  let sight: IntersectionObserver
  onMounted(() => {
    el = root.value!
    const tile = { near: false, on }
    tiles.set(el, tile)
    sight = new IntersectionObserver((e) => (tile.near = e.at(-1)!.isIntersecting))
    sight.observe(el)
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  })
  onBeforeUnmount(() => {
    sight.disconnect()
    tiles.delete(el)
    if (tiles.size) return
    cancelAnimationFrame(raf)
    raf = 0
  })
  return readonly(time)
}
