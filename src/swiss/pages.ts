/**
 * Page layouts for desktop (d), tablet (t) and phone (p). Each function places the page's
 * strips on its grid. The project page and the full case read the case file data, so a new
 * case only needs data.
 */
import { site } from '@/data/site'
import * as about from '@/data/about'
import type { CaseImage, CaseSection, CaseStudy } from '@/data/caseStudies'
import {
  Page,
  RY,
  SUB,
  edgeOf,
  fitH,
  lines,
  md,
  ratio,
  rowsFor,
  rowsOf,
  type Item,
  type Mode,
} from './layout'

const nameHTML = `<div class="disp name">Illya<br>Shpylka</div>`
const introHTML = `<p class="lb strong">${md(site.role.replace('UX/UI designer', 'UX/UI designer'))}</p><p class="intro">Brand designer moving into product. I make the logo, then the app it lives&nbsp;in.</p>`

export const MOS = {
  d: { x: 307, y: 172, w: 826, h: 568, cols: [0, 283, 566], tw: 259 },
  t: { x: 294, y: 246.4, w: 516, h: 641.6, cols: [0, 270], tw: 246 },
  p: { x: 16, y: 468, w: 358, h: 568, cols: [0, 187], tw: 171 },
}

/* ---------- HOME ---------- */
export function homePage(mode: Mode, filter: string) {
  const L = new Page(mode)
  const f = (t: string, k: string, x: number, y: number) =>
    L.lab(t, x, y, 118, { act: { a: 'filter', f: k }, pressed: filter === k, cls: 'flt' })
  const m = MOS[mode]
  if (mode === 'd') {
    L.height = 912
    L.card(nameHTML, 24, 24, 259, 124)
      .card(introHTML, 24, 172, 259, 124)
      .btn('About me', 24, 321, 259, { to: '/about' })
      .head('Selected works', 874, 98)
    f('All', 'all', 307, 764)
    f('UX/UI', 'ux', 449, 764)
    f('Graphic design', 'graphic', 590, 764)
    L.links(1322, [764, 814, 864], site)
  } else if (mode === 't') {
    L.height = 1112
    L.card(nameHTML, 24, 24, 246, 124)
      .card(introHTML, 294, 24, 516, 124)
      .btn('About me', 24, 172, 246, { to: '/about' })
      .head('Selected works', 294, 172, 246)
    f('All', 'all', 24, 320)
    f('UX/UI', 'ux', 24, 369.6)
    f('Graphic design', 'graphic', 24, 419.2)
    L.links(717, [912, 961.6, 1011.2], site)
  } else {
    L.height = 1208
    L.card(nameHTML, 16, 24, 171, 124)
      .btn('About me', 203, 98.4, 171, { to: '/about' })
      .card(introHTML, 16, 172, 358, 124)
      .add('head', 16, 320, 171, 74.4, { html: 'Selected<br>works', cls: 'two' })
    f('All', 'all', 203, 320)
    f('UX/UI', 'ux', 203, 369.6)
    f('Graphic design', 'graphic', 203, 419.2)
    L.links(281, [1060, 1109.6, 1159.2], site)
  }
  L.items.push({ kind: 'mos', x: m.x, y: m.y, w: m.w, h: m.h })
  return L
}

/* ---------- PROJECT ---------- */
const metaHTML = (c: CaseStudy, k: number) =>
  `<div class="meta" style="grid-template-columns:${k}px 1fr">${[
    ['Role', c.role],
    ['Time', c.timeline],
    ['Tools', c.tools.join(', ')],
    ['Platform', c.platform],
  ]
    .map(([a, b]) => `<span class="soft">${md(a!)}</span><span>${md(b!)}</span>`)
    .join('')}</div>`

