/** Everything in the home mosaic: the UX cases and the graphic design pieces. */
import { caseStudies } from '@/data/caseStudies'
import { designProjects, thumbOf } from '@/data/designProjects'

export interface WorkTile {
  slug: string
  title: string
  kind: 'ux' | 'graphic'
  thumb: string
  /** Drawn live by BrewTile instead of the still thumb. */
  live?: boolean
  to: string
}

const ux: WorkTile[] = caseStudies.map((c) => ({
  slug: c.slug,
  title: c.title,
  kind: 'ux',
  thumb: (c.card ?? c.hero).src,
  live: c.slug === 'brew',
  to: `/work/${c.slug}`,
}))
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
export const allWork: WorkTile[] = [
  ux[0]!,
  ...lead,
  ...ux.slice(1),
  ...graphic.filter((g) => !first.includes(g.slug)),
]
