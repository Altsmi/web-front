/**
 * Webbie's two animations, drawn on a canvas: the bars of the logo black out old posts.
 * drawShove is the home tile, drawConfessions the project banner. Both take a time in seconds and
 * draw that one frame, so a still is just a frame. useLoop plays them.
 */
import '@fontsource-variable/wix-madefor-display/wght.css'
import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'

type C = CanvasRenderingContext2D
interface Bar {
  x0: number
  x1: number
  cy: number
  h: number
}
export interface Scene {
  /** Length of one loop, and the frame shown when nothing should move. */
  loop: number
  still: number
  /** Drawing size. The canvas is scaled to fit it. */
  w: number
  h: number
  draw: (c: C, t: number, h: number) => void
}

export const YELLOW = '#ffe033'
const INK = '#111'
const PAPER = '#fff'
const FACE = '"Wix Madefor Display Variable"'

/* ---- timing ---- */
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** How far t is between two times, 0 to 1. */
const seg = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const glide = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)
const land = (k: number) => 1 - (1 - k) ** 3
const leave = (k: number) => k ** 3
const pop = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
const blink = (t: number, at: number) => Math.min(1, Math.abs(t - at) / 0.1)
/** A shake that dies out. */
const wobble = (t: number, from: number, size: number, speed: number, fade: number) =>
  t > from ? Math.sin((t - from) * speed) * size * Math.exp(-(t - from) * fade) : 0

/* ---- drawing ---- */
/** The logo on its 400 unit grid: left edge, right edge and centre line of each bar. */
const LOGO: [number, number, number][] = [
  [130.2, 340.7, 52.6],
  [161.4, 372, 126.3],
  [79.1, 289.6, 200],
  [28.1, 238.6, 273.7],
  [98, 308.6, 347.4],
]
const BAR_H = 65.26
const logoBar = (i: number, x: number, y: number, s: number): Bar => {
  const [x0, x1, cy] = LOGO[i]!
  return { x0: x + x0 * s, x1: x + x1 * s, cy: y + cy * s, h: BAR_H * s }
}
const type = (c: C, size: number) => {
  c.font = `800 ${size}px ${FACE}, sans-serif`
}
const box = (c: C, x: number, y: number, w: number, h: number, r: number, colour: string) => {
  if (w < 1 || h < 1) return
  c.fillStyle = colour
  c.beginPath()
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
  c.fill()
}
const bar = (c: C, b: Bar) => box(c, b.x0, b.cy - b.h / 2, b.x1 - b.x0, b.h, b.h / 2, INK)
/** The eyes sit where the logo has them, measured from the bar's right end. */
const eyes = (c: C, b: Bar, colour: string, o: { size?: number; lid?: number; dx?: number }) => {
  const s = b.h / BAR_H
  const r = 12.63 * s * (o.size ?? 1)
  c.fillStyle = colour
  for (const d of [82.1, 35.8]) {
    c.beginPath()
    c.ellipse(b.x1 + ((o.dx ?? 0) - d) * s, b.cy, r, Math.max(0.6, r * (o.lid ?? 1)), 0, 0, 7)
    c.fill()
  }
}

/* ---- the tile: five bars shove a post off the screen, then stack into the logo ---- */
const POST = ['I sent it', 'to mom', 'and my', 'boss and', 'to Greg']
/** Room beside the square scene when the tile is wide, so nothing stops short of its edges. */
const SIDE = 100
export const shove: Scene = {
  loop: 6.4,
  still: 4.9,
  w: 420,
  h: 420,
  draw(c, t) {
    c.fillStyle = YELLOW
    c.fillRect(0, 0, 420, 420)
    type(c, 66)
    POST.forEach((words, i) => {
      const home = logoBar(i, 26, 26, 0.92)
      const w = home.x1 - home.x0
      const fromLeft = i % 2 === 0
      const start = 2 + i * 0.16
      const push = leave(seg(t, start, start + 0.42))
      const settle = pop(seg(t, start + 0.5, start + 1.05))
      const exit = leave(seg(t, 5.95, 6.4))
      const [a, b] = fromLeft ? [-w - 10 - SIDE, 430 + SIDE] : [430 + SIDE, -w - 10 - SIDE]
      let x = mix(a, b, push)
      const rise = pop(seg(t, 0.15 + i * 0.24, 0.45 + i * 0.24))
      if (rise > 0 && push < 1) {
        const tx = fromLeft
          ? Math.max(28, x + w + 6)
          : Math.min(28, x - 6 - c.measureText(words).width)
        c.save()
        c.beginPath()
        c.rect(-SIDE, home.cy - 38, 420 + 2 * SIDE, 76)
        c.clip()
        c.fillStyle = INK
        c.fillText(words, tx, home.cy + 23 + (1 - rise) * 70)
        c.restore()
      }
      if (push === 0) return
      if (push === 1) x = mix(b, home.x0, settle)
      x += wobble(t - i * 0.05, 3.9, 6, 9, 2.4) + exit * (fromLeft ? 460 + SIDE : -460 - SIDE)
      const now = { ...home, x0: x, x1: x + w }
      bar(c, now)
      if (i === 0)
        eyes(c, now, YELLOW, {
          lid: blink(t, 4.5) * blink(t, 4.75),
          dx: -7 * Math.sin(seg(t, 5, 5.7) * Math.PI * 2),
        })
    })
  },
}

