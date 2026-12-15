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
  /** Pull quotes from testers or users, shown big. */
  quotes?: string[]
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
    problem:
      'Contractors want to bill right after a job, but most invoicing apps make them sign up first.',
    result: '5 of 5 testers sent an invoice from a phone without help, in 1m 42s on average.',
    outcome: {
      value: '1m 42s',
      label: 'to send a first invoice from a phone, no account needed',
      source: 'Average of 5 testers, unmoderated Maze test on wireframes',
    },
    role: 'Product and UX/UI Designer',
    timeline: '4 weeks',
    tools: ['Figma', 'FigJam', 'Maze'],
    platform: 'Mobile web + desktop',
    sections: [
      {
        title: 'The project',
        list: [
          {
            title: 'Problem',
            text: 'Contractors finish a job and want to bill right away. Most invoicing apps ask them to sign up, verify an email and set up a business before they can send anything.',
          },
          {
            title: 'Hypothesis',
            text: 'If people can make and send a full invoice for free, with no sign-up wall and no locked themes, fonts or colours, they will finish it and enjoy the tool. Once they are happy with it, they will be open to signing up for more. I had this problem myself: I couldn’t find a free invoice tool that didn’t make me create an account first or lock half the options.',
          },
          {
            title: 'Solution',
            text: 'Send first, sign up later. A 3-step invoice on the phone with no account. After sending, a Save to Ninox prompt. Then a desktop hub that shows who owes money and lets you remind them in one click.',
          },
          {
            title: 'Outcome',
            text: '5 of 5 phone testers sent an invoice without help, and 3 of 5 chose to save an account afterwards.',
          },
        ],
      },
      {
        title: 'Preview',
        images: [
          [
            {
              src: '/projects/ninox/ninox-16-send-flow.webp',
              alt: 'Four phone screens: who are you billing, add items, review and send, and invoice sent with a Save to Ninox card',
              caption: 'On site: send an invoice with no account',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-02-dashboard.webp',
              alt: 'Desktop dashboard with total owed, overdue and collected, and recent invoices',
              caption: 'Back at the office: see who owes you',
            },
          ],
        ],
      },
      {
        title: 'Research',
        text: [
          'One week of discovery: talks with 10 people who send invoices, 5 tradespeople and small business owners (plumbing, construction) and 5 freelance designers who volunteered. Two themes kept coming up: billing from the field takes too long, and owners worry about cash before payday.',
          'I also compared 3 invoicing tools on how many steps it takes to send a first invoice. None of them let you send first and track later. That is the gap Ninox fills.',
        ],
        cards: [
          {
            label: 'FreshBooks',
            title: '5+ steps',
            text: 'Sign up, verify email, business setup. Not built for phone. Shows who owes you.',
          },
          {
            label: 'Wave',
            title: '4+ steps',
            text: 'Sign up, tax setup. Not built for phone. Shows who owes you.',
          },
          {
            label: 'Invoice Simple',
            title: '2 steps',
            text: 'Built for phone, but only a flat list: it doesn’t show who owes you.',
          },
        ],
        list: [
          {
            title: 'Value before sign-up',
            text: 'People want to send the bill, not set up accounting. So a contractor should be able to send an invoice from the job site in under 2 minutes, with no account.',
          },
          {
            title: 'Thumb first, high contrast',
            text: 'Contractors bill from the van, often with one hand free. So number entry has to be accurate with one thumb.',
          },
          {
            title: 'Summary first, details second',
            text: 'Owners can’t see what is still unpaid without digging. So the hub shows who owes money at a glance, with one click to act.',
          },
        ],
      },
      {
        title: 'Who I designed for',
        text: [
          'Marcus, an electrician who bills from his van. Secondary: David, an owner who checks unpaid invoices before payroll. Both personas are built from these 10 real people.',
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-20-persona-marcus.webp',
              alt: 'Persona: Marcus, a licensed electrician who bills from his phone',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-21-persona-david.webp',
              alt: 'Persona: David, a field service owner who checks unpaid invoices before payroll',
            },
          ],
        ],
      },
      {
        title: 'Process',
        text: [
          'One path with one branch: job done, who are you billing, add items, review and send. Then Save to Ninox? Yes leads to the desktop hub. No still ends with the client getting the link.',
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-19-user-flow.webp',
              alt: 'User flow in two lanes: on site with no account, and back at the office signed in, joined at the Save to Ninox decision',
              caption: 'User flow',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-22-sketches.webp',
              alt: 'Paper sketches of steps 1 to 3, with 3 versions of the items step',
              caption:
                'I sketched 3 versions of the items step and combined the best parts: one-tap presets, stacked items, and the total pinned above the button',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-17-wireframes-phone.webp',
              alt: 'Grayscale wireframes of the 4 phone steps, as tested in Maze',
              caption: 'Wireframes, as tested',
            },
          ],
        ],
      },
      {
        title: 'What testing changed',
        text: [
          'I tested clickable wireframes in Maze before any visual design: 5 people sent an invoice on a phone, and 5 others found overdue invoices on desktop. Everyone finished without help, and the test showed 6 problems. These 2 changed the design the most.',
        ],
        list: [
          {
            title: 'Changing rates was fiddly on the phone',
            text: '4 of 5 testers struggled to change a rate. The presets still needed typing, and the small Edit links got mis-tapped. Change: a − / + stepper for hours (no keyboard), Edit as a real button, and the total pinned above the button.',
          },
          {
            title: 'Overdue invoices were hard to spot',
            text: 'Testers took 14 seconds on average to find who was late, reading row by row through grey rows. The Overdue card already existed but looked like the other two. Change: it now stands out in red with the oldest due date, late rows get a light red tint, and Remind is a real button instead of a text link.',
          },
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-23-items-before.webp',
              alt: 'Items step as tested: small [Edit] text links and typed rates',
              caption: 'Items step, before',
            },
            {
              src: '/projects/ninox/ninox-24-items-after.webp',
              alt: 'Items step in the final design: Edit buttons, an hours stepper and the total pinned above the button',
              caption: 'After',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-18-wireframe-desktop.webp',
              alt: 'Desktop dashboard wireframe as tested: every row looks the same and Remind is a text link',
              caption: 'Dashboard, before',
            },
            {
              src: '/projects/ninox/ninox-02-dashboard.webp',
              alt: 'Final dashboard: red Overdue card, tinted late rows and a Remind button',
              caption: 'After',
            },
          ],
        ],
      },
      {
        title: 'What testers said',
        quotes: [
          'Very easy to find my way around and send fast. If the app is free, I’d sign up right away.',
          'I like that I can send an invoice without making an account. I’d probably send a few more before I sign up.',
        ],
        text: [
          'Quotes are paraphrased. 3 of 5 phone testers saved an account after sending, which supports send first, sign up later. With 5 people it’s a signal, not proof.',
          '2 testers use older phones and do most of their billing on paper or on a desktop. They liked the product but weren’t used to doing this on a phone. Ninox has to work on older devices and feel familiar to people coming from paper invoices.',
        ],
      },
      {
        title: 'Final design',
        text: [
          'Grouped by Marcus’s day. Each invoice shows its history (sent, viewed, reminded), so Marcus knows whether to call or wait.',
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-03-dashboard-remind.webp',
              alt: 'Send reminder window over the dashboard',
              caption: 'Back at the office: remind in one click',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-04-invoices.webp',
              alt: 'Invoice list with status filters',
            },
            {
              src: '/projects/ninox/ninox-05-invoice-detail.webp',
              alt: 'Invoice #1042 with its activity timeline',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-06-clients.webp',
              alt: 'Client list with outstanding amounts',
              caption: 'Clients and money',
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
              caption: 'On the go, signed in',
            },
          ],
        ],
      },
      {
        title: 'What I’d do next',
        list: [
          {
            title: 'Test the hi-fi itself',
            text: 'My tests were on wireframes, so I’d check the new dashboard against the 14-second baseline.',
          },
          {
            title: 'Test outside',
            text: 'Most sessions ran in an office, so I haven’t tested in sunlight yet. One-handed use felt comfortable to testers.',
          },
          {
            title: 'Design the payment page',
            text: 'What the client sees when the text arrives.',
          },
          {
            title: 'What I learned',
            text: 'Asking for sign-up after the first send, not before, turned the account into something people chose.',
          },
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
