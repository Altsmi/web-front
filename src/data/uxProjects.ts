import type { Decision, Glance, Overview, Phase, Showcase } from '@/data/study'

/** A sticky note on the project card. Position is a % of the card's image, so it scales. */
export interface ProjectNote {
  text: string
  color: string
  top: string
  right: string
  tilt: string
}

export interface Project {
  slug: string
  title: string
  summary: string
  tags: string[]
  year: string
  image: string
  alt: string

  preview?: string
  previewAlt?: string
  /** Soft color behind the hero image. Defaults to blue. */
  glow?: string
  /** The hero image already shows the name, so the big title is hidden. */
  titleInBanner?: boolean
  /** Color behind the banner (matches the image edges). Defaults to Brew cream. */
  bannerBg?: string
  featured?: boolean
  /** Short label for cards, e.g. "Invoicing app". */
  kind?: string
  /** Short line for the sticky note on the card. */
  note?: ProjectNote
  link?: string
  role: string
  timeline: string
  tools: string[]
  type?: string
  overview?: Overview
  glance?: Glance[]
  decisions?: Decision[]
  story?: string[]
  services?: string[]
  showcase?: Showcase[]
  phases: Phase[]
}

export const projectPath = (p: Project) => p.link ?? `/work/ux-ui/${p.slug}`

export const uxProjects: Project[] = [
  {
    slug: 'ninox',
    title: 'Ninox',
    kind: 'Invoicing app',
    note: {
      text: 'send an invoice in under 2 min!!',
      color: 'var(--color-accent)',
      top: '94%',
      right: '3%',
      tilt: '2deg',
    },
    summary:
      'An invoicing app. Contractors send an invoice from the job site in under 2 minutes. Business owners see who has paid and who hasn’t.',
    tags: ['Research', 'Wireframing', 'Prototyping', 'Usability testing'],
    year: '2026',
    image: '/projects/ninox/ninox-00-banner.webp',
    alt: 'Ninox logo next to hands holding an iPad with the Ninox app',
    preview: '/projects/ninox/ninox-01-hero-ipad.webp',
    previewAlt: 'Hands holding an iPad with the Ninox app',
    titleInBanner: true,
    bannerBg: '#e5eef5',
    role: 'Product and UX/UI Designer',
    timeline: '4 weeks',
    tools: ['Figma', 'FigJam', 'Maze'],
    type: 'Self-initiated concept project',
    glow: '#8cb2f2',

    story: [
      'Contractors lose time setting up an account just to send one invoice.',
      'Business owners can’t tell who has paid without digging through a list.',
      'I designed two flows: send an invoice from your phone with no account, and a desktop hub to track payments, send reminders and manage clients.',
      '10 of 10 testers finished without help. Average time to send an invoice from a phone was 1m 42s.',
    ],
    services: [
      'Research',
      'Personas',
      'Competitive analysis',
      'Wireframing',
      'Prototyping',
      'Usability testing',
      'UI design',
    ],
    showcase: [
      {
        title: 'App design',
        rows: [
          [
            {
              src: '/projects/ninox/ninox-02-dashboard.webp',
              alt: 'Dashboard with totals, cash chart and recent invoices',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-04-invoices.webp',
              alt: 'Invoice list with status filters',
            },
            {
              src: '/projects/ninox/ninox-05-invoice-detail.webp',
              alt: 'Invoice detail with payment status',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-03-dashboard-remind.webp',
              alt: 'Send reminder window over the dashboard',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-06-clients.webp',
              alt: 'Client list with outstanding amounts',
            },
            {
              src: '/projects/ninox/ninox-07-client-detail.webp',
              alt: 'Client detail with invoice history',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-08-reports.webp',
              alt: 'Reports with cash flow over time',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-15-mobile-row.webp',
              alt: 'Mobile screens: invoices, clients, invoice detail and settings',
            },
          ],
        ],
      },
    ],

    phases: [],
  },
  {
    slug: 'brew',
    title: 'Brew',
    kind: 'Coffee app',
    note: {
      text: 'coffee log. fun + personal',
      color: 'var(--color-sticky-blue)',
      top: '90%',
      right: '5%',
      tilt: '-2.5deg',
    },
    summary:
      'A playful coffee app for home brewers. Pick your beans, follow the pour, and share the cup.',
    tags: ['UI design', 'Interaction design', 'Illustration', 'Design system'],
    year: '2026',
    image: '/projects/brew/brew-01-banner.webp',
    alt: 'Brew: a smiling coffee cup mascot next to three app screens',
    preview: '/projects/brew/brew-00-preview.webp',
    previewAlt: 'Brew landing page and app screens',
    titleInBanner: true,
    role: 'UX/UI Designer',
    timeline: '2 weeks',
    tools: ['Figma'],
    type: 'Self-initiated concept project',

    story: [
      'Home brewers juggle a scale, a timer and a notes app.',
      'Brew puts the ratio, the timer and your tasting notes in one place.',
      'I designed the app, its mascot and a small design system.',
    ],
    services: ['UI design', 'Interaction design', 'Mascot illustration', 'Design system'],

    showcase: [
      {
        title: 'App design',
        rows: [
          [
            {
              src: '/projects/brew/brew-02-hero.webp',
              alt: 'Brew setup, home and result screens',
            },
          ],
          [
            {
              src: '/projects/brew/brew-03-mascot.webp',
              alt: 'The Brew cup mascot as app icons',
            },
          ],
          [
            {
              src: '/projects/brew/brew-04-palette.webp',
              alt: 'Brew colors: cream, orange, green and ink',
            },
            {
              src: '/projects/brew/brew-05-components.webp',
              alt: 'Brew components: taste pills, button and navigation',
            },
          ],
          [
            {
              src: '/projects/brew/brew-06-flow.webp',
              alt: 'The Brew flow: splash, home, setup, timer and result',
            },
          ],
          [
            {
              src: '/projects/brew/brew-07-beans.webp',
              alt: 'Beans list, bean detail and bean picker',
            },
          ],
          [
            {
              src: '/projects/brew/brew-08-tagline.webp',
              alt: 'Brew mascot with the line "Pick it. Pour it. Share it."',
            },
            {
              src: '/projects/brew/brew-09-bean-detail.webp',
              alt: 'Bean detail screen with roast date and flavours',
            },
          ],
        ],
      },
    ],

    phases: [],
  },
  {
    slug: 'ui-studies',
    title: 'UI Studies',
    kind: 'Interaction design',
    summary:
      'Small studies of single interface pieces, from wireframe to a working interaction. Each one has a problem, a decision and a short video.',
    tags: ['Prototyping', 'Wireframing', 'Interaction design'],
    year: '2026',
    image: '/ui-studies/cover.webp',
    alt: 'Assign task modal in three states: collapsed button, open modal and confirmation',
    role: 'UI Designer',
    glow: '#f2d98a',
    timeline: 'Ongoing',
    tools: ['Figma'],
    story: [
      'Small studies of single interface pieces, from wireframe to a working interaction.',
      'Each study has a short video, then the wireframe, type, grid and components behind it.',
    ],
    services: ['Wireframing', 'Prototyping', 'Interaction design', 'UI design'],
    phases: [],
  },
]

export const visibleProjects = uxProjects