/** Labels of the full case, for the line under its button. */
const caseLine = (c: CaseStudy) => {
  const ls = c.sections.slice(1).map((s) => (s.label ?? '').toLowerCase())
  const pick = ['problem', 'research', 'testing'].filter((k) => ls.some((l) => l.includes(k)))
  const words = pick.length >= 2 ? pick : ls.slice(0, 3)
  const t = words.join(', ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Kind of project as tag strips, e.g. Branding / App design / Android. */
const tagsOf = (c: CaseStudy) =>
  [...c.kind.split(/ and |, /), ...c.platform.replace(/ app$/, '').split(/ \+ | and /)]
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .slice(0, 3)

const bigValue = (v: string) => (v.length <= 2 ? 'big' : v.length <= 4 ? 'mid' : 'small')

export function projectPage(
  mode: Mode,
  c: CaseStudy,
  next: CaseStudy,
  previewIdx: (src: string) => number,
) {
  const L = new Page(mode)
  const banner = c.banner ?? c.hero
  const prev = c.sections[0]?.images?.flat() ?? []
  const img = (im: CaseImage | undefined, x: number, y: number, w: number, h: number) =>
    im && L.mount(im.src, x, y, w, h, { alt: im.alt, act: { a: 'img', i: previewIdx(im.src) } })
  const story = c.story ?? [c.summary]
  const tags = tagsOf(c)
  const nextImg = next.banner ?? next.hero
  const v = c.outcome.value
  const vh = `<div class="disp six ${bigValue(v)}">${md(v)}</div>`
  if (mode === 'd') {
    L.height = 1800
    L.lab('← All work', 25, 25, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [1015, 1156, 1297][i]!, 25))
    L.card(`<div class="disp title">${md(c.title)}</div>`, 24, 74, 259, 74)
      .card(`<p>${md(c.summary)}</p>`, 24, 172, 259, 124)
      .card(metaHTML(c, 56), 24, 321, 259, 124)
      .btn('Read the full case', 24, 468, 259, { a: 'case' })
      .lab(caseLine(c), 24, 567, 259, { cls: 's' })
      .mount(banner.src, 307, 74, 1108, 666, {
        alt: banner.alt,
      })
      .head('Overview', 24, 764)
    story.slice(0, 3).forEach((p, i) => L.tx(md(p), [307, 590, 873][i]!, 764, 259))
    L.lab('Impact', 1156, 764, 118, { cls: 's' })
      .add('text', 1156, 789, 259, 99, { html: vh })
      .tx(
        `${md(c.outcome.label)}.${c.outcome.source ? `<br><span class="soft">${md(c.outcome.source)}.</span>` : ''}`,
        1156,
        v.length <= 2 ? 912 : 864,
        259,
      )
      .head('Preview', 24, 1060)
    img(prev[0], 307, 1060, 542, 420)
    img(prev[1], 873, 1060, 542, prev[2] ? 272 : 420)
    img(prev[2], 873, 1356, 542, 124)
    L.head('Next project', 24, 1504)
      .add('text', 307, 1506, 259, undefined, { html: `<div class="disp">${md(next.title)}</div>` })
      .tx(md(next.summary), 307, 1578, 259)
      .btn(`Open ${next.title}`, 307, 1727, 259, { to: `/work/${next.slug}` })
      .mount(nextImg.src, 590, 1504, 542, 272, {
        alt: nextImg.alt,
        act: { to: `/work/${next.slug}` },
      })
      .links(1322, [1652, 1702, 1751], site)
  } else if (mode === 't') {
    L.height = 1504
    L.lab('← All work', 24, 24, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [294, 429, 564][i]!, 24, 111))
    L.card(`<div class="disp title">${md(c.title)}</div>`, 24, 74.4, 246, 74.4)
      .mount(banner.src, 294, 74.4, 516, 369.6, {
        alt: banner.alt,
      })
      .card(`<p>${md(c.summary)}</p>`, 24, 172, 246, 124)
      .card(metaHTML(c, 56), 24, 320, 246, 124)
      .btn('Read the full case', 24, 468, 246, { a: 'case' })
      .lab(caseLine(c), 24, 567.2, 246, { cls: 's' })
      .head('Overview', 294, 468, 246)
    const sp = [
      [564, 468],
      [294, 616],
      [564, 616],
    ]
    story.slice(0, 3).forEach((p, i) => L.tx(md(p), sp[i]![0]!, sp[i]![1]!, 246))
    L.lab('Impact', 24, 616, 118, { cls: 's' })
    if (v.length <= 2)
      L.add('text', 24, 640.8, 90, 99, { html: vh }).tx(
        `<span class="cap ink">${md(c.outcome.label)}</span>`,
        122,
        665.6,
        148,
      )
    else
      L.add('text', 24, 640.8, 246, 49.6, { html: vh }).tx(
        `<span class="cap ink">${md(c.outcome.label)}</span>`,
        24,
        690.4,
        246,
      )
    L.head('Preview', 24, 764, 246)
    img(prev[0], 294, 764, 516, 420)
    img(prev[1], 24, 912, 246, 124)
    img(prev[2], 24, 1060, 246, 124)
    L.head('Next project', 24, 1208, 246)
      .add('text', 294, 1210, 246, undefined, { html: `<div class="disp">${md(next.title)}</div>` })
      .tx(md(next.summary), 294, 1282.4, 246)
      .btn(`Open ${next.title}`, 294, 1356, 246, { to: `/work/${next.slug}` })
      .mount(nextImg.src, 564, 1208, 246, 124, {
        alt: nextImg.alt,
        act: { to: `/work/${next.slug}` },
      })
      .links(717, [1356, 1405.6, 1455.2], site)
  } else {
    L.height = 2392
    L.lab('← All work', 16, 24, 118, { act: { to: '/' } }).card(
      `<div class="disp title">${md(c.title)}</div>`,
      16,
      73.6,
      171,
      74.4,
    )
    tags.forEach((t, i) => L.lab(t, 203, [24, 73.6, 123.2][i]!, 118))
    L.mount(banner.src, 16, 172, 358, 272, {
      alt: banner.alt,
    })
      .card(`<p>${md(c.summary)}</p>`, 16, 468, 358, 124)
      .card(metaHTML(c, 80), 16, 616, 358, 124)
      .btn('Read the full case', 16, 764, 171, { a: 'case' })
      .add('lab', 16, 838.4, 171, 49.6, { html: md(caseLine(c)), cls: 's wrap' })
      .lab('Impact', 203, 764, 118, { cls: 's' })
    if (v.length <= 2)
      L.add('text', 203, 788.8, 64, 99, { html: vh }).tx(
        `<span class="cap ink">${md(c.outcome.label)}</span>`,
        271,
        813.6,
        103,
      )
    else
      L.add('text', 203, 788.8, 171, 49.6, { html: vh }).tx(
        `<span class="cap ink">${md(c.outcome.label)}</span>`,
        203,
        838.4,
        171,
      )
    L.head('Overview', 16, 912, 171)
    story.slice(0, 3).forEach((p, i) => L.tx(md(p), 16, [961.6, 1060, 1208][i]!, 358))
    L.head('Preview', 16, 1356, 171)
    img(prev[0], 16, 1504, 358, 272)
    img(prev[1], 16, 1800, 171, 124)
    img(prev[2], 203, 1800, 171, 124)
    L.head('Next project', 16, 1948, 171)
      .add('text', 203, 1950, 171, undefined, { html: `<div class="disp">${md(next.title)}</div>` })
      .tx(md(next.summary), 16, 2096, 171)
      .btn(`Open ${next.title}`, 16, 2170.4, 171, { to: `/work/${next.slug}` })
      .mount(nextImg.src, 203, 2096, 171, 124, {
        alt: nextImg.alt,
        act: { to: `/work/${next.slug}` },
      })
      .links(281, [2244, 2293.6, 2343.2], site)
  }
  return L
}

