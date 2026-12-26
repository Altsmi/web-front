/** Everything in the home mosaic: the UX cases, the brand identities and the graphic design pieces. */
import { caseStudies } from '@/data/caseStudies'
import { designProjects, thumbOf } from '@/data/designProjects'

/** Cases with their own moving tile. */
const LIVE = ['brew', 'ninox', 'not-telling'] as const

export type Kind = 'ux' | 'brand' | 'graphic'

/** Graphic design projects that are a whole identity, not a single print. */
const BRANDS = ['arcane-branding', 'swift_branding']

export interface WorkTile {
  slug: string
  title: string
  /** The filters it shows under. A case that includes the brand is under both UX/UI and Branding. */
  kinds: Kind[]
  thumb: string
  /** Landscape picture for a tile two columns wide. */
  wideThumb?: string
  /** Drawn live by BrewTile, NinoxTile or NotTellingTile instead of the still thumb. */
  live?: (typeof LIVE)[number]
  /** Still in progress: drawn by SoonTile, square, and not a link. */
  soon?: 'arcane' | 'swift'
  /** Left out when there is no page to open yet. */
  to?: string
}

const ux: WorkTile[] = caseStudies.map((c) => ({
  slug: c.slug,
  title: c.title,
  kinds: /brand/i.test(c.kind) ? ['ux', 'brand'] : ['ux'],
  thumb: (c.card ?? c.hero).src,
  live: LIVE.find((l) => l === c.slug),
  to: `/work/${c.slug}`,
}))
const soon: WorkTile[] = [
  { slug: 'swift-app', title: 'Swift Venture', kinds: ['ux'], thumb: '', soon: 'swift' },
  { slug: 'arcane-app', title: 'Arcane Bookstore', kinds: ['ux'], thumb: '', soon: 'arcane' },
]
const graphic: WorkTile[] = designProjects.map((p) => ({
  slug: p.slug,
  title: p.label ?? p.title,
  kinds: [BRANDS.includes(p.slug) ? 'brand' : 'graphic'],
  thumb: thumbOf(p.cover ?? p.images[0]?.src ?? ''),
  wideThumb: p.slug === 'arcane-branding' ? '/design_img/arcane/arcane_4-wide.webp' : undefined,
  to: `/creative/${p.slug}`,
}))

/** Cases and identities come first, so the brand work is seen before the posters. */
const first = [
  'brew',
  'arcane-branding',
  'not-telling',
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
]
