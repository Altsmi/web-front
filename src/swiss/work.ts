/** Everything in the home mosaic: the UX cases and the graphic design pieces. */
import { caseStudies } from '@/data/caseStudies'
import { designProjects, thumbOf } from '@/data/designProjects'

/** Cases with their own moving tile. */
const LIVE = ['brew', 'ninox', 'not-telling'] as const

export interface WorkTile {
  slug: string
  title: string
  kind: 'ux' | 'graphic'
  thumb: string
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
  kind: 'ux',
  thumb: (c.card ?? c.hero).src,
  live: LIVE.find((l) => l === c.slug),
  to: `/work/${c.slug}`,
}))
const soon: WorkTile[] = [
  { slug: 'swift-app', title: 'Swift Venture', kind: 'ux', thumb: '', soon: 'swift' },
  { slug: 'arcane-app', title: 'Arcane Bookstore', kind: 'ux', thumb: '', soon: 'arcane' },
]
const graphic: WorkTile[] = designProjects.map((p) => ({
  slug: p.slug,
  title: p.label ?? p.title,
  kind: 'graphic',
  thumb: thumbOf(p.cover ?? p.images[0]?.src ?? ''),
  to: `/creative/${p.slug}`,
}))

/** UX cases are mixed in near the top so they are seen early, next to the strongest prints. */
const first = ['solaris-poster', 'arcane-branding']
const lead = first.map((s) => graphic.find((g) => g.slug === s)).filter((g): g is WorkTile => !!g)
const rest = graphic.filter((g) => !first.includes(g.slug))
/** Coming soon tiles sit apart from each other and from the same brand's graphic design piece. */
export const allWork: WorkTile[] = [
  ux[0]!,
  ...lead,
  ...ux.slice(1),
  soon[0]!,
  ...rest.slice(0, 4),
  soon[1]!,
  ...rest.slice(4),
]
