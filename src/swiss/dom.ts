/** The printed grid and the slide-in of strips. */
import { CFG, type Mode } from './layout'

/**
 * The drafting grid as SVG, drawn like the Figma guides: column and row edges, plus faint
 * subdivisions (11 per column, 5 per row). `ox` shifts it so a panel lines up with the page.
 */
export function gridSvg(mode: Mode, h: number, ox = 0) {
  const C = CFG[mode]
  const IW = C.SW - 2 * C.MG
  const H = h - 48
  const cols: number[] = []
  const rows: number[] = []
  C.CX.forEach((cx) => cols.push(cx - C.MG, cx - C.MG + C.CW))
  for (let y = 0; y < H - 40; y += 148) rows.push(y, y + 124)
  let L = ''
  // the last column's right edge falls on the svg's edge: pull it in a pixel so it shows
  const v = (x0: number, c: string) => {
    const x = Math.min(x0, IW - 1)
    L += `<line x1="${x + 0.5}" y1="0" x2="${x + 0.5}" y2="${H}" stroke="var(${c})"/>`
  }
  const hz = (y: number, c: string) =>
    (L += `<line x1="0" y1="${y + 0.5}" x2="${IW}" y2="${y + 0.5}" stroke="var(${c})"/>`)
  for (let c = 0; c < cols.length / 2; c++) {
    const a = cols[c * 2]!
    const b = cols[c * 2 + 1]!
    for (let i = 1; i < 11; i++) v(Math.floor(a + ((b - a) * i) / 11), '--sub')
  }
  for (let r = 0; r < rows.length; r += 2)
    for (let i = 1; i < 5; i++) hz(Math.floor(rows[r]! + 24.8 * i), '--sub')
  cols.forEach((x) => v(x, '--line'))
  rows.forEach((y) => hz(y, '--line'))
  hz(H - 1, '--line')
  return `<svg class="grid" aria-hidden="true" style="left:${C.MG + ox}px;top:24px;width:${IW}px;height:${H}px" viewBox="0 0 ${IW} ${H}" shape-rendering="crispEdges">${L}</svg>`
}

/* Strips slide in once their row is on screen (vertical check only, so it works in any overlay). */
const pend = new Set<HTMLElement>()
function check() {
  const H = innerHeight
  pend.forEach((g) => {
    const r = g.getBoundingClientRect()
    if (r.height && r.top < H && r.bottom > 0) {
      pend.delete(g)
      setTimeout(() => g.classList.add('seen'), +(g.dataset.d ?? 0))
    }
  })
}
if (typeof window !== 'undefined') {
  addEventListener('scroll', check, { passive: true, capture: true })
  addEventListener('resize', check)
}

/**
 * Each strip starts at the edge nearer its centre. Strips close to the edge slide out from under
 * it; ones further in travel 300px and fade in. Later strips start a little later.
 */
export function reveal(root: HTMLElement) {
  const gs = [...root.querySelectorAll<HTMLElement>('.g:not(.tag)')]
  // set start positions with transitions off, so nothing animates out before it slides in
  gs.forEach((g) => {
    g.style.transition = 'none'
    g.classList.remove('seen')
    pend.delete(g)
    const W = (g.parentElement as HTMLElement).offsetWidth
    const x = g.offsetLeft
    const w = g.offsetWidth
    const left = x + w / 2 < W / 2
    g.classList.toggle('l', left)
    g.classList.toggle('r', !left)
    const edge = left ? x + w - 24 : W - 24 - x
    const dist = Math.min(edge, 300)
    g.style.setProperty('--dx', `${left ? -dist : dist}px`)
    g.style.setProperty('--o0', edge > 300 ? '0' : '1')
    g.dataset.d = String(
      Math.min(600, Math.round(parseFloat(g.style.top) / 3 + parseFloat(g.style.left) / 12)),
    )
  })
  void root.offsetWidth
  gs.forEach((g) => {
    g.style.transition = ''
    pend.add(g)
  })
  // first load: wait for the font so text doesn't reflow mid-slide
  Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 800)),
  ]).then(() => requestAnimationFrame(() => requestAnimationFrame(check)))
}

/** Strips slide back out to their side (used when the image viewer closes). */
export function unreveal(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.g.seen').forEach((g) => {
    g.classList.remove('seen')
    pend.delete(g)
  })
}