/* ---------- FULL CASE (slides in from the right) ---------- */
/**
 * Every section: label strip in the first column, headline beside it, then its parts in order:
 * text, steps, cards, lead-ins, list, quotes, stats and images. Desktop and tablet use 3 columns
 * (the panel covers the right part of the page on desktop), phone uses 2.
 */
export function casePanel(
  mode: Mode,
  c: CaseStudy,
  imgIdx: (src: string) => number,
  next: CaseStudy,
) {
  const two = mode === 'p'
  const L = new Page(
    mode,
    mode === 't'
      ? { x: { 24: 24, 307: 294, 590: 564 }, w: { 259: 246, 542: 516, 825: 786 } }
      : undefined,
  )
  // panel columns
  const X = two ? [16, 203] : [24, 307, 590]
  const W = two ? 171 : 259
  const FULL = two ? 358 : 825
  const TWO = two ? 358 : 542
  const tw = (w: number) =>
    mode === 't' ? (({ 259: 246, 542: 516, 825: 786 } as Record<number, number>)[w] ?? w) : w
  const rowsText = (html: string, w: number) => rowsFor(lines(html, tw(w)))
  let r = 1
  L.lab('Close  ×', two ? 16 : 25, 25, 94, { act: { a: 'close' } })
  for (const s of c.sections.slice(1)) section(s)
  L.btn(`Next project: ${next.title}`, two ? 16 : X[2]!, RY(r), two ? FULL : W, {
    to: `/work/${next.slug}`,
  })
  r += 1
  L.height = RY(r)
  return L

  function section(s: CaseSection) {
    // label strip + headline
    const secFont = `700 ${L.P(35, 30, 26)}px "Hanken Grotesk"`
    const label = s.label ?? ''
    // a label too long for one line gets a strip two lines tall
    const tall = lines(label, tw(W) - 16, secFont) > 1
    const lh = tall ? 74.4 : 50
    const lo = { cls: tall ? 'two' : undefined, html: md(label) }
    if (two) {
      const n = lines(s.title, FULL, secFont)
      L.add('head', 16, RY(r), W, lh, lo).tx(
        `<span class="sec">${md(s.title)}</span>`,
        16,
        RY(r) + lh - 0.4,
        FULL,
      )
      r += Math.ceil((lh + n * 30 + 24) / 148)
    } else {
      const n = lines(s.title, tw(TWO), secFont)
      L.add('head', 24, RY(r), W, lh, lo).tx(
        `<span class="sec">${md(s.title)}</span>`,
        307,
        RY(r),
        TWO,
      )
      r += Math.max(tall ? 1 : 1, Math.ceil((n * L.P(37, 34, 30) + 24) / 148))
    }
    // paragraphs: one column each on desktop, full width on phone
    const text = s.text ?? []
    if (text.length) {
      if (two)
        text.forEach((p) => {
          L.tx(md(p), 16, RY(r), FULL)
          r += rowsText(p, FULL)
        })
      else if (text.length === 1) {
        L.tx(md(text[0]!), 307, RY(r), TWO)
        r += rowsText(text[0]!, TWO)
      } else {
        for (let i = 0; i < text.length; i += 2) {
          const pair = text.slice(i, i + 2)
          pair.forEach((p, k) => L.tx(md(p), X[k + 1]!, RY(r), W))
          r += Math.max(...pair.map((p) => rowsText(p, W)))
        }
      }
    }
    // process steps: small cards in a row
    if (s.steps?.length) cards(s.steps, false)
    if (s.cards?.length) cards(s.cards, true)
    if (s.outro) {
      L.tx(md(s.outro), two ? 16 : 307, RY(r), TWO)
      r += rowsText(s.outro, TWO)
    }
    if (s.lead?.length) {
      const html = s.lead.map((l) => `<p><b>${md(l.title)}:</b> ${md(l.text)}</p>`).join('')
      const n = s.lead.reduce((a, l) => a + lines(`${l.title}: ${l.text}`, tw(TWO)), 0)
      L.tx(html, two ? 16 : 307, RY(r), TWO)
      r += rowsFor(n)
    }
    if (s.list?.length) {
      const per = two ? 1 : 3
      for (let i = 0; i < s.list.length; i += per) {
        const row = s.list.slice(i, i + per)
        let need = 1
        row.forEach((it, k) => {
          const html = `<b>${md(it.title)}</b>${it.text ? `<br>${md(it.text)}` : ''}`
          const w = two ? FULL : W
          L.tx(html, two ? 16 : X[k]!, RY(r), w)
          need = Math.max(need, rowsFor(1 + (it.text ? lines(it.text, tw(w)) : 0)))
        })
        r += need
      }
    }
    if (s.quotes?.length)
      s.quotes.forEach((q) => {
        L.tx(`<span class="ct">“${md(q)}”</span>`, two ? 16 : 307, RY(r), TWO)
        r += rowsFor(Math.ceil(lines(q, tw(TWO), '500 22px "Hanken Grotesk"') * 1.1))
      })
    if (s.stats?.length) {
      s.stats.forEach((st, i) => {
        const k = two ? i % 2 : i % 3
        const big = st.value.length <= 2
        L.card(
          `<div class="disp stat ${big ? 'big' : ''}">${md(st.value)}</div><div class="cap">${md(st.label)}</div>`,
          X[k]!,
          RY(r),
          W,
          124,
        )
        if (k === (two ? 1 : 2) || i === s.stats!.length - 1) r++
      })
    }
    for (const row of s.images ?? []) images(row)
  }

  function cards(list: { label?: string; title: string; text?: string }[], tall: boolean) {
    const per = two ? 2 : 3
    list.forEach((cd, i) => {
      const k = i % per
      const fits =
        24.8 +
          lines(cd.title, tw(W) - 16, '500 22px "Hanken Grotesk"') * 24.8 +
          (cd.text ? lines(cd.text, tw(W) - 16, '500 13px "Hanken Grotesk"') * 24.8 : 0) <=
        124
      const h = tall && !two && !(cd.text && fits) ? 272 : 124
      L.card(
        `<div class="lb soft">${md(cd.label ?? '')}</div><div class="ct${h > 124 ? ' gap' : ''}">${md(cd.title)}</div>${cd.text && !(two && !tall) ? `<div class="cap">${md(cd.text)}</div>` : ''}`,
        X[k]!,
        RY(r),
        W,
        h,
      )
      if (k === per - 1 || i === list.length - 1) r += rowsOf(h)
    })
  }

  /** Image rows. One image: full width. Two or more: staggered, each 2 columns wide, caption beside. */
  /** Caption strip, two lines tall when the words need it. */
  function capt(t: string, x: number, y: number, w: number) {
    if (lines(t, tw(w) - 16, '500 14px "Hanken Grotesk"') > 1)
      L.add('lab', x, y, w, 49.6, { html: md(t), cls: 's wrap' })
    else L.lab(t, x, y, w, { cls: 's' })
  }
  function images(row: CaseImage[]) {
    if (two) {
      row.forEach((im) => {
        const h = fitH(FULL, im.src, 2)
        L.mount(im.src, 16, RY(r), FULL, h, { alt: im.alt, act: { a: 'img', i: imgIdx(im.src) } })
        r += rowsOf(h)
        if (im.caption) capt(im.caption, 16, RY(r) - 24, FULL)
      })
      return
    }
    if (row.length === 1) {
      const im = row[0]!
      // a lone image with a caption sits 2 columns wide, the caption in the free column
      if (im.caption) {
        const left = imgSide++ % 2 === 0
        const h = fitH(tw(TWO), im.src, 3)
        L.mount(im.src, left ? 24 : 307, RY(r), TWO, h, {
          alt: im.alt,
          act: { a: 'img', i: imgIdx(im.src) },
        })
        capt(im.caption, left ? 590 : 24, RY(r), W)
        r += rowsOf(h)
      } else {
        const h = fitH(tw(FULL), im.src, 3)
        L.mount(im.src, 24, RY(r), FULL, h, { alt: im.alt, act: { a: 'img', i: imgIdx(im.src) } })
        r += rowsOf(h)
      }
      return
    }
    // two side by side: big one 2 columns, small one 1 column (its own shape decides the height)
    const [a, b] = row as [CaseImage, CaseImage]
    const ha = fitH(tw(TWO), a.src, 3)
    const hb = Math.min(ha, fitH(tw(W), b.src, 3))
    L.mount(a.src, 24, RY(r), TWO, ha, { alt: a.alt, act: { a: 'img', i: imgIdx(a.src) } })
    L.mount(b.src, 590, RY(r), W, hb, { alt: b.alt, act: { a: 'img', i: imgIdx(b.src) } })
    if (b.caption && hb < ha) capt(b.caption, 590, RY(r) + hb + 24, W)
    r += rowsOf(ha)
    for (const extra of row.slice(2)) images([extra])
  }
}
let imgSide = 0

