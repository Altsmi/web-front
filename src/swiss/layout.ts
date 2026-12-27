/**
 * The paste-up grid. Every page is a list of strips, text blocks and image mounts placed on a
 * printed drafting grid: 5 columns on desktop, 3 on tablet, 2 on phone. Rows are 124px with a
 * 24px gutter, split into 5 sub-rows of 24.8px. Text and strips always start on a sub-row line.
 */
import { imageMeta } from '@/data/imageMeta'

export type Mode = 'd' | 't' | 'p'
export interface Cfg {
  /** Stage width. */
  SW: number
  /** Side margin. */
  MG: number
  /** Column width. */
  CW: number
  /** Column left edges. */
  CX: number[]
  /** Height of one screen, for the image viewer. */
  SH: number
}
export const CFG: Record<Mode, Cfg> = {
  d: { SW: 1440, MG: 24, CW: 259, CX: [24, 307, 590, 873, 1156], SH: 912 },
  t: { SW: 834, MG: 24, CW: 246, CX: [24, 294, 564], SH: 1108.8 },
  p: { SW: 390, MG: 16, CW: 171, CX: [16, 203], SH: 837.6 },
}
export const modeFor = (w: number): Mode => (w < 600 ? 'p' : w < 1100 ? 't' : 'd')

export const SUB = 24.8
/** Top of row r. */
export const RY = (r: number) => 24 + 148 * r

export type Act =
  | { to: string }
  | { href: string; ext?: boolean }
  | { a: 'case' | 'close' | 'prev' | 'next' | 'mail' | 'play' }
  | { a: 'img' | 'thumb'; i: number }
  | { a: 'filter'; f: string }

export type Kind =
  | 'head'
  | 'lab'
  | 'card'
  | 'text'
  | 'btn'
  | 'mount'
  | 'link'
  | 'th'
  | 'mos'
  | 'lbimg'

/** Projects whose banner is drawn live (see BANNERS in SwissItem.vue). */
export type LiveBanner = 'brew' | 'ninox' | 'not-telling' | 'webbie' | 'webbie-flows'

export interface Item {
  kind: Kind
  x: number
  y: number
  w: number
  h?: number
  /** Trusted markup built from the site's own data (see md). */
  html?: string
  cls?: string
  style?: string
  src?: string
  /** Looping video shown in place of `src`, which becomes its poster. */
  video?: string
  /** Draws this project's live banner in place of the picture. */
  live?: LiveBanner
  /** Which flow a clickable demo shows. */
  demo?: string
  alt?: string
  cover?: boolean
  edge?: string
  act?: Act
  icon?: 'mail' | 'ext'
  /** Marks a strip as a real heading, for screen readers. */
  level?: 2 | 3
  pressed?: boolean
  current?: boolean
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

/** Site text to markup: **bold**, and "[placeholder]" in the accent colour. */
export const md = (s: string) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>')

/** Width / height of an image, from the generated image list. */
export const ratio = (src: string) => {
  const m = imageMeta[src]
  return m ? m[0] / m[1] : 4 / 3
}
export const edgeOf = (src: string) => imageMeta[src]?.[2]

/**
 * Pictures extended to a slot's shape live next to the original as name@1.29.webp (the ratio).
 * A mount uses the one within 1.5% of its own shape, so the picture fills the slot edge to edge.
 */
const fitted = new Map<string, [string, number][]>()
for (const [k, [w, h]] of Object.entries(imageMeta)) {
  const m = k.match(/^(.*)@\d+\.\d+\.webp$/)
  if (!m) continue
  const base = `${m[1]}.webp`
  fitted.set(base, [...(fitted.get(base) ?? []), [k, w / h]])
}
export const fitTo = (src: string, w: number, h: number) => {
  const r = w / h
  const own = imageMeta[src]
  if (own && Math.abs(own[0] / own[1] / r - 1) < 0.015) return src
  const v = fitted.get(src)?.find(([, vr]) => Math.abs(vr / r - 1) < 0.015)
  return v ? v[0] : src
}

/** Mount heights that sit on the grid: 1 row, 2 rows, 3 rows... */
export const fitH = (w: number, src: string, max = 4) => {
  const want = w / ratio(src)
  let best = 124
  for (let n = 1; n <= max; n++) {
    const h = 124 * n + 24 * (n - 1)
    if (Math.abs(h - want) < Math.abs(best - want)) best = h
  }
  return best
}
export const rowsOf = (h: number) => Math.round((h + 24) / 148)

let ctx: CanvasRenderingContext2D | null = null
/** How many lines a paragraph takes at a width (16px body text unless told otherwise). */
export function lines(text: string, width: number, font = '400 16px "Hanken Grotesk"') {
  if (typeof document === 'undefined') return Math.ceil(text.length / (width / 8))
  ctx ??= document.createElement('canvas').getContext('2d')
  const c = ctx!
  let n = 0
  for (const para of text.replace(/\*\*/g, '').split('\n')) {
    n++
    let line = ''
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word
      c.font = font
      // bold runs are a little wider, so leave some room
      if (c.measureText(t).width * 1.04 > width && line) {
        n++
        line = word
      } else line = t
    }
  }
  return n
}
/** How far to shift a line so its first letter's ink, not its side bearing, starts on the column. */
export function inkLeft(text: string, font: string) {
  if (typeof document === 'undefined') return 0
  ctx ??= document.createElement('canvas').getContext('2d')
  ctx!.font = font
  return ctx!.measureText(text.charAt(0)).actualBoundingBoxLeft
}
/** Rows needed for a block of n lines of 24.8px text. */
export const rowsFor = (n: number) => Math.max(1, Math.ceil((n * SUB - 124) / 148) + 1)

