import type { Directive } from 'vue'

/**
 * v-sketch draws a hand-drawn border on an element.
 *
 *   <div v-sketch.box>        box with a slightly wobbly 3.5px border
 *   <a v-sketch.btn>          same, drawn behind the text (for .btn)
 *   <li v-sketch.pill>        rounded outline
 *   <div v-sketch.frame>      thin box with a pencil X across it (image placeholder)
 *   <div v-sketch="{ w: 5 }"> any preset can be tuned: w (px), color, dash, cross, z
 *
 * It is plain SVG (no blur filter), so the lines stay sharp on any screen.
 * The element only needs to be position: relative (or absolute) already.
 * Corners overshoot a little and every element wobbles differently, like a pen would.
 */
export interface SketchOptions {
  /** Stroke width in px */
  w?: number
  /** Any CSS colour */
  color?: string
  /** stroke-dasharray, e.g. '15 11' */
  dash?: string
  /** Draw a fully rounded outline instead of four sides (pills) */
  round?: boolean
  /** How many times each side is drawn (default 2, like a pen going over it again) */
  passes?: number
  /** How far each stroke runs past the corner, in px */
  over?: number
  /** Opacity of a corner-to-corner X (0 = none) */
  cross?: number
  /** z-index of the drawing. Use -1 to put it behind the element's text. */
  z?: number
}

const INK = 'var(--color-ink)'

const presets: Record<string, SketchOptions> = {
  box: { w: 3.6, color: INK },
  btn: { w: 3.6, color: INK, z: -1 },
  thick: { w: 3.6, color: INK, over: 12 },
  pill: { w: 2.5, color: INK, round: true, z: -1 },
  frame: { w: 3, color: INK, cross: 0.4 },
  dashed: { w: 3, color: 'var(--color-quiet)', dash: '15 11' },
}

const NS = 'http://www.w3.org/2000/svg'
type Pt = [number, number]

/** Repeatable noise from a seed, 0..1 */
const rnd = (k: number) => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Points along a slightly wavy line */
function wobble(x1: number, y1: number, x2: number, y2: number, seed: number, amp: number): Pt[] {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const steps = Math.max(2, Math.round(len / 20))
  const p1 = rnd(seed) * 6.28
  const p2 = rnd(seed + 1) * 6.28
  const f1 = 0.012 + rnd(seed + 2) * 0.006
  const f2 = 0.034 + rnd(seed + 3) * 0.012
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const l = t * len
    const o = amp * (0.7 * Math.sin(l * f1 + p1) + 0.3 * Math.sin(l * f2 + p2))
    out.push([x1 + dx * t + nx * o, y1 + dy * t + ny * o])
  }
  return out
}

const toPath = (pts: Pt[], close = false) =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('') +
  (close ? 'Z' : '')

/** Points around a rounded rectangle (for pills) */
function roundedPoints(svg: SVGSVGElement, w: number, h: number, sw: number, seed: number): Pt[] {
  const i = sw / 2
  const rect = document.createElementNS(NS, 'rect')
  rect.setAttribute('x', String(i))
  rect.setAttribute('y', String(i))
  rect.setAttribute('width', String(w - sw))
  rect.setAttribute('height', String(h - sw))
  rect.setAttribute('rx', String(Math.min(h / 2 - i, 30)))
  svg.appendChild(rect)
  const total = rect.getTotalLength()
  const n = Math.max(8, Math.round(total / 5))
  const raw: Pt[] = []
  for (let k = 0; k <= n; k++) {
    const p = rect.getPointAtLength((total * k) / n)
    raw.push([p.x, p.y])
  }
  svg.removeChild(rect)
  const p1 = rnd(seed) * 6.28
  const f1 = 0.012 + rnd(seed + 2) * 0.006
  return raw.map(([x, y], k) => {
    const a = raw[Math.max(0, k - 1)]!
    const b = raw[Math.min(n, k + 1)]!
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const m = Math.hypot(dx, dy) || 1
    const o = 0.9 * Math.sin(((total * k) / n) * f1 + p1)
    return [x - (dy / m) * o, y + (dx / m) * o]
  })
}

interface State {
  svg: SVGSVGElement
  opts: SketchOptions
  seed: number
  ro: ResizeObserver
}