/* ---------- ABOUT ---------- */
const bgTable = (cols: string) =>
  `<div class="bg" style="grid-template-columns:${cols}">${about.background
    .map(
      (b) =>
        `<span class="soft lb">${md(b.label)}</span><b>${md(b.title)}</b><span>${md(b.meta)}</span>`,
    )
    .join('')}</div>`
const bgStack = () =>
  about.background
    .map(
      (b) =>
        `<div class="bgrow"><div class="cap">${md(b.label)}</div><b>${md(b.title)}</b><div class="small">${md(b.meta)}</div></div>`,
    )
    .join('')
const nl = (s: string) => md(s).replace(/\\n|\n/g, '<br>')

export function aboutPage(mode: Mode) {
  const L = new Page(mode)
  const ph = about.offClock.photos
  const stmt = `<span class="sec">${md(about.aboutStatement)}</span>`
  const intro = about.aboutIntro.map((p, i) => `<p${i ? ' class="gap"' : ''}>${md(p)}</p>`).join('')
  const photo = (i: number, x: number, y: number, w: number, h: number) =>
    L.mount(ph[i]!.src, x, y, w, h, { alt: ph[i]!.alt, cover: true })
  if (mode === 'd') {
    L.height = 1948
    L.lab('← All work', 25, 25, 118, { act: { to: '/' } })
    about.labels.forEach((t, i) => L.lab(t, [1015, 1156, 1297][i]!, 25))
    L.head('About me', 25, 98, 258)
      .mount(site.photo, 24, 172, 542, 421, { alt: site.name, cover: true })
      .tx(stmt, 590, 172, 825)
      .tx(intro, 591, 320, 259)
      .lab('Now', 873, 320, 118, { cls: 's' })
      .tx(md(about.now), 874, 370, 259)
      .lab('Open to', 1156, 320, 118, { cls: 's' })
      .tx(md(about.openTo), 1158, 370, 259)
      .btn('Get in touch', 1156, 543, 259, { a: 'mail' })
      .head('Background', 24, 616)
      .card(bgTable('275px 283px 1fr'), 307, 616, 1109, 247)
      .head('Tools', 24, 912)
    about.tools.forEach((t, i) => L.lab(t, [307, 448, 590, 731, 873, 1014, 1156, 1297][i]!, 912))
    about.toolNotes.forEach((t, i) =>
      L.tx(`<span class="cap">${md(t)}</span>`, [307, 590, 873, 1156][i]!, 966, 259),
    )
    L.head('How I work', 24, 1060)
      .tx(md(about.howIWork[0]!), 307, 1060, 259)
      .tx(md(about.howIWork[1]!), 590, 1060, 259)
      .head('A note to you', 873, 1060)
      .tx(nl(about.note[0]!), 1156, 1060, 259)
      .tx(nl(about.note[1]!), 1156, 1208, 259)
      .head('Off the clock', 24, 1356)
      .tx(`<span class="cap">${md(about.offClock.text)}</span>`, 24, 1431, 259)
    ph.forEach((p, i) => {
      photo(i, [307, 590, 873, 1156][i]!, 1356, 259, 420)
      L.lab(p.caption, [307, 590, 873, 1156][i]!, 1776, 259, { cls: 's' })
    })
    L.head('Let’s talk', 24, 1800)
      .tx(`Email me. It’s the fastest way to reach me: ${md(site.email)}`, 307, 1824, 542)
      .links(1322, [1800, 1849.6, 1899.2], site)
  } else if (mode === 't') {
    L.height = 2984
    L.lab('← All work', 24, 24, 118, { act: { to: '/' } })
    about.labels.forEach((t, i) => L.lab(t, [294, 429, 564][i]!, 24, 111))
    L.head('About me', 24, 73.6, 246)
      .mount(site.photo, 24, 172, 516, 272, { alt: site.name, cover: true })
      .lab('Now', 564, 172, 118, { cls: 's' })
      .tx(md(about.now), 564, 221.6, 246)
      .lab('Open to', 564, 320, 118, { cls: 's' })
      .tx(md(about.openTo), 564, 344.8, 246)
      .btn('Get in touch', 564, 394.4, 246, { a: 'mail' })
      .tx(stmt, 24, 468, 786)
      .tx(intro, 24, 616, 516)
      .head('Background', 24, 912, 246)
      .card(bgTable('76px 206px 1fr'), 294, 912, 516, 272)
      .head('Tools', 24, 1208, 246)
    about.tools.forEach((t, k) => L.lab(t, 294 + 135 * (k % 4), k < 4 ? 1208 : 1257.6, 111))
    const notes = [
      about.toolNotes[0] + ' ' + about.toolNotes[3]!.split('. ')[1],
      about.toolNotes[1]!,
      about.toolNotes[2]!.replace('Vue:', 'Vue and TypeScript:'),
    ]
    notes.forEach((t, i) =>
      L.tx(`<span class="cap">${md(t!)}</span>`, [24, 294, 564][i]!, 1356, 246),
    )
    L.head('How I work', 24, 1504, 246)
      .tx(md(about.howIWork[0]!), 294, 1504, 246)
      .tx(md(about.howIWork[1]!), 564, 1504, 246)
      .head('A note to you', 24, 1652, 246)
      .tx(nl(about.note[0]!), 294, 1652, 516)
      .tx(nl(about.note[1]!), 294, 1800, 516)
      .head('Off the clock', 24, 1948, 246)
      .tx(`<span class="cap">${md(about.offClock.text)}</span>`, 24, 2022.4, 246)
    ;[
      [294, 1948],
      [564, 1948],
      [294, 2392],
      [564, 2392],
    ].forEach(([x, y], i) => {
      photo(i, x!, y!, 246, 420)
      L.lab(ph[i]!.caption, x!, y! + 420, 246, { cls: 's' })
    })
    L.head('Let’s talk', 24, 2836, 246)
      .tx(`Email me. It’s the fastest way to reach me: ${md(site.email)}`, 294, 2836, 516)
      .links(717, [2836, 2885.6, 2935.2], site)
  } else {
    L.height = 4020
    L.lab('← All work', 16, 24, 118, { act: { to: '/' } }).head('About me', 16, 73.6, 171)
    about.labels.forEach((t, i) => L.lab(t, 203, [24, 73.6, 123.2][i]!, 118))
    L.mount(site.photo, 16, 172, 358, 272, { alt: site.name, cover: true })
      .tx(stmt, 16, 468, 358)
      .tx(intro, 16, 616, 358)
      .lab('Now', 16, 912, 118, { cls: 's' })
      .tx(md(about.now), 16, 936.8, 171)
      .lab('Open to', 203, 912, 118, { cls: 's' })
      .tx(md(about.openTo), 203, 936.8, 171)
      .btn('Get in touch', 203, 986.4, 171, { a: 'mail' })
      .head('Background', 16, 1060, 171)
      .card(bgStack(), 16, 1208, 358, 420)
      .head('Tools', 16, 1652, 171)
    about.tools.forEach((t, k) =>
      L.lab(t, 16 + 125 * (k % 3), 1800 + 49.6 * Math.floor(k / 3), 108),
    )
    L.tx(`<span class="cap">${md(about.toolNotes.join(' '))}</span>`, 16, 1948, 358)
      .head('How I work', 16, 2096, 171)
      .tx(md(about.howIWork[0]!), 16, 2145.6, 358)
      .tx(md(about.howIWork[1]!), 16, 2244, 358)
      .head('A note to you', 16, 2392, 171)
      .tx(nl(about.note[0]!), 16, 2540, 358)
      .tx(nl(about.note[1]!), 16, 2688, 358)
      .head('Off the clock', 16, 2836, 171)
    photo(0, 203, 2836, 171, 272)
    L.lab(ph[0]!.short, 203, 3108, 171, { cls: 's' }).tx(
      `<span class="cap">${md(about.offClock.text)}</span>`,
      16,
      2984,
      171,
    )
    photo(1, 16, 3132, 171, 272)
    photo(2, 203, 3132, 171, 272)
    L.lab(ph[1]!.short, 16, 3404, 171, { cls: 's' }).lab(ph[2]!.short, 203, 3404, 171, { cls: 's' })
    photo(3, 16, 3428, 171, 272)
    L.lab(ph[3]!.short, 16, 3700, 171, { cls: 's' })
      .head('Let’s talk', 16, 3724, 171)
      .tx(`Email me. It’s the fastest way to reach me: ${md(site.email)}`, 16, 3773.6, 358)
      .links(281, [3872, 3921.6, 3971.2], site)
  }
  return L
}

