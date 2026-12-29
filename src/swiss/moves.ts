/**
 * Moving between pages. The picture you open grows from its place into the next page and shrinks
 * back when you return, while the printed grid stays still under it. Browsers without view
 * transitions, and people who ask for less motion, get the plain page change.
 */
import { nextTick } from 'vue'
import type { RouteLocationNormalized as Route, Router } from 'vue-router'

/** Where things on the home page were when it was left, so they are found in the same place. */
export const home = {
  /** The walls have rolled in once this visit. */
  opened: false,
  /** Scroll of each wall's columns, by wall. */
  walls: {} as Record<string, number[]>,
  /** Scroll of the page, on phones. */
  top: 0,
  /** The piece being returned to: its wall makes sure it is on screen. */
  back: '',
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const NAME = 'work'
/** Set when the browser already animates a swipe back by itself. */
let swiped = false
if (typeof window !== 'undefined')
  addEventListener('popstate', (e) => {
    swiped = !!e.hasUAVisualTransition
  })

/** The part of an element that is on screen and inside its wall, as insets from its own edges. */
function cut(el: Element) {
  const r = el.getBoundingClientRect()
  const w = el.closest('.wall')?.getBoundingClientRect()
  const top = Math.max(0, w?.top ?? 0)
  const bottom = Math.min(innerHeight, w?.bottom ?? innerHeight)
  const seen = Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, top))
  return {
    area: r.width * seen,
    share: r.height ? seen / r.height : 0,
    top: w ? Math.max(0, w.top - r.top) : 0,
    bottom: w ? Math.max(0, r.bottom - w.bottom) : 0,
  }
}

/** The best visible picture of a piece of work. Endless walls hold it more than once. */
function find(slug: string, within: string) {
  const all = document.querySelectorAll<HTMLElement>(`${within} [data-work="${CSS.escape(slug)}"]`)
  return [...all]
    .map((el) => ({ el, ...cut(el) }))
    .filter((x) => x.share > 0.15)
    .sort((a, b) => b.area - a.area)[0]
}

const page = (r: Route) => (r.name === 'case' ? 'project' : r.name === 'creative' ? 'home' : r.name)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Waits for the picture on the new page, but never long: the screen is still meanwhile. */
async function arrive(slug: string, within: string) {
  for (let n = 0; n < 25; n++) {
    const hit = find(slug, within)
    if (hit && (!(hit.el instanceof HTMLImageElement) || hit.el.complete)) return hit
    if (n > 3 && !hit && within === 'main') return undefined
    await wait(16)
  }
  return find(slug, within)
}

const inset = (c?: { top: number; bottom: number }) =>
  `inset(${c?.top ?? 0}px 0 ${c?.bottom ?? 0}px 0)`

export function installMoves(router: Router) {
  let arrived = () => {}
  /** Clears the marks of the last move. A new move may start before the last one ends. */
  let tidy = () => {}
  router.afterEach(() => arrived())

  router.beforeResolve((to, from) => {
    if (from.name === 'home') home.top = scrollY
    home.back = to.name === 'home' && from.params.slug ? String(from.params.slug) : ''
    const byHand = swiped
    swiped = false
    if (!from.name || byHand || calm() || !document.startViewTransition) return
    // the viewer opens over the home page, everything else replaces the page
    const opens = to.name === 'creative'
    const closes = from.name === 'creative'
    const over = opens || closes
    if (page(to) === page(from) && to.params.slug === from.params.slug) return

    tidy()
    const slug = String((to.name === 'home' ? from : to).params.slug ?? '')
    const old = slug ? find(slug, closes ? '.lb-ov' : 'main') : undefined
    if (over && (!old || page(to) !== page(from))) return

    const root = document.documentElement
    if (old) old.el.style.viewTransitionName = NAME
    // the first page fades in by itself, later ones come in with a move
    root.classList.add('moved')
    root.dataset.move = over ? 'over' : 'page'
    return new Promise<void>((go) => {
      let hit: ReturnType<typeof find>
      let done = false
      const clear = () => {
        if (done) return
        done = true
        if (old) old.el.style.viewTransitionName = old.el.style.visibility = ''
        if (hit) hit.el.style.viewTransitionName = ''
        delete root.dataset.move
      }
      tidy = clear
      const move = document.startViewTransition(async () => {
        const there = new Promise<void>((r) => (arrived = r))
        go()
        await Promise.race([there, wait(600)])
        // the page is drawn, then the router sets its scroll
        await nextTick()
        await wait(0)
        if (!old) return
        const found = await arrive(slug, opens ? '.lb-ov' : 'main')
        if (done) return
        hit = found
        old.el.style.viewTransitionName = ''
        if (opens) old.el.style.visibility = 'hidden'
        if (hit) hit.el.style.viewTransitionName = NAME
      })
      // a piece half under the edge of its wall comes out from under it
      move.ready
        .then(() => {
          if (!old || !hit) return
          root.animate(
            { clipPath: [inset(old), inset(hit)] },
            {
              pseudoElement: `::view-transition-group(${NAME})`,
              duration: 650,
              easing: 'cubic-bezier(0.35, 0, 0.1, 1)',
              fill: 'both',
            },
          )
        })
        .catch(() => {})
      move.finished.catch(() => {}).then(clear)
    })
  })
}
