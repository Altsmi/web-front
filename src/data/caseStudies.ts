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
 * Wrap words in **double stars** to make them bold, so the text can be skimmed.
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
  /** Small label above the headline, e.g. "Research". */
  label?: string
  /** The headline: say what you found or did, not just the section name. */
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
  /**
   * The short version under the meta row: problem, solution and outcome in a few
   * short paragraphs. **bold** turns red. With a story, the first section (the preview)
   * stays on the top sheet and the rest sits on a second sheet with a tab.
   */
  story?: string[]
  /** Second sheet's tab and stamp text. Defaults to the first section's label. */
  sheet?: { tab: string; cta: string }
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
      src: '/projects/ninox/ninox-00-banner-v3.webp',
      alt: 'Ninox desktop dashboard beside two phone screens: adding items and invoice sent',
    },
    card: {
      src: '/projects/ninox/ninox-01-hero-ipad-card.webp',
      alt: 'Hands holding an iPad with the Ninox app',
    },
    summary:
      'Send an invoice from your phone with **no account**, then **track who has paid** from one desktop hub.',
    problem:
      'Contractors want to bill right after a job, but most invoicing apps make them sign up first.',
    result: '5 of 5 testers sent an invoice from a phone without help, in 1m 42s on average.',
    outcome: {
      value: '1m 42s',
      label: 'to send a first invoice from a phone, no account needed',
      source: 'Average of 5 testers, unmoderated Maze test on wireframes',
    },
    story: [
      'Contractors want to **bill right after a job**, standing on site with a phone. But most invoice apps make them sign up, verify an email and set up a business first.',
      'So Ninox lets you **send first and sign up later**: a 3-step invoice with no account, then an offer to save it, and a desktop hub that shows who has paid.',
      'On wireframes, **5 of 5 testers** sent an invoice without help, and 3 of 5 then chose to save an account.',
    ],
    role: 'Product and UX/UI Designer, self-initiated concept',
    timeline: '4 weeks',
    tools: ['Figma', 'FigJam', 'Maze'],
    platform: 'Mobile web + desktop',
    sections: [
      {
        label: 'Preview',
        title: 'Send on site, track at the desk',
        images: [
          [
            {
              src: '/projects/ninox/ninox-16-send-flow.webp',
              alt: 'Four phone screens: who are you billing, add items, review and send, and invoice sent with a Save to Ninox card',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-03-dashboard-remind.webp',
              alt: 'Desktop hub: dashboard with a send reminder window',
            },
            {
              src: '/projects/ninox/ninox-15-mobile-row.webp',
              alt: 'Mobile screens: invoices, clients, invoice detail and settings',
            },
          ],
        ],
      },
      {
        label: 'Research',
        title: 'Nobody lets you send first',
        text: [
          'I talked with **10 people who send invoices**: 5 tradespeople and small business owners (plumbing, construction) and 5 freelance designers. Two themes kept coming up: **billing from the field takes too long**, and owners **worry about cash before payday**.',
          'Then I counted the steps before the first invoice in 3 popular tools.',
        ],
        cards: [
          {
            label: 'FreshBooks',
            title: '5+ steps',
            text: 'Sign up, verify email, set up a business.',
          },
          {
            label: 'Wave',
            title: '4+ steps',
            text: 'Sign up, then tax setup.',
          },
          {
            label: 'Invoice Simple',
            title: '2 steps',
            text: 'Quick on a phone, but no view of who owes you.',
          },
        ],
      },
      {
        label: 'Insights',
        title: 'Three rules came out of the talks',
        list: [
          {
            title: 'Value before sign-up',
            text: 'People want to **send the bill, not set up accounting**.',
          },
          {
            title: 'Thumb first, high contrast',
            text: 'Contractors bill **from the van, often with one hand free**.',
          },
          {
            title: 'Summary first, details second',
            text: 'Owners can’t see what is unpaid **without digging**.',
          },
        ],
      },
      {
        label: 'Hypothesis',
        title:
          'If sending is free and needs no account, people will finish, then choose to sign up',
        text: [
          'I had this problem myself: every free invoice tool I tried made me **create an account first**. I designed for Marcus, with David and Elena as second users. All three come from the 10 people I talked with.',
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-20-persona-marcus.webp',
              alt: 'Persona card: Marcus, electrician who bills from his van',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-21-persona-david.webp',
              alt: 'Persona card: David, business owner who checks unpaid invoices',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-25-persona-elena.webp',
              alt: 'Persona card: Elena, creative consultant who bills by milestone',
            },
          ],
        ],
      },
      {
        label: 'Process',
        title: 'One path, one branch',
        text: [
          'Job done, who are you billing, add items, review and send. Then **Save to Ninox?** Yes leads to the desktop hub. No still ends with the client getting the link.',
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-19-user-flow.webp',
              alt: 'User flow in two lanes: on site with no account, and back at the office signed in, joined at the Save to Ninox decision',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-22-sketches.webp',
              alt: 'Paper sketches of steps 1 to 3, with 3 versions of the items step',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-17-wireframes-phone.webp',
              alt: 'Grayscale wireframes of the 4 phone steps, as tested in Maze',
            },
          ],
        ],
      },
      {
        label: 'Testing',
        title: 'Testing changed two things',
        text: [
          'I tested clickable wireframes in Maze: **5 people sent an invoice on a phone**, and **5 others found overdue invoices on desktop**. The test showed 6 problems, and these 2 changed the design the most.',
        ],
        list: [
          {
            title: 'Changing rates was fiddly',
            text: '**4 of 5** struggled to change a rate, and the small Edit links got mis-tapped. Now: a − / + stepper for hours, Edit as a real button, and the total pinned above the button.',
          },
          {
            title: 'Overdue invoices were hard to spot',
            text: 'Testers took **14 seconds** on average to find who was late. Now: the Overdue card stands out in red, late rows get a light red tint, and Remind is a real button.',
          },
        ],
        images: [
          [
            {
              src: '/projects/ninox/ninox-23-items-before.webp',
              alt: 'Items step as tested: small [Edit] text links and typed rates',
              caption: 'before',
            },
            {
              src: '/projects/ninox/ninox-24-items-after.webp',
              alt: 'Items step in the final design: Edit buttons, an hours stepper and the total pinned above the button',
              caption: 'after',
            },
          ],
          [
            {
              src: '/projects/ninox/ninox-18-wireframe-desktop.webp',
              alt: 'Desktop dashboard wireframe as tested: every row looks the same and Remind is a text link',
              caption: 'before',
            },
            {
              src: '/projects/ninox/ninox-02-dashboard.webp',
              alt: 'Final dashboard: red Overdue card, tinted late rows and a Remind button',
              caption: 'after',
            },
          ],
        ],
      },
      {
        label: 'What testers said',
        title: 'People chose to sign up after sending',
        quotes: [
          'Very easy to find my way around and send fast. If the app is free, I’d sign up right away.',
          'I like that I can send an invoice without making an account. I’d probably send a few more before I sign up.',
        ],
        text: [
          'With 5 people it’s a signal, not proof. Quotes are paraphrased.',
          '2 testers use older phones and mostly bill on paper. Ninox has to **work on older devices** and feel familiar to people coming from paper invoices.',
        ],
      },
      {
        label: 'Final design',
        title: 'Built around Marcus’s day',
        text: [
          'Back at the office, each invoice shows its history (sent, viewed, reminded), so Marcus knows **whether to call or wait**. Each client page keeps their contact, a note and what they still owe.',
        ],
        images: [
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
              alt: 'Client list with what each client owes',
            },
            {
              src: '/projects/ninox/ninox-07-client-detail.webp',
              alt: 'Highland Park client page with contact, note and invoice history',
            },
          ],
        ],
      },
      {
        label: 'Reflection',
        title: 'What I learned, and what’s next',
        list: [
          {
            title: 'Ask after, not before',
            text: 'Asking for sign-up **after the first send** turned the account into something people chose.',
          },
          {
            title: 'Test the real thing',
            text: 'Every number here comes from wireframes, tested indoors. Next: the hi-fi dashboard against the **14-second** baseline, and the phone flow **in sunlight**.',
          },
          {
            title: 'The client’s side is next',
            text: 'Design the payment page the client sees when the text arrives.',
          },
        ],
      },
    ],
  },
  {
    slug: 'brew',
    title: 'Brew',
    kind: 'Branding and app design',
    hero: {
      src: '/projects/brew/brew-01-banner-screens.webp',
      alt: 'Three Brew phone screens: beans, pick a method, and the brew result',
    },
    card: {
      src: '/projects/brew/brew-00-preview-card.webp',
      alt: 'Brew landing page and app screens',
    },
    summary: 'Brew takes one pour-over from beans to cup, then lets you share it.',
    problem: 'Most brewing apps run a recipe like a script.',
    result: '6 baristas reviewed the brew flow.',
    outcome: {
      value: '6',
      label: 'baristas reviewed the brew flow',
      source: 'Mixed experience, including a V60 specialist with 10+ years',
    },
    story: [
      'Most brewing apps run a recipe like a script. I’ve worked **4 years as a barista**, so I designed Brew from what I see behind the bar, not from a survey.',
      'Brew takes one pour-over from beans to cup: pick a method, set the ratio, follow each stage, then **share the cup** with a friend.',
      'Six baristas reviewed it, including a V60 specialist with 10+ years. Their main note: **real pours don’t follow a fixed clock**.',
    ],
    sheet: { tab: 'Brand', cta: 'Open the brand sheet' },
    role: '[Your role]',
    timeline: '2 weeks',
    tools: ['Figma', '[other tools?]'],
    platform: 'Android app',
    sections: [
      {
        label: 'Preview',
        title: 'Beans in, a shared cup out',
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
        label: 'What baristas said',
        title: 'Pours don’t run on a fixed clock',
        text: [
          'I asked **6 baristas** to review the brew flow, from newer baristas to a V60 specialist with 10+ years.',
          'At first each stage ran on a fixed timer: a **30-second bloom**, then the next pour started on its own. Real pours drift. Now **you start the next stage** when you pour, and the brew report shows any stage you started early.',
        ],
        images: [
          [{ src: '', alt: '[Old screen: stages on a fixed timer]', caption: 'before' }],
          [
            {
              src: '/projects/brew/brew-10-stages.webp',
              alt: 'Timer with the stage list and a Finish button, next to the brew report with each stage marked on a bar',
              caption: 'after',
            },
          ],
        ],
      },
      {
        label: 'Brand',
        title: '[One line on the brand idea]',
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
          ],
        ],
      },
      {
        label: 'Flow',
        title: 'Pick it. Pour it. Share it.',
        text: [
          'Pick a method, set the ratio, follow each stage, then **share the cup** with a friend.',
        ],
        images: [
          [
            {
              src: '/projects/brew/brew-06-flow.webp',
              alt: 'The Brew flow: splash, home, setup, timer and result',
            },
          ],
        ],
      },
      {
        label: 'Beans',
        title: 'Every bag you open, with its roast date',
        images: [
          [
            {
              src: '/projects/brew/brew-09-bean-detail.webp',
              alt: 'Bean detail screen with roast date and flavours',
            },
          ],
        ],
      },
      {
        label: 'Reflection',
        title: 'What I learned',
        list: [
          {
            title: 'Experts catch what mockups hide',
            text: 'The baristas found the **fixed timer** problem that I missed, even after 4 years behind the bar.',
          },
          {
            title: 'Follow the pour',
            text: 'A recipe is a plan. The app should **follow the pace of the pour**, not set it.',
          },
          { title: '[A third learning or next step]', text: '[One line]' },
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