/* ---------- IMAGE VIEWER ---------- */
/** Every sub-column line of the grid: each column split into 10. */
const subCols = (L: Page) =>
  L.c.CX.flatMap((c) => [...Array(11)].map((_, i) => c + (L.c.CW * i) / 10))
/** The first sub-column line at or right of x. */
const upX = (L: Page, x: number) => subCols(L).find((v) => v >= x - 0.5) ?? x
/** The first sub-row line at or below y. */
function upY(y: number) {
  const r = Math.max(0, Math.floor((y - 24) / 148))
  const i = Math.ceil((y - RY(r)) / SUB - 0.02)
  return i > 5 ? RY(r + 1) : +(RY(r) + i * SUB).toFixed(1)
}
const rowEnd = (y: number) => RY(Math.floor((y - 24 + 0.5) / 148)) + 124

/**
 * Bento thumbnails: bands that sit on sub-rows, tiles that take whole sub-columns, every picture
 * at its own shape (nothing cropped). Tall bands first; smaller bands when they would not all fit.
 */
function bento(L: Page, thumbs: string[], at: number, x: number, top: number, bottom: number) {
  const u = L.c.CW / 10
  const pack = (hb: number) => {
    const out: Item[] = []
    let y = upY(top)
    let k = 0
    while (k < thumbs.length) {
      let left = Math.min(Math.round((rowEnd(y) - y) / SUB), Math.floor((bottom - y) / SUB + 0.02))
      if (left < Math.min(hb, 2)) {
        y = RY(Math.floor((y - 24) / 148) + 1)
        left = Math.min(5, Math.floor((bottom - y) / SUB + 0.02))
        if (left < Math.min(hb, 2)) return null
      }
      // take pictures until, set side by side across the column, they are no taller than the band
      const band: { k: number; a: number; want: number; n: number }[] = []
      let sumA = 0
      while (k < thumbs.length) {
        const a = ratio(thumbs[k]!)
        band.push({ k, a, want: 0, n: 0 })
        sumA += a
        k++
        if ((10 * u) / sumA <= hb * SUB) break
      }
      const subs = Math.max(1, Math.min(left, hb, Math.round((10 * u) / sumA / SUB)))
      const bh = subs * SUB
      let used = 0
      for (const t of band) {
        t.want = (t.a * (bh - 6) + 6) / u
        t.n = Math.max(1, Math.round(t.want))
        used += t.n
      }
      while (used > 10) {
        const t = band
          .filter((b) => b.n > 1)
          .reduce((m, b) => (b.want / b.n < m.want / m.n ? b : m))
        t.n--
        used--
      }
      // spare columns go to the tiles that want them most, so the band runs edge to edge
      while (used < 10 && (k < thumbs.length || 10 - used <= band.length)) {
        const t = band.reduce((m, b) => (b.want / b.n > m.want / m.n ? b : m))
        t.n++
        used++
      }
      let c = 0
      for (const b of band) {
        const src = thumbs[b.k]!
        out.push({
          kind: 'th',
          x: +(x + c * u + 3).toFixed(1),
          y: +(y + 3).toFixed(1),
          w: +(b.n * u - 6).toFixed(1),
          h: +(bh - 6).toFixed(1),
          src,
          style: edgeOf(src) ? `background:${edgeOf(src)}` : undefined,
          act: { a: 'thumb', i: b.k },
          current: b.k === at,
        })
        c += b.n
      }
      y = +(y + bh).toFixed(1)
    }
    return out
  }
  for (const hb of [5, 4, 3, 2, 1]) {
    const got = pack(hb)
    if (got) return void L.items.push(...got)
  }
}

