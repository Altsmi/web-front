/**
 * UX/UI case files.
 *
 * Every case file has the same top: hero image, then title, then Role / Time / Tools / Platform.
 * After that come named sections, in this order: The project (Problem / Hypothesis / Solution /
 * Outcome), Preview (best hi-fi screens), Research, Process, What testing changed, the rest of the
 * design, What I'd do next. A section can hold text,
 * stats, cards, a list and image rows. Leave out what you don't need: a section with only
 * `images` is an image-only section.
 *
 * Text in "[brackets]" is a placeholder and shows in red until you replace it. An image with
 * an empty `src` shows as a dashed red box with its `alt` text: use it for images still to add.
 */

export interface CaseImage {
  src: string
  alt: string
  caption?: string
  /** Plays a muted looping video instead of the image. `src` is used as the poster. */
  video?: string
}

export interface CaseSection {
  title: string
  /** Paragraphs. */
  text?: string[]
  /** Big numbers, e.g. { value: '37%', label: 'of readers rent', source: 'Source name' }. */
  stats?: { value: string; label: string; source?: string }[]
  /** Side-by-side cards, e.g. personas. */
  cards?: { label?: string; title: string; text: string }[]
  /** A ruled list (no numbers). */
  list?: { title: string; text?: string }[]
  /** Image rows: 1 image is full width, 2 to 4 sit side by side. */
  images?: CaseImage[][]
}

/** The one strongest result of the case, shown big on the fold-out flap. */
export interface CaseOutcome {
  /** The number or short fact, e.g. "62%" or "1m 42s". */
  value: string
  /** What it means, in one line. */
  label: string
  /** Where it comes from, e.g. "Maze test, 10 people". */
  source?: string
}

export interface CaseStudy {
  slug: string
  title: string
  /** Short label in the Work list and on the sheet, e.g. "Invoicing app". */
  kind: string
  /** Top image of the case file. */
  hero: CaseImage
  /** Image on the sheet in the Work stack (keep it about 960px wide). Falls back to `hero`. */
  card?: CaseImage
  /** One or two lines under the title. */
  summary: string
  /** One line each, shown on the sheet in the Work stack. */
  problem: string
  result: string
  /** The strongest result, on the fold-out flap at the top of the case file. */
  outcome: CaseOutcome
  role: string
  timeline: string
  tools: string[]
  platform: string
  sections: CaseSection[]
}