/* ---- the banner: the same six posts hide three messages ---- */
const WALL = [
  'You and my ex look happy',
  'my boss can dance so badly',
  'I can take it from here, Greg',
  'my cat did not see it coming',
  'mom wants all pans back today',
  'this is too much cake for now',
].map((s) => s.split(' '))
/** Each message takes one word from every row, read from top to bottom. */
const KEEP = [
  [2, 1, 1, 4, 2, 0], // my boss can see all this
  [1, 4, 1, 0, 0, 2], // and so can my mom too
  [0, 2, 2, 5, 4, 6], // You can take it back now
]
/** When the bars close on the first message, and when they slide on to the next ones. */
const TURN = [1, 4.3, 6.5]
const MARK = 2.5
/** The last message leaves the wall and becomes the closing line. */
const FLY = 8.9
const SIZE = 62
const BIG = 122
type Span = [from: number, to: number]

/** Left and right edge of every word in a row. */
function measure(c: C, words: string[]): Span[] {
  const gap = c.measureText(' ').width
  let x = 48
  return words.map((w) => {
    const from = x
    const to = from + c.measureText(w).width
    x = to + gap
    return [from, to]
  })
}
/** The kept word's marked box in a row. */
const hole = (xs: Span[], key: number): Span => [xs[key]![0] - 10, xs[key]![1] + 10]
/** The bars on both sides of it. A side with no words has no bar. */
const around = (xs: Span[], [a, b]: Span): Span[] =>
  (
    [
      [30, a - 4],
      [b + 4, xs.at(-1)![1] + 18],
    ] as Span[]
  ).filter(([x0, x1]) => x1 - x0 > 24)

function wall(c: C, t: number, H: number) {
  const pitch = (H - 60) / WALL.length
  type(c, SIZE)
  WALL.forEach((words, i) => {
    const y = 30 + pitch * (i + 0.5)
    const xs = measure(c, words)
    const spot = (m: number) => hole(xs, KEEP[m]![i]!)
    const shut = glide(seg(t, TURN[0]! + i * 0.08, TURN[0]! + 0.9 + i * 0.08))
    const write = () => {
      c.fillStyle = INK
      words.forEach((w, j) => c.fillText(w, xs[j]![0], y + 21))
    }
    let gap = spot(0)
    let bars = around(xs, gap)
    if (shut < 1) {
      write()
      if (shut === 0) return
      bars = bars.map(([a, b]) => [a, Math.max(a + 46, mix(a, b, shut))])
    } else {
      // the row stays covered and its opening slides along to the next word
      for (const m of [1, 2]) {
        const k = glide(seg(t, TURN[m]! + i * 0.08, TURN[m]! + 0.7 + i * 0.08))
        const to = spot(m)
        gap = [mix(gap[0], to[0], k), mix(gap[1], to[1], k)]
      }
      bars = around(xs, gap)
      const mark = land(seg(t, MARK + i * 0.05, MARK + 0.35 + i * 0.05))
      box(c, gap[0], y - 38, (gap[1] - gap[0]) * mark, 76, 12, YELLOW)
      c.save()
      c.beginPath()
      c.rect(gap[0], y - 50, gap[1] - gap[0], 100)
      c.clip()
      write()
      c.restore()
    }
    bars.forEach(([x0, x1], j) => {
      const b = { x0, x1, cy: y, h: 76 }
      bar(c, b)
      if (i === 0 && j === bars.length - 1 && x1 - x0 > 150)
        eyes(c, b, PAPER, { lid: blink(t, 3.4) * blink(t, 5.9) })
    })
  })
}