/** The big picture: as large as its box allows, mounted on a box that ends on grid lines. */
function stage(L: Page, box: number[], src: string | undefined) {
  const [bx, by, bw, bh] = box as [number, number, number, number]
  const a = src ? ratio(src) : 4 / 3
  const iw = Math.min(bw, bh * a)
  const w = Math.min(bw, upX(L, bx + iw) - bx)
  const h = Math.min(bh, upY(by + iw / a) - by)
  L.items.push({ kind: 'lbimg', x: bx, y: by, w, h, edge: src ? edgeOf(src) : undefined })
}

export function lightboxPage(
  mode: Mode,
  title: string,
  desc: string | undefined,
  thumbs: string[],
  at: number,
  cur?: { src: string; alt: string },
) {
  const L = new Page(mode)
  L.height = L.c.SH
  L.lab('Close  ×', L.P(1321, 716, 280), 25, 94, { act: { a: 'close' } })
  const nav = (t: string, x: number, y: number, w: number, a: 'prev' | 'next') =>
    L.add('lab', x, y, w, 49.6, { html: t, act: { a }, cls: 'nav' })
  // a title too long for one line gets a strip two lines tall, and the text under it moves down
  const W = L.P(259, 246, 171)
  const font = `700 ${L.P(32, 30, 26)}px "Hanken Grotesk"`
  const tall = lines(title, W - 16, font) > 1
  const th = tall ? 74.4 : 49.6
  const head = (x: number, y: number) =>
    L.add('head', x, y, W, th, { html: md(title), cls: tall ? 'lt two' : 'lt' })
  const d = tall ? 24.8 : 0
  if (mode === 'd') {
    // wide stage: the picture gets four columns and the full height, the fifth holds the rest
    stage(L, [24, 73.6, 1108, 814.4], cur?.src)
    head(1156, 73.6)
    let y = 73.6 + th + 24.8
    if (desc) {
      L.tx(md(desc), 1156, y, 259)
      y += (lines(desc, 259) + 1) * SUB
    }
    L.add('text', 1156, y, 259, undefined, { cls: 'cap alt' })
    y += (lines(cur?.alt ?? '', 259) + 1) * SUB
    if (thumbs.length > 1) bento(L, thumbs, at, 1156, y, 838.4 - SUB)
    nav('← Prev', 1156, 838.4, 118, 'prev')
    nav('Next →', 1297, 838.4, 118, 'next')
  } else if (mode === 't') {
    stage(L, [24, 73.6, 786, 814.4], cur?.src)
    head(24, 912)
    L.add('text', 24, 961.6 + d, 246, undefined, {
      cls: 'cap alt',
      html: desc ? md(desc) + ' ' : '',
    })
    if (thumbs.length > 1) bento(L, thumbs, at, 564, 912, L.c.SH - 24)
    nav('← Prev', 294, 912, 111, 'prev')
    nav('Next →', 429, 912, 111, 'next')
  } else {
    stage(L, [16, 73.6, 358, 518.4], cur?.src)
    head(16, 616)
    L.add('text', 16, 665.6 + d, 358, undefined, {
      cls: 'cap alt',
      html: desc ? md(desc) + ' ' : '',
    })
    nav('← Prev', 16, 764, 171, 'prev')
    nav('Next →', 203, 764, 171, 'next')
  }
  return L
}