export const caseStudies: CaseStudy[] = [
  {
    slug: 'ninox',
    title: 'Ninox',
    kind: 'Invoicing app',
    hero: {
      src: '/projects/ninox/ninox-00-banner.webp',
      alt: 'Ninox logo next to hands holding an iPad with the Ninox app',
    },
    card: {
      src: '/projects/ninox/ninox-01-hero-ipad-card.webp',
      alt: 'Hands holding an iPad with the Ninox app',
    },
    summary:
      'Send an invoice from your phone with no account, and track who has paid from one desktop hub.',
    problem: 'Contractors lose time setting up an account just to send one invoice.',
    result: 'Testers sent a first invoice from a phone in 1m 42s on average, with no account.',
    outcome: {
      value: '1m 42s',
      label: 'to send a first invoice from a phone, no account needed',
      source: 'Average, 10 testers in Maze',
    },
    role: 'Product and UX/UI Designer',
    timeline: '4 weeks',
    tools: ['Figma', 'FigJam', 'Maze'],
    platform: 'Mobile + desktop',
    sections: [
      {
        title: 'The project',
        list: [
          {
            title: 'Problem',
            text: 'Contractors lose time setting up an account just to send one invoice. Business owners can’t tell who has paid without digging through a list.',
          },
          {
            title: 'Hypothesis',
            text: '[If contractors can send an invoice from their phone without making an account, they’ll send their first one in under 2 minutes. Keep it only if this is what you believed before testing]',
          },
          {
            title: 'Solution',
            text: 'Send an invoice from your phone with no account. A desktop hub tracks who has paid, sends reminders and keeps client details.',
          },
          {
            title: 'Outcome',
            text: 'Every tester got through the phone flow on their own: 10 of 10 sent an invoice without asking for help.',
          },
        ],
      },
      {
        title: 'Preview',
        images: [
          [
            {
              src: '/projects/ninox/ninox-02-dashboard.webp',
              alt: 'Dashboard with totals, cash chart and recent invoices',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-15-mobile-row.webp',
              alt: 'Mobile screens: invoices, clients, invoice detail and settings',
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
        ],
      },
      {
        title: 'Research',
        text: [
          '[Who you talked to and what you looked at, in one or two lines. E.g. 5 interviews with contractors, 4 competing apps]',
        ],
        list: [
          {
            title: '[A pain people kept mentioning]',
            text: '[What they said, in their words if you can]',
          },
          { title: '[What other apps get wrong]', text: '[One line from your competitor review]' },
          { title: '[What surprised you]', text: '[The finding that shaped the hypothesis]' },
        ],
      },
      {
        title: 'Process',
        text: ['[One line on how you went from research to screens]'],
        images: [
          [{ src: '', alt: '[User flow: send a first invoice from the phone, no account]' }],
          [
            { src: '', alt: '[Wireframe: mobile invoice]' },
            { src: '', alt: '[Wireframe: desktop dashboard]' },
          ],
        ],
      },
      {
        title: 'What testing changed',
        list: [
          {
            title: '[What testers missed or got stuck on]',
            text: '[What you changed, and why]',
          },
          {
            title: '[A second change, if there was one]',
            text: '[What you changed, and why]',
          },
        ],
      },
      {
        title: 'Final design',
        images: [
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
        ],
      },
      {
        title: 'What I’d do next',
        list: [
          { title: '[What you would test next]', text: '[One line]' },
          { title: '[What you would add or cut]', text: '[One line]' },
        ],
      },
    ],
  },
  {
    slug: 'brew',
    title: 'Brew',
    kind: 'Coffee app',
    hero: {
      src: '/projects/brew/brew-01-banner.webp',
      alt: 'Brew: a smiling coffee cup mascot next to three app screens',
    },
    card: {
      src: '/projects/brew/brew-00-preview-card.webp',
      alt: 'Brew landing page and app screens',
    },
    summary: 'Brew puts the ratio, the timer and your tasting notes in one place.',
    problem: 'Home brewers juggle a scale, a timer and a notes app.',
    result: '[One line: what testing or feedback showed]',
    outcome: {
      value: '[Number]',
      label: '[Your strongest result, e.g. how many testers finished a brew without help]',
      source: '[Where it comes from]',
    },
    role: 'UX/UI Designer',
    timeline: '2 weeks',
    tools: ['Figma'],
    platform: 'Mobile app',
    sections: [
      {
        title: 'The project',
        list: [
          { title: 'Problem', text: 'Home brewers juggle a scale, a timer and a notes app.' },
          {
            title: 'Hypothesis',
            text: '[If the ratio, timer and notes live in one screen, then ... Write what you believed before testing]',
          },
          {
            title: 'Solution',
            text: 'Brew puts the ratio, the timer and your tasting notes in one place. I designed the app, its mascot and a small design system.',
          },
          { title: 'Outcome', text: '[What testing or feedback showed]' },
        ],
      },
      {
        title: 'Preview',
        images: [
          [{ src: '/projects/brew/brew-02-hero.webp', alt: 'Brew setup, home and result screens' }],
          [
            {
              src: '/projects/brew/brew-07-beans.webp',
              alt: 'Beans list, bean detail and bean picker',
            },
          ],
        ],
      },
      {
        title: 'Research',
        text: [
          '[Who you talked to and what you looked at, in one or two lines. E.g. 5 interviews with home brewers, 4 competing apps]',
        ],
        list: [
          {
            title: '[A pain people kept mentioning]',
            text: '[What they said, in their words if you can]',
          },
          { title: '[What other apps get wrong]', text: '[One line from your competitor review]' },
          { title: '[What surprised you]', text: '[The finding that shaped the hypothesis]' },
        ],
      },
      {
        title: 'Process',
        text: ['[One line on how you went from research to screens]'],
        images: [
          [
            {
              src: '/projects/brew/brew-06-flow.webp',
              alt: 'The Brew flow: splash, home, setup, timer and result',
            },
          ],
          [
            { src: '', alt: '[Wireframe: brew setup]' },
            { src: '', alt: '[Wireframe: timer]' },
          ],
        ],
      },
      {
        title: 'What testing changed',
        list: [
          {
            title: '[What testers missed or got stuck on]',
            text: '[What you changed, and why]',
          },
          {
            title: '[A second change, if there was one]',
            text: '[What you changed, and why]',
          },
        ],
      },
      {
        title: 'Brand and system',
        images: [
          [{ src: '/projects/brew/brew-03-mascot.webp', alt: 'The Brew cup mascot as app icons' }],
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
      {
        title: 'What I’d do next',
        list: [
          { title: '[What you would test next]', text: '[One line]' },
          { title: '[What you would add or cut]', text: '[One line]' },
        ],
      },
    ],
  },
  {
    slug: 'ui-studies',
    title: 'UI Studies',
    kind: 'Interaction design',
    hero: {
      src: '/ui-studies/cover.webp',
      alt: 'Assign task modal in three states: collapsed button, open modal and confirmation',
    },
    card: {
      src: '/ui-studies/cover-card.webp',
      alt: 'Assign task modal in three states: collapsed button, open modal and confirmation',
    },
    summary: 'Small studies of single interface pieces, from wireframe to a working interaction.',
    problem:
      'In team chat, a request like “can you do this?” has no owner, no deadline and no reminder.',
    result: '[One line: what you learned from the studies]',
    outcome: {
      value: '[Number]',
      label: '[Your strongest result or learning from the studies]',
    },
    role: 'UI Designer',
    timeline: 'Ongoing',
    tools: ['Figma'],
    platform: 'Web app',
    sections: [
      {
        title: 'The project',
        list: [
          {
            title: 'Problem',
            text: 'In team chat, a request like “can you do this?” has no owner, no deadline and no reminder, so it’s easy to forget.',
          },
          {
            title: 'Hypothesis',
            text: '[If every request gets an owner, a deadline and a reminder when it’s assigned, then ... Write what you believed before testing]',
          },
          {
            title: 'Solution',
            text: 'An assign task modal. A lead or senior teammate uses it to give work to someone, with a deadline, priority and reminder.',
          },
          { title: 'Outcome', text: '[What testing or feedback showed]' },
        ],
      },
      {
        title: 'Preview',
        images: [
          [
            {
              src: '/ui-studies/cover.webp',
              video: '/ui-studies/assign-task/assign-task.mp4',
              alt: 'Assigning a task: open the modal, fill it in, assign, and see the confirmation',
            },
          ],
        ],
      },
      {
        title: 'Research',
        text: ['[What you looked at: e.g. how Slack, Asana and Linear handle assigning work]'],
        list: [
          { title: '[What other apps get wrong]', text: '[One line from your review]' },
          { title: '[What surprised you]', text: '[The finding that shaped the hypothesis]' },
        ],
      },
      {
        title: 'Process',
        images: [
          [
            {
              src: '/ui-studies/assign-task/wireframe.webp',
              alt: 'Wireframe of the assign task modal',
              caption: 'Wireframe',
            },
            {
              src: '/ui-studies/assign-task/typography.webp',
              alt: 'Type styles for the modal: Anonymous Pro for titles, labels and inputs',
              caption: 'Typography',
            },
          ],
          [
            {
              src: '/ui-studies/assign-task/grid-spacing.webp',
              alt: 'Grid and spacing: 28 padding, 24 section gap, 16 gutter and two columns',
              caption: 'Grid & spacing',
            },
            {
              src: '/ui-studies/assign-task/components.webp',
              alt: 'Components used in the modal: fields, chips, buttons, date picker, dropdown and confirmation',
              caption: 'Components',
            },
          ],
        ],
      },
      {
        title: 'Design decisions',
        list: [
          {
            title: 'Assignee list',
            text: 'Shows how many tasks each person already has, so a lead can see who has room before assigning.',
          },
          {
            title: 'Reminder',
            text: 'Reminders are a required choice, so a deadline is never left to memory. Opting out takes one tap.',
          },
          {
            title: 'Priority',
            text: 'Priority uses a colored dot and a word, so it’s readable without color.',
          },
          {
            title: 'Confirmation',
            text: 'The confirmation says the teammate has been notified, so the lead knows they don’t need to follow up.',
          },
        ],
      },
      {
        title: 'What I’d do next',
        list: [
          { title: '[What you would test next]', text: '[One line]' },
          { title: '[What you would add or cut]', text: '[One line]' },
        ],
      },
    ],
  },
]

/** Shown greyed out at the end of the Work list. Remove a line when its case file is ready. */
export const comingSoon = [{ title: 'Arcane Bookstore', note: 'In progress' }]

export const findCase = (slug?: string) => caseStudies.find((c) => c.slug === slug)

export const nextCase = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug)
  return caseStudies[(i + 1) % caseStudies.length]!
}

export const isPlaceholder = (s?: string) => !!s && s.startsWith('[')