const states = new WeakMap<HTMLElement, State>()
let counter = 0

function draw(el: HTMLElement, state: State) {
  const w = el.clientWidth
  const h = el.clientHeight
  if (w < 6 || h < 3) return
  const { svg, opts, seed } = state
  const sw = opts.w ?? 3.5
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  svg.textContent = ''

  let n = 0
  const jitter = () => (rnd(seed + ++n) - 0.5) * 2
  const add = (d: string, width: number, color: string, dash?: string) => {
    const path = document.createElementNS(NS, 'path')
    path.setAttribute('d', d)
    path.style.stroke = color
    path.style.strokeWidth = `${width}px`
    if (dash) path.style.strokeDasharray = dash
    svg.appendChild(path)
  }
  const color = opts.color ?? INK

  if (opts.round) {
    add(toPath(roundedPoints(svg, w, h, sw, seed), true), sw, color, opts.dash)
  } else {
    const i = sw / 2
    // Like the Figma boxes: every side is drawn twice, a few px apart, and each stroke
    // runs well past the corner so the corners cross.
    const passes = opts.passes ?? (opts.dash ? 1 : 2)
    const over = opts.over ?? Math.min(9, Math.max(3, Math.min(w, h) * 0.14))
    const amp = 0.9
    const edge = (k: number) => Math.abs(jitter()) * over * 0.6 + over * 0.4 * (k + 1) * 0.5
    for (let pass = 0; pass < passes; pass++) {
      const dir = pass % 2 === 0 ? 1 : -1
      const left = i + (pass ? 1.5 : 0) + jitter()
      const right = w - i - (pass ? 1.5 : 0) + jitter()
      const top = i + (pass ? 1.2 : 0) + jitter()
      const bottom = h - i - (pass ? 1.2 : 0) + jitter()
      const sides: [number, number, number, number][] = [
        [left - edge(0), top, right + edge(1), top],
        [right, top - edge(2), right, bottom + edge(3)],
        [right + edge(4), bottom, left - edge(5), bottom],
        [left, bottom + edge(6), left, top - edge(7)],
      ]
      sides.forEach(([x1, y1, x2, y2], k) => {
        const reverse = dir < 0 ? [x2, y2, x1, y1] : [x1, y1, x2, y2]
        add(
          toPath(
            wobble(
              reverse[0]!,
              reverse[1]!,
              reverse[2]!,
              reverse[3]!,
              seed + pass * 100 + k * 10,
              amp,
            ),
          ),
          sw,
          color,
          opts.dash,
        )
      })
    }
  }

  if (opts.cross) {
    const i = sw / 2
    const grey = `rgb(20 20 20 / ${opts.cross})`
    add(toPath(wobble(i, i, w - i, h - i, seed + 50, 1.4)), 1.5, grey)
    add(toPath(wobble(w - i, i, i, h - i, seed + 55, 1.4)), 1.5, grey)
  }
}

function optionsFor(binding: {
  value?: SketchOptions
  modifiers: Partial<Record<string, boolean>>
}) {
  const base = Object.keys(binding.modifiers)
    .map((name) => presets[name])
    .find(Boolean)
  return { ...(base ?? presets.box), ...binding.value }
}

export const sketch: Directive<HTMLElement, SketchOptions | undefined> = {
  mounted(el, binding) {
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('focusable', 'false')
    const opts = optionsFor(binding)
    Object.assign(svg.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      overflow: 'visible',
      pointerEvents: 'none',
      fill: 'none',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    })
    if (opts.z !== undefined) svg.style.zIndex = String(opts.z)
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    el.appendChild(svg)

    const state: State = {
      svg,
      opts,
      seed: 11 + ++counter * 17,
      ro: new ResizeObserver(() => draw(el, state)),
    }
    states.set(el, state)
    state.ro.observe(el)
    draw(el, state)
  },
  updated(el, binding) {
    const state = states.get(el)
    if (!state) return
    state.opts = optionsFor(binding)
    draw(el, state)
  },
  unmounted(el) {
    const state = states.get(el)
    // The drawing stays on the element: a page that is leaving keeps its lines while it slides away.
    // (The svg is removed together with the element.)
    state?.ro.disconnect()
    states.delete(el)
  },
}
