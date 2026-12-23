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
  /** Plays a muted looping video instead of the image, with `src` as its poster. Add #t=2 to
   * start at 2 seconds, so the poster and the first frame match. */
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
  /** Process steps, shown as small cards in a row. */
  steps?: { label: string; title: string; text?: string }[]
  /** Bold lead-ins, e.g. Initial assumption / Insight / Decision / Impact. */
  lead?: { title: string; text: string }[]
  /** One closing line after the cards, tying them to the design. */
  outro?: string
}

/** The one strongest result of the case, shown big on the fold-out flap. */
export interface CaseOutcome {
  /** Label above it, "Impact" by default. Change it while a case has no tested result yet. */
  heading?: string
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
  /** Wide banner on the project page. Falls back to `hero`. */
  banner?: CaseImage
  /** The banner is drawn live (NotTellingBanner). `hero` stays the picture on other pages. */
  liveBanner?: CaseImage['alt']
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

/** A Not Telling picture. */
const nt = (name: string, alt: string): CaseImage => ({
  src: `/projects/not-telling/nt-${name}.webp`,
  alt,
})

export const caseStudies: CaseStudy[] = [
  {
    slug: 'brew',
    title: 'Brew',
    kind: 'Branding and app design',
    hero: {
      src: '/projects/brew/brew-01-banner-screens.webp',
      alt: 'Three Brew phone screens: beans, pick a method, and the brew result',
    },
    banner: {
      src: '/projects/brew/brew-00-preview.webp',
      alt: 'Brew landing page and app screens',
    },
    card: {
      src: '/projects/brew/brew-tile.webp',
      alt: 'The Brew cup on an orange phone screen, above the words Brew something good',
    },
    summary:
      'Brew takes one pour-over from beans to cup, then lets you share it with your friends.',
    problem: 'Most brewing apps run a recipe like a script.',
    result: '6 of 6 baristas said they’d download it.',
    outcome: {
      value: '6/6',
      label: 'baristas said they’d download Brew for their own brews',
      source: 'Including a V60 specialist with 10+ years behind the bar',
    },
    story: [
      'Most brewing apps run a recipe like a script. I’ve worked **4 years as a barista**, so I designed Brew from what I see behind the bar, not from a survey.',
      'Brew takes one pour-over from beans to cup: pick a method, set the ratio, follow each stage, then **share the cup** with a friend.',
      'Most baristas wanted **more flexibility in timing each pour**, so now you start every stage yourself and the report marks any stage you started early.',
    ],
    role: 'Solo designer: brand, website and app',
    timeline: '2 weeks',
    tools: ['Figma', 'Illustrator'],
    platform: 'Android app',
    sections: [
      {
        label: 'Preview',
        title: 'Beans in, a shared cup out',
        images: [
          [
            {
              src: '/projects/brew/brew-flow.webp',
              video: '/projects/brew/brew-flow.mp4',
              alt: 'Add a bag of beans, brew a cup with it, then share it',
              caption: 'Add, brew, share',
            },
          ],
          [{ src: '/projects/brew/brew-02-hero.webp', alt: 'Brew setup, home and result screens' }],
          [
            {
              src: '/projects/brew/brew-07-beans.webp',
              alt: 'Beans list, bean detail and bean picker',
            },
          ],
          [{ src: '/projects/brew/brew-03-mascot.webp', alt: 'The Brew cup mascot as app icons' }],
        ],
      },
      {
        label: 'Problem',
        title: 'Real pours don’t follow a fixed clock',
        text: [
          'Most brewing apps run a recipe like a script: a **30-second bloom**, then the next pour starts on its own.',
          'Real pours drift. I’ve worked **4 years as a barista**, so I designed Brew from what I see behind the bar.',
        ],
        images: [
          [
            {
              src: '/projects/brew/brew-01-banner-screens.webp',
              alt: 'Three Brew phone screens: beans, pick a method, and the brew result',
            },
          ],
        ],
      },
      {
        label: 'Research',
        title: 'Designing from behind the bar',
        text: [
          'I designed Brew from **4 years of brewing** for guests, not from a survey.',
          'Then I asked **6 baristas** to review the brew flow, from newer baristas to a V60 specialist with 10+ years. No formal study: they judged it from their own work.',
        ],
        steps: [
          {
            label: 'Step 1',
            title: '4 years behind the bar',
            text: 'What I see guests and baristas do',
          },
          { label: 'Step 2', title: 'First flow in Figma', text: 'Stages ran on a fixed clock' },
          {
            label: 'Step 3',
            title: '6 baristas tried the flow',
            text: 'From newer baristas to a V60 specialist with 10+ years',
          },
        ],
        cards: [
          { label: 'Insight 1', title: 'Real pours don’t follow a fixed clock.', text: '' },
          { label: 'Insight 2', title: 'Baristas want to start each stage themselves.', text: '' },
          { label: 'Insight 3', title: 'The report should show where a brew drifted.', text: '' },
        ],
        outro:
          'These notes shaped the two biggest changes: the **stage timer** and the **brew report**.',
      },
      {
        label: 'Key decision',
        title: 'Follow the pour, not the clock',
        lead: [
          {
            title: 'Initial assumption',
            text: 'each stage runs on a fixed timer, then the next one starts by itself.',
          },
          {
            title: 'Insight from review',
            text: 'real pours drift, and baristas wanted to set the pace.',
          },
          { title: 'Decision', text: 'you start the next stage when you pour.' },
          { title: 'Impact', text: 'the brew report shows any stage you started early.' },
        ],
        images: [
          [
            {
              src: '/projects/brew/brew-11-stages-before.webp',
              alt: 'Lo-fi wireframe of the first version: stages run on a fixed clock and the next one starts by itself',
              caption: 'Old: fixed clock (lo-fi, recreated)',
            },
          ],
          [
            {
              src: '/projects/brew/brew-10-stages.webp',
              alt: 'Timer with the stage list and a Finish button, next to the brew report with each stage marked on a bar',
              caption: 'New: you start each stage',
            },
          ],
        ],
      },
      {
        label: 'Brand',
        title: 'A brew log that isn’t boring',
        text: [
          'Brew is mostly a log of your brews and shots. The mascot and warm colours make it **fun to keep**, and your best cups are easy to **share with friends** or post, so others can brew the same bean.',
        ],
        images: [
          [{ src: '/projects/brew/brew-03-mascot.webp', alt: 'The Brew cup mascot as app icons' }],
          [
            {
              src: '/projects/brew/brew-04-palette.webp',
              alt: 'Brew colors: cream, orange, green and ink',
            },
            {
              src: '/projects/brew/brew-08-tagline.webp',
              alt: 'Brew mascot with the line "Pick it. Pour it. Share it."',
            },
          ],
          [
            {
              src: '/projects/brew/brew-05-components.webp',
              alt: 'Brew components: taste pills, button and navigation',
            },
          ],
        ],
      },
      {
        label: 'Solution',
        title: 'Pick it. Pour it. Share it.',
        list: [
          { title: 'Pick', text: 'a method and your beans, then set the ratio.' },
          { title: 'Pour', text: 'follow each stage at your own pace.' },
          { title: 'Share', text: 'send the cup to a friend, so they can brew the same bean.' },
        ],
        images: [
          [
            {
              src: '/projects/brew/brew-06-flow.webp',
              alt: 'The Brew flow: splash, home, setup, timer and result',
            },
          ],
          [
            {
              src: '/projects/brew/brew-share.webp',
              video: '/projects/brew/brew-share.mp4#t=2',
              alt: 'Open History and share a past brew with one tap',
              caption: 'Share a past brew',
            },
          ],
          [
            {
              src: '/projects/brew/brew-07-beans.webp',
              alt: 'Beans list, bean detail and bean picker',
            },
            {
              src: '/projects/brew/brew-09-bean-detail.webp',
              alt: 'Bean detail screen with roast date and flavours',
              caption: 'Every bag you open, with its roast date',
            },
          ],
        ],
      },
      {
        label: 'Outcome',
        title: 'Baristas would brew with it',
        stats: [
          { value: '6/6', label: 'baristas said they’d download it' },
          { value: '2 weeks', label: 'brand, website and Android app' },
          { value: 'Solo', label: 'every part, from logo to app' },
        ],
      },
      {
        label: 'Reflection',
        title: 'What I learned, and what’s next',
        list: [
          {
            title: 'Every barista has their own pace',
            text: 'My own routine is one way to pour. The flow needed **room for other baristas’ timing**.',
          },
          {
            title: 'Follow the pour',
            text: 'A recipe is a plan. The app should **follow the pace of the pour**, not set it.',
          },
          {
            title: 'More ways to brew',
            text: 'Next I’d expand Brew to **other brewing methods** and other ways to make coffee.',
          },
        ],
      },
    ],
  },
  {
    slug: 'ninox',
    title: 'Ninox',
    kind: 'Invoicing app',
    hero: {
      src: '/projects/ninox/ninox-01-hero-ipad.webp',
      alt: 'Hands holding an iPad with the Ninox website, its dashboard and a phone invoice',
    },
    card: {
      src: '/projects/ninox/ninox-tile.webp',
      alt: 'A Ninox card: Highland Park owes $1,850.00, with a Send reminder button',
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
        label: 'Problem',
        title: 'Contractors bill on site, apps want a sign-up first',
        text: [
          'Contractors want to **bill right after a job**, standing on site with a phone. But most invoice apps make them sign up, verify an email and set up a business first.',
          'So Ninox lets you **send first and sign up later**: a 3-step invoice with no account, then an offer to save it, and a desktop hub that shows who has paid.',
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
    slug: 'not-telling',
    title: 'Not Telling',
    kind: 'Branding and app design',
    hero: nt(
      'banner',
      'The Not Telling website on a laptop, its clue blocked by three heads, next to the app on a phone saying Shhh, you got it',
    ),
    liveBanner:
      'A cinema seen from the back row. The name Not Telling fills the screen, blocked by big heads that duck one at a time until the logo is left',
    card: nt('tile', 'The clue Set on one boat, blocked by the heads of the people in front'),
    summary: 'A secret film club. You get clues, never the title. Guess it and your seat is free.',
    problem: 'Would you pay for a film you can’t name?',
    result: 'A brand, an iPhone app and a website for a secret film club.',
    outcome: {
      heading: 'The promise',
      value: '30 min',
      label: 'to leave a film you don’t like and get credit for another',
    },
    story: [
      'Would you pay for a film you **can’t name**? Three worries stand in the way: hating it, having seen it, and jump scares.',
      'So the secret became a game. **The fewer clues you need, the more you win**: a free seat, half off, or popcorn.',
      'And the clue has **somebody’s head in the way**, like in a real cinema. Say “Excuse me” and they duck.',
    ],
    role: 'Designer',
    timeline: '1 week',
    tools: ['Figma'],
    platform: 'iPhone app + website',
    sections: [
      {
        label: 'Preview',
        title: 'Clues, never the title',
        images: [
          [
            {
              ...nt(
                'flow',
                'The app on a phone: heads duck, a guess wins a free seat, a seat is picked and the ticket appears',
              ),
              video: '/projects/not-telling/nt-flow.mp4',
              caption: 'Guess, win, sit down',
            },
          ],
          [
            nt(
              'duck',
              'Three phones: heads block the clue, they duck, and other people whisper wrong guesses',
            ),
          ],
          [
            nt(
              'banner',
              'The website on a laptop next to the app on a phone saying Shhh, you got it',
            ),
          ],
          [nt('heads', 'A row of heads, each with its own hair')],
        ],
      },
      {
        label: 'Research',
        title: 'People love the secret, until it’s the wrong film',
        text: [
          'Read from **six cinemas’ public pages** and the Las Vegas Review-Journal. No interviews yet, so the three people below are **assumptions**.',
        ],
        cards: [
          {
            label: 'The regular',
            title: 'Comes for the mystery',
            text: 'Needs clues to argue about, and a good seat.',
          },
          {
            label: 'The bargain hunter',
            title: 'Comes for the price',
            text: 'Needs price, length and time at a glance.',
          },
          {
            label: 'The careful one',
            title: 'Wants to check first',
            text: 'What is in it, not what it is.',
          },
        ],
        stats: [
          {
            value: '75',
            label: 'tickets for one $5 secret film. F1 had 24',
          },
          { value: '2 of 6', label: 'cinemas give any clue before you pay' },
          { value: '0 of 6', label: 'say what happens if you walk out' },
        ],
        images: [
          [
            nt(
              'wf-audit',
              'A table of six secret screenings: price, what you are told, clues and refunds',
            ),
          ],
        ],
      },
      {
        label: 'Problem',
        title: 'Would you pay for a film you can’t name?',
        text: [
          'Three worries, and what the app does about each. The worries are **our assumptions**.',
        ],
        cards: [
          { label: 'Worry', title: 'What if I hate it?', text: 'Leave in 30 minutes, get credit.' },
          { label: 'Worry', title: 'What if I’ve seen it?', text: 'The app warns you first.' },
          { label: 'Worry', title: 'Any jump scares?', text: 'Check it before you book.' },
        ],
        images: [
          [
            nt(
              'answers',
              'Three phones: the leave early promise, the already seen warning and the list of things to avoid',
            ),
          ],
        ],
      },
      {
        label: 'User flow',
        title: 'From first clue to lights down',
        images: [
          [
            nt(
              'wf-flow',
              'The user flow: clues, check my list, pick a seat, pay and ticket, then the night itself, with a way out if you leave early',
            ),
          ],
        ],
      },
      {
        label: 'Wireframes',
        title: 'Grey first, so only the idea counts',
        text: [
          '**Guess and win** comes first, then the moments that can go wrong, then the website. Prices and prizes changed later.',
        ],
        images: [
          [
            nt(
              'wf-win',
              'Five app wireframes: this week, the screening, guess the film, you got it, pick a seat',
            ),
          ],
          [
            nt(
              'wf-care',
              'Four app wireframes: things I avoid, a warning before booking, a wrong guess, all prizes gone',
            ),
          ],
          [nt('wf-web', 'Three website wireframes: home, the screening page and picking a seat')],
        ],
      },
      {
        label: 'The game',
        title: 'Know less, win more',
        images: [
          [
            nt(
              'game',
              'One hint wins a free seat, two actors win half off, a blurred still wins popcorn or a drink',
            ),
          ],
        ],
      },
      {
        label: 'Key decision',
        title: 'It worked. It was boring. So we hid the clue.',
        images: [
          [
            {
              ...nt(
                'before-after',
                'The same screen three times: grey sketch, first design, and the final one with heads over the clue',
              ),
              caption: 'Sketch, first design, final',
            },
          ],
        ],
      },
      {
        label: 'Brand',
        title: 'The logo is somebody in your way',
        images: [
          [nt('logo', 'A screen plus a head makes the Not Telling logo, above eight heads')],
          [nt('color', 'Four colors: Beam, House, Screen and Exit')],
        ],
      },
      {
        label: 'App',
        title: 'Excuse me. Whisper. Win.',
        images: [
          [
            nt(
              'app',
              'Five phones: the clue is blocked, they duck, hear wrong guesses, whisper yours, win a seat',
            ),
          ],
          [nt('dark', 'Four phones in dark mode: seats, clue, ticket and the avoid list')],
        ],
      },
      {
        label: 'Website',
        title: 'Same joke, bigger screen',
        images: [
          [nt('booking', 'Two laptops: the clue page and the seat map')],
          [nt('booked', 'A laptop with the booked page and a phone with the ticket')],
        ],
      },
    ],
  },
]

export const findCase = (slug?: string) => caseStudies.find((c) => c.slug === slug)

export const nextCase = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug)
  return caseStudies[(i + 1) % caseStudies.length]!
}

export const isPlaceholder = (s?: string) => !!s && s.startsWith('[')
