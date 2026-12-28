/** Everything in the home mosaic: the UX cases, the brand identities and the graphic design pieces. */
import { caseStudies } from '@/data/caseStudies'
import { designProjects, thumbOf } from '@/data/designProjects'

/** Cases with their own moving tile. */
const LIVE = ['brew', 'ninox', 'not-telling', 'webbie'] as const

/** What each case is, in the words of its label on the home page. */
const WHAT: Record<string, string> = {
  brew: 'Pour-over app',
  ninox: 'Invoicing app',
  'not-telling': 'Film club',
  webbie: 'Browser add-on',
}

/** 'case' is a full project: branding, UX/UI or both. 'graphic' is a print piece. */
export type Kind = 'case' | 'graphic'

/** Graphic design projects that are a whole identity, not a single print. */
const BRANDS = ['arcane-branding', 'swift_branding']

/**
 * Hidden from the home page for now, with all their files kept. Delete a line to bring one back.
 * The two identities still open from a direct link, /creative/<slug>.
 */
const ARCHIVED = ['arcane-branding', 'arcane-app', 'swift_branding', 'swift-app']

export interface WorkTile {
  slug: string
  title: string
  /** What it is, beside the name under a case's tile. */
  what?: string
  /** The filter it shows under. */
  kind: Kind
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
  what: WHAT[c.slug],
  kind: 'case',
  thumb: (c.card ?? c.hero).src,
  live: LIVE.find((l) => l === c.slug),
  to: `/work/${c.slug}`,
}))
const soon: WorkTile[] = [
  { slug: 'swift-app', title: 'Swift Venture', kind: 'case', thumb: '', soon: 'swift' },
  { slug: 'arcane-app', title: 'Arcane Bookstore', kind: 'case', thumb: '', soon: 'arcane' },
]
const graphic: WorkTile[] = designProjects.map((p) => ({
  slug: p.slug,
  title: p.label ?? p.title,
  kind: BRANDS.includes(p.slug) ? 'case' : 'graphic',
  thumb: thumbOf(p.cover ?? p.images[0]?.src ?? ''),
  to: `/creative/${p.slug}`,
}))

/** Cases and identities come first, so the brand work is seen before the posters. */
const first = [
  'brew',
  'arcane-branding',
  'not-telling',
  'webbie',
  'ninox',
  'swift_branding',
  'solaris-poster',
]
const done = [...ux, ...graphic]
const lead = first.map((s) => done.find((w) => w.slug === s)).filter((w): w is WorkTile => !!w)
const rest = done.filter((w) => !first.includes(w.slug))
/** Coming soon tiles sit apart from each other and from the same brand's identity. */
export const allWork: WorkTile[] = [
  ...lead,
  ...rest.slice(0, 3),
  soon[0]!,
  ...rest.slice(3, 7),
  soon[1]!,
  ...rest.slice(7),
].filter((w) => !ARCHIVED.includes(w.slug))