/** One page: places items on the grid of its mode. */
export class Page {
  items: Item[] = []
  height = 912
  constructor(
    public mode: Mode,
    /** Optional column map, used to lay a desktop panel on the tablet grid. */
    public map?: { x: Record<number, number>; w: Record<number, number> },
  ) {}
  get c() {
    return CFG[this.mode]
  }
  /** Snap x to a column edge and y to a sub-row. Short heights snap to sub-rows too. */
  pos(x: number, y: number, w: number, h?: number) {
    if (this.map) {
      x = this.map.x[x] ?? x
      w = this.map.w[w] ?? w
    }
    const cx = this.c.CX.find((c) => Math.abs(c - x) <= 3)
    if (cx != null) x = cx
    const r = Math.floor((y - 24) / 148)
    const b = 24 + 148 * r
    const i = y - b
    let gut = false
    if (i > 136) y = b + 148
    else if (i >= 122) {
      y = b + 124
      gut = true
    } else y = b + Math.round(i / SUB) * SUB
    if (h != null && h < 124) h = gut && h <= 26 ? 24 : Math.max(1, Math.round(h / SUB)) * SUB
    return { x, y: +y.toFixed(1), w, h: h == null ? h : +h.toFixed(1) }
  }
  add(kind: Kind, x: number, y: number, w: number, h: number | undefined, o: Partial<Item> = {}) {
    this.items.push({ kind, ...this.pos(x, y, w, h), ...o })
    return this
  }
  /** Section strip with a heading. */
  head(t: string, x: number, y: number, w = this.c.CW, o: Partial<Item> = {}) {
    return this.add('head', x, y, w, 50, { html: md(t), ...o })
  }
  /** Small label strip. */
  lab(t: string, x: number, y: number, w = 118, o: Partial<Item> = {}) {
    return this.add('lab', x, y, w, 24, { html: md(t), ...o })
  }
  /** Glass strip holding text. */
  card(html: string, x: number, y: number, w: number, h: number, o: Partial<Item> = {}) {
    return this.add('card', x, y, w, h, { html, ...o })
  }
  /** Text printed straight on the paper. */
  tx(html: string, x: number, y: number, w: number, o: Partial<Item> = {}) {
    return this.add('text', x, y, w, undefined, { html, ...o })
  }
  btn(t: string, x: number, y: number, w: number, act: Act) {
    return this.add('btn', x, y, w, 49, { html: md(t), act })
  }
  mount(src: string, x: number, y: number, w: number, h: number, o: Partial<Item> = {}) {
    const f = src ? fitTo(src, w, h) : src
    return this.add('mount', x, y, w, h, { src: f, edge: f ? edgeOf(f) : undefined, ...o })
  }
  /** Email / Resume / LinkedIn strips. */
  links(x: number, ys: number[], site: { email: string; resume: string; linkedin: string }) {
    this.add('link', x, ys[0]!, 93, 23, {
      html: 'Email',
      icon: 'mail',
      act: { href: `mailto:${site.email}` },
    })
    this.add('link', x, ys[1]!, 93, 23, {
      html: 'Resume',
      icon: 'ext',
      act: { href: site.resume, ext: true },
    })
    this.add('link', x, ys[2]!, 93, 23, {
      html: 'LinkedIn',
      icon: 'ext',
      act: { href: site.linkedin, ext: true },
    })
    return this
  }
  /** Pick a value by mode. */
  P<T>(d: T, t: T, p: T): T {
    return this.mode === 'd' ? d : this.mode === 't' ? t : p
  }
}