function ending(c: C, t: number, H: number) {
  const pitch = (H - 60) / WALL.length
  const shift = H / 2 - 333
  const u = t - FLY
  c.fillStyle = YELLOW
  const rise = H * glide(seg(u, 0, 1.2))
  c.fillRect(0, H - rise, 1108, rise)
  // where each word of the closing line ends up
  type(c, BIG)
  const gap = c.measureText(' ').width
  const last = [
    ['You', 'can'],
    ['take', 'it'],
    ['back', 'now'],
  ].flatMap((line, r) => {
    let x = 48
    return line.map((w) => {
      const at = [x, 222 + r * 134 + shift] as const
      x += c.measureText(w).width + gap
      return at
    })
  })
  const gone = seg(t, 14.4, 14.8)
  WALL.forEach((words, i) => {
    type(c, SIZE)
    const y = 30 + pitch * (i + 0.5)
    const xs = measure(c, words)
    const key = KEEP[2]![i]!
    const mark = hole(xs, key)
    const bars = around(xs, mark)
    const fly = glide(seg(u, i * 0.07, 1.1 + i * 0.07))
    const pale = 1 - seg(u, -0.1, 0.1)
    if (pale > 0) {
      c.globalAlpha = pale
      box(c, mark[0], y - 38, mark[1] - mark[0], 76, 12, YELLOW)
      c.globalAlpha = 1
    }
    // bars before the word slide off, the one after it becomes a bar of the logo
    bars.forEach(([x0, x1]) => {
      if (x0 < xs[key]![0]) {
        const off = -1300 * leave(seg(u, -0.1, 0.4))
        bar(c, { x0: x0 + off, x1: x1 + off, cy: y, h: 76 })
        return
      }
      const to = logoBar(i, 664, 133 + shift, 1)
      const move = wobble(u - i * 0.12, 1.6, 7, 8, 2) + 700 * leave(gone)
      const b = {
        x0: mix(x0, to.x0, fly) + move,
        x1: mix(x1, to.x1, fly) + move,
        cy: mix(y, to.cy, fly),
        h: mix(76, to.h, fly),
      }
      bar(c, b)
      if (i === 0)
        eyes(c, b, u < 0.6 ? PAPER : YELLOW, {
          lid: blink(u, 2.6) * blink(u, 2.85),
          dx: -8 * seg(u, 3.2, 3.4) * (1 - seg(u, 4.6, 4.8)),
        })
    })
    c.globalAlpha = 1 - gone
    c.fillStyle = INK
    type(c, mix(SIZE, BIG, fly))
    const x = mix(xs[key]![0], last[i]![0], fly)
    const base = mix(y + 21, last[i]![1], fly)
    c.fillText(words[key]!, x, base)
    if (i === 5) {
      c.globalAlpha = seg(u, 1.4, 1.6) * (1 - gone)
      c.fillText('.', x + c.measureText(words[key]!).width, base)
    }
    c.globalAlpha = 1
  })
}

export const confessions: Scene = {
  loop: 15.2,
  still: 12,
  w: 1108,
  h: 666,
  draw(c, t, H) {
    c.fillStyle = PAPER
    c.fillRect(0, 0, 1108, H)
    if (t >= FLY - 0.1 && t < 14.8) return ending(c, t, H)
    wall(c, t < 14.8 ? t : 0, H)
    // the closing yellow clears to show the posts again
    if (t >= 14.8) {
      c.globalAlpha = 1 - seg(t, 14.8, 15.2)
      c.fillStyle = YELLOW
      c.fillRect(0, 0, 1108, H)
      c.globalAlpha = 1
    }
  },
}

/** One clock per scene, so every copy of a tile in the endless mosaic shows the same moment. */
const clocks = new Map<Scene, { t: number; last: number }>()

/**
 * Plays a scene on a canvas while `on` is true and the canvas is on screen, and holds the frame
 * when it stops. Starts on the still frame for people who ask for less motion.
 */
export function useLoop(
  canvas: Readonly<Ref<HTMLCanvasElement | null>>,
  scene: Scene,
  on: () => boolean,
) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const clock = clocks.get(scene) ?? { t: calm ? scene.still : 0, last: 0 }
  clocks.set(scene, clock)
  let raf = 0
  let seen = false
  let ready = false
  function paint() {
    const e = canvas.value
    const c = e?.getContext('2d')
    if (!e || !c || !ready) return
    // the scene fills the width; a taller canvas gives the scene more height or centres it
    const k = e.width / scene.w
    c.setTransform(k, 0, 0, k, 0, 0)
    c.textBaseline = 'alphabetic'
    const h = e.height / k
    if (scene.w === scene.h) {
      const s = Math.min(1, h / scene.h)
      c.fillStyle = YELLOW
      c.fillRect(0, 0, scene.w, h)
      c.translate((scene.w - scene.w * s) / 2, (h - scene.h * s) / 2)
      c.scale(s, s)
    }
    scene.draw(c, clock.t, h)
  }
  function tick(now: number) {
    // several copies can run in one frame: only the first moves the clock
    if (now > clock.last) {
      if (clock.last) clock.t = (clock.t + Math.min(0.05, (now - clock.last) / 1000)) % scene.loop
      clock.last = now
    }
    paint()
    raf = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(raf)
    if (ready && seen && on()) raf = requestAnimationFrame(tick)
    else paint()
  }
  const size = new ResizeObserver(([entry]) => {
    const e = canvas.value
    if (!e || !entry) return
    // the page is zoomed to fit the window, so the real size on screen is what counts
    const r = e.getBoundingClientRect()
    const k = Math.min(devicePixelRatio || 1, 2)
    e.width = Math.max(1, Math.round(r.width * k))
    e.height = Math.max(1, Math.round(r.height * k))
    paint()
  })
  const sight = new IntersectionObserver((es) => {
    seen = es.at(-1)!.isIntersecting
    sync()
  })
  let alive = true
  onMounted(async () => {
    size.observe(canvas.value!)
    sight.observe(canvas.value!)
    await document.fonts.load(`800 ${SIZE}px ${FACE}`).catch(() => {})
    if (!alive) return
    ready = true
    sync()
  })
  watch(on, sync)
  onBeforeUnmount(() => {
    alive = false
    cancelAnimationFrame(raf)
    size.disconnect()
    sight.disconnect()
  })
}
