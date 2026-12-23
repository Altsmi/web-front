/**
 * Page layouts for desktop (d), tablet (t) and phone (p). Each function places the page's
 * strips on its grid. The project page and the full case read the case file data, so a new
 * case only needs data.
 */
import { site } from '@/data/site'
import * as about from '@/data/about'
import { playing } from './playback'
import type { CaseImage, CaseSection, CaseStudy } from '@/data/caseStudies'
import {
  Page,
  RY,
  SUB,
  fitH,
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

/** Stops or starts the looping videos. */
const playLab = (L: Page, x: number, y: number, what = 'video') =>
  L.lab(`${playing.value ? 'Pause' : 'Play'} ${what}`, x, y, 118, { act: { a: 'play' } })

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
      video: im.video,
    })
  const story = c.story ?? [c.summary]
  const tags = tagsOf(c)
  const nextImg = next.banner ?? next.hero
  const v = c.outcome.value
  const vh = `<div class="disp six ${bigValue(v)}">${md(v)}</div>`
  if (mode === 'd') {
    // the taller video slot pushes everything below it down by two rows
    const dy = clip ? 296 : 0
    L.height = 1800 + dy
    L.lab('← All work', 25, 25, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [1015, 1156, 1297][i]!, 25))
    L.card(titleHTML(c), 24, 74, 259, 74)
      .card(`<p>${md(c.summary)}</p>`, 24, 172, 259, 124)
      .card(metaHTML(c, 56), 24, 321, 259, 124)
      .btn('Read the full case', 24, 468, 259, { a: 'case' })
      .lab(caseLine(c), 24, 567, 259, { cls: 's' })
      .mount(banner.src, 307, 74, 1108, 666, {
        alt: c.liveBanner ?? banner.alt,
        live: liveBanner(c),
      })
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
      .head('Preview', 24, 1060)
    if (clip) {
      playLab(L, 24, 1134.4, c.liveBanner && 'motion')
      img(clip, 307, 1060, 542, 568)
      img(prev[2], 307, 1652, 542, 124)
      img(prev[0], 873, 1060, 542, 420)
      img(prev[1], 873, 1504, 542, 272)
    } else {
      img(prev[0], 307, 1060, 542, 420)
      img(prev[1], 873, 1060, 542, prev[2] ? 272 : 420)
      img(prev[2], 873, 1356, 542, 124)
    }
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
    const dy = clip ? 592 : 0
    L.height = 1504 + dy
    L.lab('← All work', 24, 24, 118, { act: { to: '/' } })
    tags.forEach((t, i) => L.lab(t, [294, 429, 564][i]!, 24, 111))
    L.card(titleHTML(c), 24, 74.4, 246, 74.4)
      .mount(banner.src, 294, 74.4, 516, 369.6, {
        alt: c.liveBanner ?? banner.alt,
        live: liveBanner(c),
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
    L.head('Preview', 24, 764, 246)
    if (clip) {
      playLab(L, 24, 838.4, c.liveBanner && 'motion')
      img(clip, 294, 764, 516, 568)
    }
    img(prev[0], 294, 764 + dy, 516, 420)
    img(prev[1], 24, 912 + dy, 246, 124)
    img(prev[2], 24, 1060 + dy, 246, 124)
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
    let headY = y
    const head = (t: string) => {
      y = step(y)
      if (Math.abs(((y - 24) % 148) - 124) < 0.5) y = step(y)
      headY = y
      L.head(t, 16, y, 171)
      y = step(y, 3)
    }
    head('Overview')
    for (const p of story.slice(0, 3)) {
      L.tx(md(p), 16, y, 358)
      y = step(y, txN(p, 358, P_BODY) + 1)
    }
    head('Preview')
    if (clip) {
      playLab(L, 203, headY, c.liveBanner && 'motion')
      img(clip, 16, y, 358, at(y + 568) - y)
      y = step(at(y + 568))
    }
    img(prev[0], 16, y, 358, 272)
    y = step(at(y + 272))
    img(prev[1], 16, y, 171, 124)
    img(prev[2], 203, y, 171, 124)
    if (prev[1] || prev[2]) y = step(at(y + 124))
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
  /** A looping video of a phone: a tall slot, its name and the pause strip in the free column. */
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
      playLab(L, 203, RY(r))
      r++
    } else {
      const cx = left ? 590 : 24
      const y = RY(r - rowsOf(568))
      L.lab(im.caption ?? '', cx, y, W, { cls: 's' })
      playLab(L, cx, y + 2 * SUB)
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
/** The top of the next row, or y itself when it already is one. */
function rowTop(y: number) {
  const r = (y - 24) / 148
  return Math.abs(r - Math.round(r)) < 0.01 ? y : RY(Math.floor(r) + 1)
}
/** Height of plain text at a width, in whole lines. */
const txN = (t: string, w: number, font?: string) => lines(t.replace(/\*\*/g, ''), w - 2, font)
const P_BODY = '400 16px "Hanken Grotesk"'
const P_CAP = '500 13px "Hanken Grotesk"'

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
    L.lab('← All work', 16, 24, 118, { act: { to: '/' } }).head('About me', 16, 73.6, 171)
    about.labels.forEach((t, i) => L.lab(t, 203, [24, 73.6, 123.2][i]!, 118))
    L.mount(site.photo, 16, 172, 358, 272, { alt: site.name, cover: true })
      .tx(stmt, 16, 468, 358)
      .tx(intro, 16, 616, 358)
    // from here the phone page flows: each section starts on a row, its parts follow tightly,
    // text gets the full width and only small pieces sit side by side
    const W = 358
    const introN = about.aboutIntro.reduce((n, t) => n + txN(t, W, P_BODY) + 1, -1)
    let y = rowTop(step(616, introN + 1))
    const text = (html: string, plain: string, font = P_BODY, w = W, x = 16) => {
      L.tx(html, x, y, w)
      y = step(y, txN(plain, w, font) + 1)
    }
    // sections keep an even two-line gap; a heading never starts in a gutter
    const head = (t: string) => {
      y = step(y)
      if (Math.abs(((y - 24) % 148) - 124) < 0.5) y = step(y)
      L.head(t, 16, y, 171)
      y = step(y, 3)
    }
    L.lab('Now', 16, y, 118, { cls: 's' })
    y = step(y)
    text(md(about.now), about.now)
    L.lab('Open to', 16, y, 118, { cls: 's' })
    y = step(y)
    text(md(about.openTo), about.openTo)
    L.btn('Get in touch', 16, y, 171, { a: 'mail' })
    y = step(y, 3)
    head('Background')
    L.card(bgStack(), 16, y, W, 420)
    y = step(at(y + 420))
    head('Tools')
    about.tools.forEach((t, k) => L.lab(t, 16 + 125 * (k % 3), step(y, 2 * Math.floor(k / 3)), 108))
    y = step(y, 2 * Math.ceil(about.tools.length / 3))
    const notes = about.toolNotes.join(' ')
    text(`<span class="cap">${md(notes)}</span>`, notes, P_CAP)
    head('How I work')
    about.howIWork.forEach((t) => text(md(t), t))
    head('A note to you')
    about.note.forEach((t) => text(nl(t), t))
    head('Off the clock')
    text(`<span class="cap">${md(about.offClock.text)}</span>`, about.offClock.text, P_CAP)
    // photos in pairs, each with its label underneath
    for (let i = 0; i < ph.length; i += 2) {
      const ly = at(y + 272)
      for (const j of [i, i + 1]) {
        if (!ph[j]) continue
        const x = j === i ? 16 : 203
        photo(j, x, y, 171, 272)
        L.lab(ph[j]!.short, x, ly, 171, { cls: 's' })
      }
      y = step(ly, 2)
    }
    head('Let’s talk')
    text(
      `Email me. It’s the fastest way to reach me: ${md(site.email)}`,
      `Email me. It’s the fastest way to reach me: ${site.email}`,
    )
    L.links(281, [y, step(y, 2), step(y, 4)], site)
    y = step(y, 4)
    L.height = Math.ceil(y + 49.6 + 48)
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
