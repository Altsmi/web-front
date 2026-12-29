/** Everything on the home page: the projects on one wall, the graphic design prints on the other. */
import { caseStudies } from '@/data/caseStudies'
import { designProjects, thumbOf } from '@/data/designProjects'

/** Cases with their own moving tile. */
const LIVE = ['brew', 'ninox', 'not-telling', 'webbie'] as const

/** 'case' is a full project: branding, UX/UI or both. 'graphic' is a print piece. */
export type Kind = 'case' | 'graphic'

/** Graphic design projects that are a whole identity, not a single print. */
const BRANDS = ['arcane-branding', 'swift_branding']

/**
 * Hidden from the home page for now, with all their files kept. Delete a line to bring one back.
 * The two identities still open from a direct link, /creative/<slug>.
 */
const ARCHIVED = ['arcane-branding', 'arcane-app', 'swift_branding', 'swift-app']

/** What each print is. */
const TYPES: Record<string, string> = {
  'wild-poster': 'Magazine covers',
  heartless: 'Album cover',
  'album-poster': 'Album cover',
  'farm-boy-poster': 'Poster',
  'wrath-poster': 'Poster',
  'edit-poster': 'Exhibition poster',
  sketch: 'Poster and menu',
}

export interface WorkTile {
  slug: string
  title: string
  /** Which wall it is on. */
  kind: Kind
  /** What it is, shown next to the name. */
  type: string
  thumb: string
  /** Drawn live by BrewTile, NinoxTile, NotTellingTile or WebbieTile instead of the still thumb. */
  live?: (typeof LIVE)[number]
  /** Still in progress: drawn by SoonTile, square, and not a link. */
  soon?: 'arcane' | 'swift'
  /** Left out when there is no page to open yet. */
  to?: string
}

const ux: WorkTile[] = caseStudies.map((c) => ({
  slug: c.slug,
  title: c.title,
  kind: 'case',
  type: c.slug === 'ninox' ? 'Invoicing app, UX/UI' : 'Branding and UX/UI',
  thumb: (c.card ?? c.hero).src,
  live: LIVE.find((l) => l === c.slug),
  to: `/work/${c.slug}`,
}))
const soon: WorkTile[] = [
  {
    slug: 'swift-app',
    title: 'Swift Venture',
    kind: 'case',
    type: 'Coming soon',
    thumb: '',
    soon: 'swift',
  },
  {
    slug: 'arcane-app',
    title: 'Arcane Bookstore',
    kind: 'case',
    type: 'Coming soon',
    thumb: '',
    soon: 'arcane',
  },
]
const graphic: WorkTile[] = designProjects.map((p) => ({
  slug: p.slug,
  title: p.label ?? p.title,
  kind: BRANDS.includes(p.slug) ? 'case' : 'graphic',
  type: BRANDS.includes(p.slug) ? 'Branding' : (TYPES[p.slug] ?? 'Poster series'),
  thumb: thumbOf(p.cover ?? p.images[0]?.src ?? ''),
  to: `/creative/${p.slug}`,
}))

/** The order of the projects. Any not named here follow. */
const ORDER = [
  'brew',
  'webbie',
  'not-telling',
  'ninox',
  'arcane-branding',
  'swift_branding',
  'swift-app',
  'arcane-app',
]
const place = (w: WorkTile) => (ORDER.indexOf(w.slug) + ORDER.length + 1) % (ORDER.length + 1)
const shown = (w: WorkTile) => !ARCHIVED.includes(w.slug)
export const cases = [...ux, ...graphic.filter((w) => w.kind === 'case'), ...soon]
  .filter(shown)
  .sort((a, b) => place(a) - place(b))
/** Solaris opens the wall of prints, the rest keep the order of designProjects. */
export const prints = graphic
  .filter((w) => w.kind === 'graphic' && shown(w))
  .sort((a, b) => Number(b.slug === 'solaris-poster') - Number(a.slug === 'solaris-poster'))
