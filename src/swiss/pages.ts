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
  fitH,
  inkLeft,
  lines,
  md,
  ratio,
  rowsFor,
  rowsOf,
  type Item,
  type LiveBanner,
  type Mode,
} from './layout'

/** Which live banner a case has, if any. */
const liveBanner = (c: CaseStudy) => (c.liveBanner ? (c.slug as LiveBanner) : undefined)

/** The cut of a video that has the shape of this screen's slot. */
export const clipFor = (mode: Mode, im: CaseImage) =>
  (mode === 'p' && im.videoPhone) || (mode === 't' && im.videoTablet) || im.video

const nameHTML = `<div class="disp name">Illya<br>Shpylka</div>`
const introHTML = `<p class="lb strong">${md(site.role)}</p><p class="intro">I create brands and marketing materials for small companies, then an app or website to reach even more&nbsp;people.</p>`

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
    f('Branding & UX', 'case', 449, 764)
    f('Graphic design', 'graphic', 590, 764)
    L.links(1322, [764, 814, 864], site)
  } else if (mode === 't') {
    L.height = 1112
    L.card(nameHTML, 24, 24, 246, 124)
      .card(introHTML, 294, 24, 516, 124)
      .btn('About me', 24, 172, 246, { to: '/about' })
      .head('Selected works', 294, 172, 246)
    f('All', 'all', 24, 320)
    f('Branding & UX', 'case', 24, 369.6)
    f('Graphic design', 'graphic', 24, 419.2)
    L.links(717, [912, 961.6, 1011.2], site)
  } else {
    L.height = 1208
    L.card(nameHTML, 16, 24, 171, 124)
      .btn('About me', 203, 98.4, 171, { to: '/about' })
      .card(introHTML, 16, 172, 358, 124)
      .add('head', 16, 320, 171, 74.4, { html: 'Selected<br>works', cls: 'two' })
    f('All', 'all', 203, 320)
    f('Branding & UX', 'case', 203, 369.6)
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

/** A project name too long for its strip is set smaller, so it stays on one line. */
const nameOf = (c: CaseStudy, cls = '') =>
  `<div class="disp ${cls}${c.title.length > 7 ? ' long' : ''}">${md(c.title)}</div>`
const titleHTML = (c: CaseStudy) => nameOf(c, 'title')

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
    .map((s) => (s.startsWith('iP') ? s : s.charAt(0).toUpperCase() + s.slice(1)))
    .slice(0, 3)

const bigValue = (v: string) => (v.length <= 2 ? 'big' : v.length <= 4 ? 'mid' : 'small')

/** Desktop pairs of an image-first page, three rows tall: a small picture and a wide one, then the other way round. */
const GALLERY: [col: number, span: number][] = [
  [0, 2],
  [2, 3],
  [0, 3],
  [3, 2],
]

export function projectPage(
  mode: Mode,
  c: CaseStudy,
  next: CaseStudy,
  previewIdx: (src: string) => number,
) {
  const L = new Page(mode)
  const banner = c.banner ?? c.hero
  const shots = c.sections[0]?.images?.flat() ?? []
  const prev = shots.filter((s) => !s.video)
  // one looping video can lead the preview, in a tall slot, with the pictures around it
  const clip = shots.find((s) => s.video)
  const img = (im: CaseImage | undefined, x: number, y: number, w: number, h: number) =>
    im &&
    L.mount(im.src, x, y, w, h, {
      alt: im.alt,
      act: { a: 'img', i: previewIdx(im.src) },
      video: clipFor(mode, im),
    })
  const brand = c.brand
  const story = c.story ?? [c.summary]
  const tags = tagsOf(c)
  const nextImg = next.banner ?? next.hero
  const v = c.outcome.value
  const vh = `<div class="disp six ${bigValue(v)}">${md(v)}</div>`
  /** Heading and text of a part; a heading too long for one line gets a two-line strip and the text moves down. */
  const stepText = (title: string, text: string, y: number, w: number) => {
    const two = lines(title, w - 16, `700 ${L.P(32, 30, 26)}px "Hanken Grotesk"`) > 1
    L.head(title, 24, y, w, two ? { h: 74.4, cls: 'two' } : {})
    L.tx(md(text), 24, y + (two ? 98.8 : 74), w)
  }
  if (mode === 'd') {
    // the pictures around the video take seven rows, four more than the plain layout
    let dy = clip ? 592 : 0
    L.lab('← All work', 25, 25, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [1015, 1156, 1297][i]!, 25))
    L.card(titleHTML(c), 24, 74, 259, 74)
      .card(`<p>${md(c.summary)}</p>`, 24, 172, 259, 124)
      .card(metaHTML(c, 56), 24, 321, 259, 124)
      .mount(banner.src, 307, 74, 1108, 666, {
        alt: c.liveBanner ?? banner.alt,
        live: liveBanner(c),
      })
    if (brand) {
      L.head('Story', 24, 468).tx(md(brand.story).replace('\n', '<br>'), 24, 542, 259)
      let r = 5
      brand.steps?.forEach((s) => {
        // a free row before each part groups its pictures
        if (s.title) r++
        if (s.title && !s.text) {
          // a title on its own sits right above its pictures
          L.head(s.title, 24, RY(r) + 74)
          r++
        } else if (s.title) stepText(s.title, s.text!, RY(r), 259)
        if (s.text2) L.tx(md(s.text2), 24, RY(r + 2), 259)
        // the side picture fills the first column under the four-line text, down to the end of the row
        const top = 148 + 2 * SUB
        img(s.side, 24, RY(r) + top, 259, (s.rows[0]?.[0]?.tall ?? 3) * 148 - 24 - top)
        for (const row of s.rows) {
          for (const { im, col, span = 1, tall = 3, drop = 0 } of row) {
            img(im, 24 + col * 283, RY(r + drop), span * 283 - 24, tall * 148 - 24)
          }
          r += Math.max(...row.map((x) => (x.tall ?? 3) + (x.drop ?? 0)))
        }
      })
      if (!brand.steps)
        brand.gallery.forEach((im, k) => {
          const [col, span] = GALLERY[k % GALLERY.length]!
          img(im, 24 + col * 283, RY(r), span * 283 - 24, 420)
          if (col + span === 5) r += 3
        })
      if (brand.steps) r++
      dy = RY(r) - 1504
    } else {
      L.btn('Read the full case', 24, 468, 259, { a: 'case' })
        .lab(caseLine(c), 24, 567, 259, { cls: 's' })
        .head('Overview', 24, 764)
      story.slice(0, 3).forEach((p, i) => L.tx(md(p), [307, 590, 873][i]!, 764, 259))
      L.lab(c.outcome.heading ?? 'Impact', 1156, 764, 118, { cls: 's' })
        .add('text', 1156, 789, 259, 99, { html: vh })
        .tx(
          `${md(c.outcome.label)}.${c.outcome.source ? `<br><span class="soft">${md(c.outcome.source)}.</span>` : ''}`,
          1156,
          v.length <= 2 ? 912 : v.length <= 4 ? 888.8 : 864,
          259,
        )
      if (clip) {
        // the flow first: the moving phone, its map and a strip, then a wide picture and a smaller one
        img(clip, 24, 1060, 542, 568)
        img(prev[0], 590, 1060, 825, 420)
        img(prev[1], 590, 1504, 825, 124)
        img(prev[2], 24, 1652, 825, 420)
        img(prev[3], 873, 1652, 542, 420)
      } else {
        L.head('Preview', 24, 1060)
        img(prev[0], 307, 1060, 542, 420)
        img(prev[1], 873, 1060, 542, prev[2] ? 272 : 420)
        img(prev[2], 873, 1356, 542, 124)
      }
    }
    L.height = 1800 + dy
    if (brand?.note) L.tx(`<span class="cap">${md(brand.note)}</span>`, 24, 1578 + dy, 259)
    L.head('Next project', 24, 1504 + dy)
      .add('text', 307, 1506 + dy, 259, undefined, {
        html: nameOf(next),
      })
      .tx(md(next.summary), 307, 1578 + dy, 259)
      .btn(`Open ${next.title}`, 307, 1727 + dy, 259, { to: `/work/${next.slug}` })
      .mount(nextImg.src, 590, 1504 + dy, 542, 272, {
        alt: nextImg.alt,
        act: { to: `/work/${next.slug}` },
      })
      .links(1322, [1652 + dy, 1702 + dy, 1751 + dy], site)
  } else if (mode === 't') {
    let dy = clip ? 1776 : 0
    L.lab('← All work', 24, 24, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [294, 429, 564][i]!, 24, 111))
    L.card(titleHTML(c), 24, 74.4, 246, 74.4)
      .mount(banner.src, 294, 74.4, 516, 369.6, {
        alt: c.liveBanner ?? banner.alt,
        live: liveBanner(c),
      })
      .card(`<p>${md(c.summary)}</p>`, 24, 172, 246, 124)
      .card(metaHTML(c, 56), 24, 320, 246, 124)
    if (brand) {
      L.head('Story', 24, 468, 246).tx(md(brand.story).replace('\n', '<br>'), 294, 468, 516)
      let r = 4
      const pic = (im: CaseImage) => {
        // closer to square: four rows instead of three
        const rows = !im.video && ratio(im.src) < 1.5 ? 4 : 3
        img(im, 24, RY(r), 786, rows * 148 - 24)
        r += rows
      }
      if (!brand.steps) brand.gallery.forEach(pic)
      brand.steps?.forEach((s) => {
        const [first, ...others] = s.rows.flat()
        const lead = first?.im
        if (s.title && !s.text) {
          r++
          L.head(s.title, 24, RY(r) + 74, 246)
          r++
          if (lead) pic(lead)
        } else if (s.title) {
          r++
          // text and the side picture share the first column, the lead picture takes the other two
          stepText(s.title, s.text!, RY(r), 246)
          if (s.text2) L.tx(md(s.text2), 24, RY(r + 1) + 3 * SUB, 246)
          img(s.side, 24, RY(r + 1) + 2 * SUB, 246, 272 - 2 * SUB)
          img(lead, 294, RY(r), 516, 420)
          r += 3
        } else if (lead) pic(lead)
        // halves and stacked pictures stay side by side, two rows tall; strips keep the full width
        let left = true
        others.forEach((x) => {
          if (x.span === 2.5 || x.drop !== undefined) {
            img(x.im, left ? 24 : 429, RY(r), 381, 272)
            if (!left) r += 2
            left = !left
          } else if (x.tall === 2) {
            img(x.im, 24, RY(r), 786, 272)
            r += 2
          } else pic(x.im)
        })
      })
      if (brand.steps) r++
      dy = RY(r) - 1208
    } else {
      L.btn('Read the full case', 24, 468, 246, { a: 'case' })
        .lab(caseLine(c), 24, 567.2, 246, { cls: 's' })
        .head('Overview', 294, 468, 246)
      const sp = [
        [564, 468],
        [294, 616],
        [564, 616],
      ]
      story.slice(0, 3).forEach((p, i) => L.tx(md(p), sp[i]![0]!, sp[i]![1]!, 246))
      L.lab(c.outcome.heading ?? 'Impact', 24, 616, 118, { cls: 's' })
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
      if (clip) {
        img(clip, 24, 764, 786, 568)
        img(prev[0], 24, 1356, 786, 420)
        img(prev[1], 24, 1800, 786, 124)
        img(prev[2], 24, 1948, 786, 420)
        img(prev[3], 24, 2392, 786, 568)
      } else {
        L.head('Preview', 24, 764, 246)
        img(prev[0], 294, 764, 516, 420)
        img(prev[1], 24, 912, 246, 124)
        img(prev[2], 24, 1060, 246, 124)
      }
    }
    L.height = 1504 + dy
    if (brand?.note) L.tx(`<span class="cap">${md(brand.note)}</span>`, 24, 1282.4 + dy, 246)
    L.head('Next project', 24, 1208 + dy, 246)
      .add('text', 294, 1210 + dy, 246, undefined, {
        html: nameOf(next),
      })
      .tx(md(next.summary), 294, 1282.4 + dy, 246)
      .btn(`Open ${next.title}`, 294, 1380.8 + dy, 246, { to: `/work/${next.slug}` })
      .mount(nextImg.src, 564, 1208 + dy, 246, 124, {
        alt: nextImg.alt,
        act: { to: `/work/${next.slug}` },
      })
      .links(717, [1356 + dy, 1405.6 + dy, 1455.2 + dy], site)
  } else {
    L.lab('← All work', 16, 24, 118, { act: { to: '/' } }).card(titleHTML(c), 16, 73.6, 171, 74.4)
    tags.forEach((t, i) => L.lab(t, 203, [24, 73.6, 123.2][i]!, 118))
    L.mount(banner.src, 16, 172, 358, 272, {
      alt: c.liveBanner ?? banner.alt,
      live: liveBanner(c),
    })
    // the rest flows: each part follows the one above with an even gap
    let y = 468
    const sumN = txN(c.summary, 342, P_BODY)
    L.card(`<p>${md(c.summary)}</p>`, 16, y, 358, at(y + sumN * SUB) - y)
    y = step(at(y + sumN * SUB))
    const metaN = [c.role, c.timeline, c.tools.join(', '), c.platform].reduce(
      (n, t) => n + txN(t, 358 - 16 - 80, P_BODY),
      0,
    )
    L.card(metaHTML(c, 80), 16, y, 358, step(y, metaN) - y)
    y = step(y, metaN + 1)
    let headY = y
    const head = (t: string) => {
      y = step(y)
      if (Math.abs(((y - 24) % 148) - 124) < 0.5) y = step(y)
      headY = y
      // a title too long for the first column takes the full width
      const long = lines(t, 155, '700 26px "Hanken Grotesk"') > 1
      L.head(t, 16, y, long ? 358 : 171, long ? { cls: 'lt' } : {})
      y = step(y, 3)
    }
    if (brand) {
      head('Story')
      L.tx(md(brand.story).replace('\n', '<br>'), 16, y, 358)
      y = step(y, txN(brand.story, 358, P_BODY) + 1)
      const pic = (im: CaseImage) => {
        img(im, 16, y, 358, 272)
        y = step(at(y + 272))
      }
      if (!brand.steps) brand.gallery.forEach(pic)
      brand.steps?.forEach((s) => {
        if (s.title) head(s.title)
        for (const t of [s.text, s.text2]) {
          if (!t) continue
          L.tx(md(t), 16, y, 358)
          y = step(y, txN(t, 358, P_BODY) + 1)
        }
        s.rows.flat().forEach((x) => pic(x.im))
      })
    } else {
      L.btn('Read the full case', 16, y, 171, { a: 'case' })
        .add('lab', 16, step(y, 3), 171, 49.6, { html: md(caseLine(c)), cls: 's wrap' })
        .lab(c.outcome.heading ?? 'Impact', 203, y, 118, { cls: 's' })
      if (v.length <= 2)
        L.add('text', 203, step(y), 64, 99, { html: vh }).tx(
          `<span class="cap ink">${md(c.outcome.label)}</span>`,
          271,
          step(y, 2),
          103,
        )
      else
        L.add('text', 203, step(y), 171, 49.6, { html: vh }).tx(
          `<span class="cap ink">${md(c.outcome.label)}</span>`,
          203,
          step(y, 3),
          171,
        )
      y = step(y, 6)
      head('Overview')
      for (const p of story.slice(0, 3)) {
        L.tx(md(p), 16, y, 358)
        y = step(y, txN(p, 358, P_BODY) + 1)
      }
      if (clip) {
        img(clip, 16, y, 358, at(y + 568) - y)
        y = step(at(y + 568))
        for (const im of [prev[0], prev[2]]) {
          img(im, 16, y, 358, 272)
          y = step(at(y + 272))
        }
      } else {
        head('Preview')
        img(prev[0], 16, y, 358, 272)
        y = step(at(y + 272))
      }
      const [a, b] = clip ? [prev[3], prev[1]] : [prev[1], prev[2]]
      img(a, 16, y, 171, 124)
      img(b, 203, y, 171, 124)
      if (a || b) y = step(at(y + 124))
    }
    head('Next project')
    // the next project's name sits beside the heading, its text and picture under both
    L.add('text', 203, headY, 171, undefined, {
      html: nameOf(next),
    })
    y = step(headY, 3)
    L.tx(md(next.summary), 16, y, 171).mount(nextImg.src, 203, y, 171, 124, {
      alt: nextImg.alt,
      act: { to: `/work/${next.slug}` },
    })
    const ns = step(y, txN(next.summary, 171, P_BODY) + 1)
    L.btn(`Open ${next.title}`, 16, ns, 171, { to: `/work/${next.slug}` })
    y = step(Math.max(step(ns, 2), at(y + 124)), 2)
    L.links(281, [y, step(y, 2), step(y, 4)], site)
    if (brand?.note) L.tx(`<span class="cap">${md(brand.note)}</span>`, 16, y, 240)
    L.height = Math.ceil(step(y, 4) + 49.6 + 48)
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
  imgSide = 0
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
  /** A looping video of a phone: a tall slot, its name in the free column. */
  function clip(im: CaseImage) {
    const left = !two && imgSide++ % 2 === 0
    const x = two ? 16 : left ? 24 : 307
    L.mount(im.src, x, RY(r), TWO, 568, {
      video: im.video,
      alt: im.alt,
      act: { a: 'img', i: imgIdx(im.src) },
    })
    r += rowsOf(568)
    if (two) {
      L.lab(im.caption ?? '', 16, RY(r), W, { cls: 's' })
      r++
    } else {
      const cx = left ? 590 : 24
      const y = RY(r - rowsOf(568))
      L.lab(im.caption ?? '', cx, y, W, { cls: 's' })
    }
  }
  function images(row: CaseImage[]) {
    if (row.length === 1 && row[0]!.video) return clip(row[0]!)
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
const nl = (s: string) => md(s).replace(/\\n|\n/g, '<br>')

/* ---------- PHONE FLOW ---------- */
/** The first sub-row line at or below y (a row's bottom edge counts as a line). */
function at(y: number) {
  const r = Math.max(0, Math.floor((y - 24 + 0.01) / 148))
  const k = Math.ceil((y - RY(r)) / SUB - 0.02)
  return k > 5 ? RY(r + 1) : +(RY(r) + k * SUB).toFixed(1)
}
/** n lines down from y: the gutter between rows counts as one line, like a sub-row. */
function step(y: number, n = 1) {
  for (let i = 0; i < n; i++) {
    const r = Math.max(0, Math.floor((y - 24 + 0.01) / 148))
    const k = Math.round((y - RY(r)) / SUB)
    y = k >= 5 ? RY(r + 1) : +(RY(r) + (k + 1) * SUB).toFixed(1)
  }
  return y
}
/** Height of plain text at a width, in whole lines. */
const txN = (t: string, w: number, font?: string) => lines(t.replace(/\*\*/g, ''), w - 2, font)
const P_BODY = '400 16px "Hanken Grotesk"'

/**
 * A magazine page set in the grid boxes: one big line per row, one paragraph per box, and photos
 * that start and end on box edges. Rows are counted from the top of the page.
 */
export function aboutPage(mode: Mode) {
  const L = new Page(mode)
  const { CX, CW } = L.c
  const { bar, desk, blossom, dexter } = about.photos
  const wide = (n: number) => CX[n - 1]! - CX[0]! + CW
  const y = (row: number, sub = 0) => RY(row) + SUB * sub

  /** Big lines, each `pitch` rows apart, with the first letter's ink on the column line. */
  const big = (t: string[], col: number, row: number, size: number, pitch = 1, cls = '') =>
    t.forEach((line, i) => {
      const font = `800 ${size}px "Hanken Grotesk"`
      const html = `<p style="margin-left:${inkLeft(line, font).toFixed(1)}px">${md(line)}</p>`
      const style = `font-size:${size}px;line-height:${pitch === 1 ? 108 : 66}px`
      const at = i * pitch
      const r = row + Math.floor(at)
      L.tx(html, CX[col]!, y(r, at % 1 ? 3 : 0), wide(CX.length - col), {
        cls: `big ${cls}`,
        style,
      })
    })
  const para = (t: string, col: number, n: number, row: number, sub = 0) =>
    L.tx(md(t), CX[col]!, y(row, sub), wide(n), { cls: 'para' })
  const photo = (
    p: typeof bar,
    col: number,
    n: number,
    row: number,
    rows: number,
    focus: string,
    capCol = col,
  ) => {
    const h = 148 * rows - 24
    const style = `--focus:center ${focus}`
    L.mount(p.src, CX[col]!, y(row), wide(n), h, { alt: p.alt, cover: true, style })
    const cap = mode === 'p' ? p.short : p.caption
    L.lab(cap, CX[capCol]!, y(row + rows - 1, 4), CW, { cls: 'cap' })
  }
  const portrait = (col: number, n: number, row: number, rows: number, focus: string) =>
    L.mount(site.photo, CX[col]!, y(row), wide(n), 148 * rows - 24, {
      alt: site.name,
      cover: true,
      style: `--focus:center ${focus}`,
    })
  const fact = (f: about.Fact, col: number, n: number, row: number, sub = 0) =>
    L.tx(`<b>${md(f.title)}</b><br>${nl(f.detail)}`, CX[col]!, y(row, sub), wide(n))
  /** A label, one fact under it, then two facts to a box. */
  const facts = (t: string, list: about.Fact[], col: number, n: number, row: number) => {
    L.lab(t, CX[col]!, y(row), wide(n), { level: 2 })
    list.forEach((f, i) =>
      i ? fact(f, col, n, row + Math.ceil(i / 2), i % 2 ? 0 : 3) : fact(f, col, n, row, 2),
    )
  }
  const file = (t: string, href: string, col: number, row: number) =>
    L.add('link', CX[col]!, y(row, 3), CW, 49, {
      html: t,
      icon: 'ext',
      cls: 'wide',
      act: { href, ext: true },
    })
  const top = () => {
    const last = CX.length - 1
    L.lab('← All work', CX[0]!, y(0), 118, { act: { to: '/' } })
    L.head('About me', CX[0]!, y(0, 3), CW, { level: 2, cls: 'lt' })
    const open = mode === 'p' ? last : last - 1
    L.lab(about.openTo, CX[open]!, y(0, 3), CW, { h: 49.6 })
  }
  /** What I'm looking for with the resume and LinkedIn, then the email after an empty row. */
  const close = (row: number, emailRow: number, size: number) => {
    para(about.team, 0, 2, row)
    file('Resume', site.resume, 0, row)
    file('LinkedIn', site.linkedin, 1, row)
    const font = `800 ${size}px "Hanken Grotesk"`
    const ink = inkLeft(site.email, font).toFixed(1)
    L.tx(
      `<a href="mailto:${site.email}" style="margin-left:${ink}px">${md(site.email)}</a>`,
      CX[0]!,
      y(emailRow),
      wide(CX.length),
      { cls: 'big', style: `font-size:${size}px;line-height:${mode === 'p' ? 49.6 : 98}px` },
    )
  }

  top()
  if (mode === 'd') {
    L.height = RY(17)
    L.btn('Get in touch', CX[4]!, y(0, 3), CW, { a: 'mail' })
    big(about.lead.d, 0, 1, 120)
    portrait(2, 3, 3, 4, '20%')
    about.story.forEach((t, i) => para(t, 0, 2, 4 + i))
    photo(bar, 0, 2, 7, 4, '42%')
    big(about.quote, 2, 7, 120, 1, 'acc')
    para(about.quoteNote, 2, 1, 10)
    para(about.method, 3, 2, 10)
    facts('Background', about.background, 0, 1, 11)
    facts('Tools', about.tools, 1, 1, 11)
    photo(desk, 2, 1, 11, 2, '62%')
    photo(dexter, 2, 1, 13, 2, '85%')
    photo(blossom, 3, 2, 11, 4, '88%', 4)
    close(14, 16, 136)
  } else if (mode === 't') {
    L.height = RY(26)
    L.btn('Get in touch', CX[2]!, y(0, 3), CW, { a: 'mail' })
    big(about.lead.t, 0, 1, 104)
    portrait(0, 3, 5, 4, '30%')
    about.story.forEach((t, i) => para(t, 0, 2, 9 + i))
    photo(bar, 2, 1, 9, 3, '50%')
    big(about.quote, 0, 12, 104, 1, 'acc')
    para(about.quoteNote, 0, 1, 15)
    para(about.method, 1, 2, 15)
    facts('Background', about.background, 0, 1, 16)
    facts('Tools', about.tools, 1, 1, 16)
    photo(desk, 2, 1, 16, 2, '62%')
    photo(dexter, 2, 1, 18, 2, '85%')
    photo(blossom, 0, 3, 20, 4, '94%', 2)
    close(19, 25, 76)
  } else {
    L.height = RY(27) + 98
    // two big lines to a row, so the lead ends halfway down the third
    big(about.lead.p, 0, 1, 58, 0.5)
    L.btn('Get in touch', CX[0]!, y(3, 3), wide(2), { a: 'mail' })
    portrait(0, 2, 4, 2, '50%')
    about.story.forEach((t, i) => para(t, 0, 2, 6 + i))
    photo(bar, 0, 2, 9, 3, '45%')
    big(about.quote, 0, 12, 52, 0.5, 'acc')
    para(about.quoteNote, 0, 2, 13, 3)
    para(about.method, 0, 2, 14)
    facts('Background', about.background, 0, 2, 15)
    const [figma, brand, code, claude] = about.tools as [
      about.Fact,
      about.Fact,
      about.Fact,
      about.Fact,
    ]
    facts('Tools', [figma, brand, code], 0, 2, 18)
    fact(claude, 1, 1, 18, 2)
    photo(desk, 0, 1, 20, 2, '62%')
    photo(dexter, 1, 1, 20, 2, '85%')
    photo(blossom, 0, 2, 22, 3, '90%', 1)
    close(25, 27, 35)
  }
  return L
}

/* ---------- IMAGE VIEWER ---------- */
/** The first sub-row line at or below y. */
function upY(y: number) {
  const r = Math.max(0, Math.floor((y - 24) / 148))
  const i = Math.ceil((y - RY(r)) / SUB - 0.02)
  return i > 5 ? RY(r + 1) : +(RY(r) + i * SUB).toFixed(1)
}

/**
 * Bento thumbnails: justified rows, every picture at its own shape (nothing cropped), rows run
 * edge to edge across the column. The first row starts on a grid line. Rows get shorter until
 * every picture fits above the bottom.
 */
function bento(
  L: Page,
  thumbs: string[],
  at: number,
  x: number,
  top: number,
  bottom: number,
  W = L.c.CW,
  /** Sit on the bottom edge instead of the top one. */
  toEnd = false,
) {
  const g = 8
  const y0 = upY(top)
  const pack = (h0: number) => {
    const out: Item[] = []
    let y = y0
    let row: number[] = []
    const flush = (last: boolean) => {
      const sum = row.reduce((s, k) => s + ratio(thumbs[k]!), 0)
      let rh = (W - g * (row.length - 1)) / sum
      if (last && rh > h0) rh = h0
      let cx = x
      for (const k of row) {
        const tw = ratio(thumbs[k]!) * rh
        out.push({
          kind: 'th',
          x: +cx.toFixed(1),
          y: +y.toFixed(1),
          w: +tw.toFixed(1),
          h: +rh.toFixed(1),
          src: thumbs[k]!,
          act: { a: 'thumb', i: k },
          current: k === at,
        })
        cx += tw + g
      }
      y += rh + g
      row = []
    }
    thumbs.forEach((t, k) => {
      row.push(k)
      const sum = row.reduce((s, j) => s + ratio(thumbs[j]!), 0)
      if (sum * h0 + g * (row.length - 1) >= W) flush(false)
    })
    if (row.length) flush(true)
    return { out, end: y - g }
  }
  let h0 = W / 3
  let got = pack(h0)
  while (got.end > bottom && h0 > 16) got = pack((h0 *= 0.9))
  const dy = toEnd ? bottom - got.end : 0
  for (const it of got.out) it.y = +(it.y + dy).toFixed(1)
  L.items.push(...got.out)
  return got.out.length ? Math.min(...got.out.map((i) => i.y)) : bottom
}

/** The big picture fills its box at its own shape. */
function stage(L: Page, box: number[]) {
  const [x, y, w, h] = box as [number, number, number, number]
  L.items.push({ kind: 'lbimg', x, y, w, h })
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
    stage(L, [24, 98.4, 1108, 789.6])
    head(1156, 98.4)
    // the project text sits one block down and never changes, so the thumbnails stay put;
    // each picture's own caption shows on the picture itself
    let y = RY(1)
    if (desc) {
      L.tx(md(desc), 1156, y, 259)
      y += (lines(desc, 259) + 1) * SUB
    }
    if (thumbs.length > 1) bento(L, thumbs, at, 1156, y, 838.4 - SUB)
    nav('← Prev', 1156, 838.4, 118, 'prev')
    nav('Next →', 1297, 838.4, 118, 'next')
  } else if (mode === 't') {
    stage(L, [24, 73.6, 786, 814.4])
    head(24, 912)
    L.add('text', 24, 961.6 + d, 246, undefined, {
      cls: 'cap alt',
      html: desc ? md(desc) + ' ' : '',
    })
    if (thumbs.length > 1) bento(L, thumbs, at, 564, 912, L.c.SH - 24)
    nav('← Prev', 294, 912, 111, 'prev')
    nav('Next →', 429, 912, 111, 'next')
  } else {
    // phone: title up top, arrows at the bottom with the thumbnails sitting on them, and the
    // picture centred in the space between (its caption sits on it). Nothing moves between pictures.
    head(16, 24)
    const tTop =
      thumbs.length > 1 ? bento(L, thumbs, at, 16, 764 - SUB - 223.2, 764 - SUB, 358, true) : 764
    stage(L, [16, 73.6 + d, 358, tTop - SUB - 73.6 - d])
    nav('← Prev', 16, 764, 171, 'prev')
    nav('Next →', 203, 764, 171, 'next')
  }
  return L
}
