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
  /** The same video filmed closer, for phones. */
  videoPhone?: string
  /** The same video in the shape of the full-width tablet slot. */
  videoTablet?: string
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
  /** The banner is drawn live (see BANNERS in SwissItem.vue). `hero` stays the picture on other pages. */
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
  /**
   * Makes this an image-first page: a short brief, then every picture on the page, with no full
   * case to open. The story fills its box (8 lines on desktop) and runs story, approach, result, with the result on a line of its own. The sections stay in the file but are not shown.
   */
  brand?: {
    story: string
    /** Small print at the end of the page. */
    note?: string
    gallery: CaseImage[]
    /** Tells the pictures as a story, part by part, instead of an even gallery. */
    steps?: StoryStep[]
  }
  sections: CaseSection[]
}

/** One part of a story page: a title and a two-line text in the first column, pictures beside it. The opening part has neither. */
export interface StoryStep {
  title?: string
  text?: string
  /** A second text under the first, for parts without a small picture. */
  text2?: string
  /** A small picture under the text, so the first column is never empty. Phones skip it. */
  side?: CaseImage
  rows: StorySlot[][]
}

/**
 * A picture on the desktop grid: first column (0 to 4), columns and rows it takes. Halves span 2.5.
 * `drop` starts it that many rows lower, for two small pictures stacked beside a big one.
 */
export interface StorySlot {
  im: CaseImage
  col: number
  span?: number
  tall?: number
  drop?: number
}

/** A Brew picture. */
const brew = (name: string, alt: string): CaseImage => ({
  src: `/projects/brew-goose/brew-${name}.webp`,
  alt,
})

/** A Not Telling picture. */
const nt = (name: string, alt: string): CaseImage => ({
  src: `/projects/not-telling/nt-${name}.webp`,
  alt,
})

/** A moving brand scene: one film per screen size, all closing on the frame they start with. */
const alive = (image: CaseImage): CaseImage => {
  const base = image.src.replace('.webp', '')
  return {
    ...image,
    video: `${base}.mp4`,
    videoTablet: `${base}-tablet.mp4`,
    videoPhone: `${base}-phone.mp4`,
  }
}

/** A Webbie picture. */
const wb = (name: string, alt: string): CaseImage => ({
  src: `/projects/webbie/wb-${name}.webp`,
  alt,
})

/** A Webbie flow on a real page: a wide video, one for tablets and a closer one for phones. */
const wbFlow = (name: string, alt: string): CaseImage => ({
  ...wb(name, alt),
  video: `/projects/webbie/wb-${name}.mp4`,
  videoPhone: `/projects/webbie/wb-${name}-phone.mp4`,
  videoTablet: `/projects/webbie/wb-${name}-tablet.mp4`,
})

/** A Ninox picture. */
const nx = (name: string, alt: string): CaseImage => ({
  src: `/projects/ninox/ninox-${name}.webp`,
  alt,
})

/** Ninox: the finished flow first, then the problem, the idea, the look, what testing changed, how it works, the desk. */
const ninoxSteps: StoryStep[] = [
  {
    rows: [
      [
        {
          im: alive(
            nx('tour', 'The send flow on a phone in three steps: the client, the items, send'),
          ),
          col: 0,
          span: 3,
          tall: 4,
        },
        {
          im: alive(
            nx(
              'appfilm',
              'The Ninox icon opens a late invoice, one tap sends a reminder, and $1,850.00 comes in',
            ),
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 0,
        },
        {
          im: nx(
            'paidpile',
            'White paper invoices around a green one: Highland Park paid $1,850.00',
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 2,
        },
      ],
    ],
  },
  {
    title: 'The problem',
    text: 'After a job Marcus has one hand free and no time to sign up. If the bill waits until evening, he forgets parts and hours.',
    side: nx('ten', '10 people I talked with: 5 in trades, 5 freelancers'),
    rows: [
      [
        {
          im: nx(
            'persona-marcus',
            'Persona card: Marcus Vance, electrician, wants to send an itemized invoice in under 2 minutes',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: nx(
            'tools',
            'FreshBooks, Wave and Invoice Simple next to Ninox: steps before the first invoice, phone first, shows who owes you',
          ),
          col: 0,
          span: 3,
        },
        {
          im: nx(
            'three2',
            'Three problems from the talks: sign up first, one hand free, who still owes me',
          ),
          col: 3,
          span: 2,
        },
      ],
    ],
  },
  {
    title: 'The idea',
    text: 'An account only makes sense once you have something to save. So Ninox asks after the invoice is sent, and you can say no.',
    side: nx('three5', '3 of 5 testers saved an account after sending'),
    rows: [
      [
        {
          im: nx('after', 'The invoice is sent, then the phone offers to save it'),
          col: 1,
          span: 4,
        },
      ],
      [
        {
          im: nx(
            '22-sketches',
            'Paper sketches of steps 1 to 3, with 3 versions of the items step',
          ),
          col: 0,
          span: 3,
        },
        { im: nx('grey', 'Two grey wireframes, as tested in Maze'), col: 3, span: 2 },
      ],
    ],
  },
  {
    title: 'The look',
    text: 'Red is only used for late money, so you spot it without reading. The rest stays navy and white, so amounts come first.',
    side: nx('app', 'The Ninox icon: a white n and a dot on navy'),
    rows: [
      [
        { im: nx('col', 'Four colours: navy, late red, paid green and the page'), col: 1, span: 2 },
        { im: nx('amount2', 'The typeface in large: $1,850.00'), col: 3, span: 2 },
      ],
    ],
  },
  {
    title: 'The testing',
    text: '4 of 5 people struggled to change a rate, so small links became real buttons. Late invoices turned red to be seen first.',
    side: nx('14', '14 seconds on average to find who was late'),
    rows: [
      [
        {
          im: nx('rate', 'The items step: tested with small links, final with buttons'),
          col: 1,
          span: 2,
        },
        {
          im: nx('latedesk', 'The tested dashboard, where every row looked the same'),
          col: 3,
          span: 2,
        },
      ],
      [
        {
          im: nx('latefinal', 'The final dashboard: late money in red with a Remind button'),
          col: 0,
          span: 3,
        },
        {
          im: nx(
            'said2',
            'A tester, paraphrased: I like that I can send an invoice without making an account',
          ),
          col: 3,
          span: 2,
        },
      ],
    ],
  },
  {
    title: 'How it works',
    text: 'Your client gets a text with a link to view and pay. Hours go up and down with a tap, so there’s little to type on site.',
    side: nx('text', 'The text a client gets: Vance Electric sent you an invoice for $1,850.00'),
    rows: [
      [
        {
          im: nx(
            'userflow',
            'The user flow in two lanes: on site with no account, then at the desk signed in, joined at the Save to Ninox question',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: nx(
            'front',
            'The website on a laptop: the first step of the invoice is already on it',
          ),
          col: 2,
          span: 3,
        },
        { im: nx('check', 'Two phones: a late invoice and the client list'), col: 0, span: 2 },
      ],
    ],
  },
  {
    title: 'At the desk',
    text: 'Each invoice shows when it was sent, opened and reminded. So you know if a client forgot or never saw it before you call.',
    side: nx('seen', 'Sent Sep 14, opened Sep 15, reminder sent Oct 5'),
    rows: [
      [
        {
          im: nx('remindnow', 'A laptop with the Remind Highland Park window'),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        { im: nx('one', 'A laptop with one late invoice and its activity'), col: 0, span: 3 },
        { im: nx('who', 'A laptop with the client page of Highland Park'), col: 3, span: 2 },
      ],
      [
        {
          im: nx('all', 'The full invoice list on a laptop and a phone'),
          col: 0,
          span: 5,
          tall: 5,
        },
      ],
    ],
  },
]

/** Brew: the finished app first, then the problem, the idea, the brand, how it works, the posters. */
const brewSteps: StoryStep[] = [
  {
    rows: [
      [
        {
          im: alive(
            brew('tour', 'The app on a phone: pick a bean, start each pour, share the cup'),
          ),
          col: 0,
          span: 3,
          tall: 4,
        },
        {
          im: alive(
            brew(
              'faces',
              'Six things the goose does: says hello, picks the beans, presses start, waits, honks and shares the bag',
            ),
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 0,
        },
        {
          im: brew(
            'coasters-pile',
            'A pile of Brew coasters: the logo in the middle, the goose waiting, honking and carrying a bag around it',
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 2,
        },
      ],
    ],
  },
  {
    title: 'The problem',
    text: 'Every barista pours at their own pace. In my first version the next pour started by itself, even if you weren’t ready for it.',
    side: brew(
      'early',
      'Pour 2 is starting in three seconds, and the goose leans back in surprise',
    ),
    rows: [
      [
        {
          im: brew(
            'first',
            'The first sketch moved on by itself. The final timer waits for your tap',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
    ],
  },
  {
    title: 'The solution',
    text: 'Now the next pour waits for your tap. Brew still counts the time, so the report can show which pour was early or late.',
    side: brew('kettle4', 'The goose waiting on one leg with its eyes closed'),
    rows: [
      [
        {
          im: brew('waits4', 'Three timer screens: bloom, pour 1 and pour 2'),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: brew(
            'recipe',
            'A V60 for one in four steps, joined by one long goose neck: 18 g coffee, then water up to 36, 150 and 288 g',
          ),
          col: 0,
          span: 5,
          tall: 3,
        },
      ],
    ],
  },
  {
    title: 'The brand',
    text: 'The goose comes from the gooseneck kettle. It waits on one leg during the timer and honks when a pour starts.',
    side: brew('icon4', 'The app icon: the goose’s head on orange'),
    rows: [
      [
        {
          im: alive(
            brew(
              'made',
              'The logo: the letters leave, the goose stands up, sits down again as the letter b, and the letters come back',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: brew(
            'strip2',
            'Five colours, Cream, Orange, Ink, Sage and Pink, next to the typeface',
          ),
          col: 0,
          span: 5,
          tall: 2,
        },
      ],
      [
        {
          im: alive(
            brew('pick', 'Pick it: the goose bends down, takes a coffee bean and lifts it'),
          ),
          col: 0,
          span: 2.5,
        },
        {
          im: alive(
            brew(
              'wait',
              'Wait: the goose stands on one leg, 30 seconds for the coffee to let its gas out',
            ),
          ),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
  {
    title: 'How it works',
    text: 'Pick a bag, set the ratio and start each pour yourself. Every brew is saved, so you can look up a good one and repeat it.',
    side: brew('report', 'The report: bloom 8 seconds early, pour 1 and pour 2 a little late'),
    rows: [
      [
        {
          im: alive(brew('pass', 'Open History and share a past brew with one tap')),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: brew('states', 'Three phones: no bags yet, the report, and a shared cup'),
          col: 0,
          span: 2.5,
        },
        {
          im: brew('site', 'The Brew website on a laptop with the goose beside the headline'),
          col: 2.5,
          span: 2.5,
        },
      ],
      [
        {
          im: brew(
            'flow-map',
            'The user flow: choose a bag, set the ratio, start each pour, read the report, share the cup',
          ),
          col: 0,
          span: 3,
        },
        {
          im: brew('bags', 'Two phones: one bag with its brews, and the history'),
          col: 3,
          span: 2,
        },
      ],
    ],
  },
  {
    title: 'Marketing and result',
    text: 'All 6 baristas who saw Brew would download it. One has poured V60 for over 10 years, so it isn’t only for beginners.',
    text2:
      'Each poster shows the goose doing one step of the brew, from the pour to sharing it. Each shared cup can also bring a friend to Brew, with the recipe ready.',
    rows: [
      [
        {
          im: alive(
            brew(
              'prints',
              'Three posters: the goose honks, winds its neck in slow circles and brings a bag',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: brew('website', 'The website on a laptop and the report on a phone'),
          col: 0,
          span: 2.5,
        },
        {
          im: brew(
            'stickers',
            'Six stickers: the goose honking, waiting and carrying a bag, the Brew logo, the word Honk and a coffee bean',
          ),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
]

/** Not Telling: the finished app first, then the problem, the idea, the brand, how it works, the posters. */
const ntSteps: StoryStep[] = [
  {
    rows: [
      [
        {
          im: alive(
            nt('tour2', 'The app on a phone: heads duck, a guess wins a seat, the ticket appears'),
          ),
          col: 0,
          span: 3,
          tall: 4,
        },
        {
          im: alive(
            nt(
              'hush',
              'Two heads start to give the film away, a third says Not telling! and they duck',
            ),
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 0,
        },
        {
          im: nt(
            'admit',
            'Rows of blue paper tickets around a dark one that says: You guessed, your seat is free',
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 2,
        },
      ],
    ],
  },
  {
    title: 'The problem',
    text: 'Paying for a film you can’t name feels risky. What if you’ve seen it, or it has jump scares? The app checks before you pay.',
    side: nt('whatfilm', 'What film is it? Not telling.'),
    rows: [
      [
        {
          im: nt(
            'worries',
            'Three phones: you’ve seen this one, things I avoid, and leaving early',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
    ],
  },
  {
    title: 'The solution',
    text: 'In a cinema there’s always a head in the way. Here the heads cover the clue, and you say “Excuse me” to make them duck.',
    side: nt('inway4', 'The clue Set on one boat behind two heads'),
    rows: [
      [
        {
          im: nt(
            'steps',
            'Five phones: the clue is blocked, they duck, whispers, a guess, a free seat',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
    ],
  },
  {
    title: 'The brand',
    text: 'There’s a set of different heads, so every poster and screen can have its own crowd. Green is only for the button you need next.',
    side: nt('icon4', 'The app icon: one round head on blue'),
    rows: [
      [
        {
          im: alive(
            nt(
              'made',
              'A dark cinema screen opens, the name appears, different heads get in the way and one small white head stays: the logo',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: nt('strip2', 'Four colours, Beam, House, Screen and Exit, next to the typeface'),
          col: 0,
          span: 5,
          tall: 2,
        },
      ],
      [
        { im: nt('crowd', 'A cinema crowd made of the different heads'), col: 0, span: 2.5 },
        {
          im: alive(nt('hand', 'A crowd under the words Somebody here knows. One hand goes up')),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
  {
    title: 'How it works',
    text: 'There are three clues, one at a time. Guess from the first and your seat is free. Guess from the last and you still get popcorn.',
    side: nt('prizes', 'First clue wins a free seat, second half off, third popcorn'),
    rows: [
      [
        {
          im: alive(
            nt(
              'book',
              'Booking on a phone: read the clue, pick a seat, pay, and the ticket slides in',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: nt('booked', 'The booked page on a laptop and the ticket on a phone'),
          col: 0,
          span: 2.5,
        },
        { im: nt('dark2h', 'Two dark phones: picking a seat and the ticket'), col: 2.5, span: 2.5 },
      ],
      [
        {
          im: nt(
            'wf-flow',
            'The user flow: clues, check my list, pick a seat, pay and ticket, then the night itself',
          ),
          col: 0,
          span: 2.5,
        },
        { im: nt('wf-win', 'Five wireframes of the guessing flow'), col: 2.5, span: 2.5 },
      ],
    ],
  },
  {
    title: 'Marketing and result',
    text: 'In one week Not Telling got a brand, an app and a website. The next step is a real screening, to see if people come back.',
    text2:
      'The posters are film reviews with every spoiler hidden behind a head. You learn how people felt, but not which film it was.',
    rows: [
      [
        {
          im: alive(
            nt(
              'reviews',
              'Three posters with film reviews, different heads keep popping up in place of the spoilers',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: nt(
            'posters',
            'Three posters: Not Telling, We’re not telling you what’s on, Guess it and your seat is free',
          ),
          col: 0,
          span: 2.5,
        },
        {
          im: nt('site', 'The website on a laptop, its clue blocked by three heads'),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
]

/** Webbie: the finished tool first, then the problem, the idea, the brand, how it works, the ads. */
const webbieSteps: StoryStep[] = [
  {
    rows: [
      [
        {
          im: alive(
            wb('tour', 'Webbie finds four old replies on X, deletes three and keeps a copy'),
          ),
          col: 0,
          span: 3,
          tall: 4,
        },
        {
          im: alive(
            wb(
              'years',
              'The year rolls back from 2026 to 2016, and a black bar with eyes slides over it',
            ),
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 0,
        },
        {
          im: wb(
            'deletekey',
            'A black keyboard on yellow. The delete key is white, with the Webbie logo on it',
          ),
          col: 3,
          span: 2,
          tall: 2,
          drop: 2,
        },
      ],
    ],
  },
  {
    title: 'The problem',
    text: 'You forget a post from 2016, but it still has your name on it. A new boss can read it before they even meet you.',
    side: wb(
      'post',
      'A post from 2016: I am calling in sick tomorrow. I am not sick. Still online',
    ),
    rows: [
      [
        {
          im: wb(
            'isthisyou',
            'Two phones: an old post about a fake sick day, and Doug from work asking “Is this you?”',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
    ],
  },
  {
    title: 'The solution',
    text: 'Webbie reads your old posts the way a stranger would and marks the risky ones. Nothing is deleted until you say yes.',
    side: wb('confirm', 'Webbie asks before deleting: Delete 14 posts from X? Your copy is saved'),
    rows: [
      [
        {
          im: wb(
            'macbook',
            'A laptop on X with Webbie open: four replies about work, marked in yellow',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
    ],
  },
  {
    title: 'The brand',
    text: 'People cross out words on paper to hide them. Webbie does the same with posts, and that crossed-out line became the logo.',
    side: wb('addon', 'The add-on icon: the logo on a yellow square'),
    rows: [
      [
        {
          im: alive(
            wb(
              'made',
              'A confession gets blacked out line by line, then the bars slide together and become the Webbie logo',
            ),
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: wb(
            'strip2',
            'Three colours, yellow Highlighter, black Marker and light Paper, next to the typeface',
          ),
          col: 0,
          span: 5,
          tall: 2,
        },
      ],
      [
        {
          im: wb('marks', 'Five marks: find, check, save, delete and likely a bot'),
          col: 0,
          span: 2.5,
        },
        {
          im: wb('fourcolours', 'The same poster in blue, green, orange and yellow. Yellow won'),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
  {
    title: 'How it works',
    text: 'Write what to find, like “me at karaoke”. Webbie searches posts and messages by context, and can even spot your nickname.',
    side: wb('kitty', 'Webbie asks “Is kitty you?” and shows why it thinks so'),
    rows: [
      [
        {
          im: {
            ...wbFlow(
              'chat-loop',
              'Webbie takes back two messages in a WhatsApp group and asks a friend to delete one',
            ),
            src: '/projects/webbie/wb-chat-wide.webp',
            video: '/projects/webbie/wb-chat-wide.mp4',
            videoTablet: '/projects/webbie/wb-chat-lead-tablet.mp4',
          },
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: wb('copy', 'Two replies blacked out on X, and the saved copy beside them'),
          col: 0,
          span: 2.5,
        },
        {
          im: wb(
            'userflow',
            'The user flow: ask in your own words, check if it’s you, say yes, posts are deleted, you still have them',
          ),
          col: 2.5,
          span: 2.5,
        },
      ],
      [
        {
          im: wbFlow('bots-loop', 'Webbie marks likely bots under a post on X, you cross them out'),
          col: 2,
          span: 3,
        },
        { im: wb('bot', '2,000 posts in one month: likely a bot'), col: 0, span: 2 },
      ],
    ],
  },
  {
    title: 'Marketing and result',
    text: 'In two weeks Webbie got a brand, designed flows for X and WhatsApp, and its first ads. People haven’t tested it yet.',
    text2:
      'The best part of each confession is hidden on purpose. The ads are made for people to stop, guess the words and see the name.',
    rows: [
      [
        {
          im: wb(
            'billboard-sm',
            'A lit yellow billboard in a dark subway station: Dear neighbours, sorry about the accordion, with black bars between the words',
          ),
          col: 1,
          span: 4,
          tall: 4,
        },
      ],
      [
        {
          im: wb(
            'wall3',
            'Three posters glued to a concrete wall in the sun, yellow, black and white',
          ),
          col: 0,
          span: 2.5,
        },
        {
          im: alive(
            wb(
              'reels',
              'An Instagram reel ad: an old post gets blacked out, then the bars become the Webbie logo',
            ),
          ),
          col: 2.5,
          span: 2.5,
        },
      ],
    ],
  },
]

export const caseStudies: CaseStudy[] = [
  {
    slug: 'brew',
    title: 'Brew',
    kind: 'Branding and UX/UI design',
    hero: brew(
      'banner',
      'The Brew website on a laptop with the goose beside the headline, next to the pour timer on a phone',
    ),
    liveBanner:
      'The Brew logo, where a black goose is the letter b. It honks and the other letters jump',
    card: brew(
      'tile-neck',
      'The Brew goose with its long neck wound into a spiral and a coffee bean in its beak',
    ),
    summary:
      'Brew takes one pour-over from beans to cup, then lets you share it with your friends.',
    problem: 'Every barista pours at their own pace.',
    result: '6 of 6 baristas said they’d download it.',
    outcome: {
      value: '6/6',
      label: 'baristas said they’d download Brew for their own brews',
      source: 'Including a V60 specialist with 10+ years behind the bar',
    },
    story: [
      'Every barista pours at their own pace. I’ve worked **4 years as a barista**, so I designed Brew from what I see behind the bar.',
      'Most baristas wanted **more flexibility in timing each pour**. So you start every pour yourself, and Brew waits.',
      'Then the report shows **how each pour ran against your plan**, and you share the cup with a friend.',
    ],
    role: 'Solo designer: brand, website and app',
    timeline: '2 weeks',
    tools: ['Figma', 'Illustrator'],
    platform: 'Android app + website',
    brand: {
      story:
        'A great pour is hard to repeat if you can’t remember what you did. So Brew tracks every pour and gives you a detailed report, so you can repeat the perfect cup and share it with friends.\n**6 of 6 baristas said they’d download it for their own brews.**',
      steps: brewSteps,
      gallery: brewSteps.flatMap((s) => [
        ...(s.side ? [s.side] : []),
        ...s.rows.flat().map((x) => x.im),
      ]),
    },
    sections: [
      {
        label: 'Preview',
        title: 'Beans in, a shared cup out',
        images: [
          [
            {
              ...brew(
                'flow',
                'The app on a phone: pick a bean, start each pour, read the report, share the cup',
              ),
              video: '/projects/brew-goose/brew-flow.mp4',
              caption: 'Pick it, pour it, share it',
            },
          ],
          [brew('trio', 'Three phones: set the ratio, follow the pour, read the report')],
          [
            brew(
              'banner',
              'The Brew website on a laptop with the goose beside the headline, next to the pour timer on a phone',
            ),
          ],
          [brew('strip', 'Five cups and a kettle, each with its own face')],
        ],
      },
      {
        label: 'Research',
        title: 'Designing from behind the bar',
        text: [
          'I started from **my own shifts**, then asked **6 baristas** to review the brew flow, from newer ones to a V60 specialist. No formal study: they judged it from their own work.',
          'I also read the **store pages of seven brewing apps**. Most help you share. None mention a report that compares your pours with your plan.',
        ],
        stats: [
          { value: '4', label: 'years I’ve worked as a barista' },
          { value: '6', label: 'baristas reviewed the flow' },
          { value: '0 of 7', label: 'store pages mention a pour report' },
        ],
        images: [
          [
            brew(
              'audit',
              'A table of seven brewing apps and Brew: pour report, sharing, bean log and who starts the next step',
            ),
          ],
        ],
      },
      {
        label: 'Problem',
        title: 'Every barista pours at their own pace',
        text: ['Three moments behind the bar, and what Brew does about each.'],
        cards: [
          {
            label: 'Moment',
            title: 'You need more time',
            text: 'The next pour waits for your tap.',
          },
          {
            label: 'Moment',
            title: 'You pour too early',
            text: 'The report shows by how many seconds.',
          },
          {
            label: 'Moment',
            title: 'You want that cup again',
            text: 'Each bag keeps its brews and taste notes.',
          },
        ],
      },
      {
        label: 'User flow',
        title: 'From a bag to a shared cup',
        images: [
          [
            brew(
              'flow-map',
              'The user flow: choose a bag, set the ratio, start each pour, read the report, share the cup, with side paths for no beans, a late pour and no connection',
            ),
          ],
        ],
      },
      {
        label: 'Key decision',
        title: 'Follow the pour, not the clock',
        text: [
          'In the first version each stage started **by itself**. Most baristas wanted more flexibility in timing each pour, so now **you start it**, and the report shows the difference.',
        ],
        images: [
          [
            {
              ...brew(
                'before-after',
                'Three phones: the first version on a fixed clock, the new timer with a Start pour 2 button, and the report',
              ),
              caption: 'First version (recreated), final timer, final report',
            },
          ],
        ],
      },
      {
        label: 'Brand',
        title: 'A brew log with a face',
        text: ['The cup shows how the brew is going. It turns up only at key moments.'],
        images: [
          [
            brew(
              'cups',
              'Six moods: hello, counting down, pouring, brew saved, cup shared, something broke',
            ),
          ],
          [brew('colour', 'Five colours: cream, orange, ink, green and sage')],
          [
            brew(
              'type',
              'Three typefaces: Corben for what to do now, Rubik for reading, Space Mono for times and grams',
            ),
          ],
        ],
      },
      {
        label: 'App',
        title: 'Pick it. Pour it. Share it.',
        images: [
          [brew('app', 'Five phones: home, set the ratio, the pour, the report, cup shared')],
          [brew('beans', 'Four phones: your beans, one bag, adding a bag and your history')],
          [
            {
              ...brew('share', 'Open History and share a past brew with one tap'),
              video: '/projects/brew-goose/brew-share.mp4',
              caption: 'Share a past brew',
            },
          ],
          [
            {
              ...brew(
                'states',
                'Three phones: no bags yet, no connection while sharing, and cup shared',
              ),
              caption: 'Empty, offline and done',
            },
          ],
        ],
      },
      {
        label: 'Website',
        title: 'One cup, one promise per screen',
        images: [
          [brew('pages', 'Two laptops: the home page and the pour report page')],
          [
            brew(
              'website',
              'The page You start every pour on a laptop, next to the report on a phone',
            ),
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
            title: 'My way is one way',
            text: 'I know my own routine. The flow needed **room for other baristas’ timing**.',
          },
          {
            title: 'More ways to brew',
            text: 'Next I’d expand Brew to **other brewing methods**.',
          },
        ],
      },
    ],
  },
  {
    slug: 'ninox',
    title: 'Ninox',
    kind: 'Invoicing app',
    hero: nx(
      'banner',
      'Bill them before you start the van. A paper invoice for $1,850.00 slides out of a phone that says Invoice sent',
    ),
    liveBanner:
      'Bill them before you start the van. A tap sends the invoice from a phone, the paper invoice slides out, and the name Ninox stays',
    card: nx('tile', 'A Ninox card: Highland Park owes $1,850.00, with a Send reminder button'),
    summary:
      'Send an invoice from your phone with **no account**, then **track who has paid** at your desk.',
    problem:
      'Contractors want to bill right after a job, but most invoicing apps make them sign up first.',
    result: '5 of 5 testers sent an invoice from a phone without help, in 1m 42s on average.',
    outcome: {
      value: '1m 42s',
      label: 'to send a first invoice from a phone, no account needed',
      source: 'Average of 5 testers, unmoderated Maze test on wireframes',
    },
    story: [
      'Contractors want to **bill right after a job**, standing on site with a phone. Most invoice apps make them sign up and set up a business first.',
      'So Ninox lets you **send first and sign up later**: 3 steps, no account, then an offer to save it.',
      'On wireframes, **5 of 5 testers** sent an invoice without help, and 3 of 5 then chose to save an account.',
    ],
    role: 'Product and UX/UI Designer, self-initiated concept',
    timeline: '4 weeks',
    tools: ['Figma', 'FigJam', 'Maze'],
    platform: 'Mobile web + desktop',
    brand: {
      story:
        'Contractors want to bill right after a job, but most invoice apps make them sign up first. So Ninox lets you send in three steps and asks about an account after.\n**5 of 5 testers sent an invoice without help, in 1m 42s on average.**',
      note: 'My own concept, tested on wireframes with 5 people per task. Next: test the final screens and design the page where the client pays.',
      steps: ninoxSteps,
      gallery: ninoxSteps.flatMap((s) => [
        ...(s.side ? [s.side] : []),
        ...s.rows.flat().map((x) => x.im),
      ]),
    },
    sections: [
      {
        label: 'Preview',
        title: 'Send on site, track at the desk',
        images: [
          [
            {
              ...nx(
                'flow-loop',
                'The send flow on a phone: name the client, add an hour of labor, review, text it, invoice sent',
              ),
              video: '/projects/ninox/ninox-flow-loop.mp4',
              caption: 'Three steps, no account',
            },
          ],
          [
            nx(
              'userflow',
              'The user flow in two lanes: on site with no account, then at the desk signed in, joined at the Save to Ninox question',
            ),
          ],
          [
            nx(
              'rows',
              'The invoice list with the late one lifted out: Highland Park, $1,850.00, 14 days late, with a Remind button',
            ),
          ],
          [
            nx(
              'hub',
              'The dashboard on a laptop with a red Overdue card, next to the invoice list on a phone',
            ),
          ],
          [
            nx(
              'send',
              'Four phones: who are you billing, add items, review and send, invoice sent',
            ),
          ],
        ],
      },
      {
        label: 'Research',
        title: 'No tool did both: send fast, see who owes you',
        text: [
          'I talked with **10 people who send invoices**: 5 tradespeople and small business owners (plumbing, construction) and 5 freelance designers.',
          'Two things kept coming up. **Billing from the field takes too long**, and owners **worry about cash before payday**.',
        ],
        stats: [
          { value: '10', label: 'people who send invoices' },
          { value: '5+ steps', label: 'before a first invoice in FreshBooks' },
          { value: '0 of 3', label: 'tools are quick on a phone and show who owes you' },
        ],
        images: [
          [
            nx(
              'audit',
              'FreshBooks, Wave and Invoice Simple next to Ninox: steps before the first invoice, phone first, shows who owes you',
            ),
          ],
        ],
      },
      {
        label: 'Users',
        title: 'Marcus bills from the van. David checks before payday.',
        text: [
          'Three personas, built from the 10 people I talked with. I designed for **Marcus** first.',
        ],
        images: [
          [
            nx(
              'persona-marcus',
              'Persona card: Marcus Vance, electrician, wants to send an itemized invoice in under 2 minutes',
            ),
          ],
          [
            nx(
              'persona-david',
              'Persona card: David Chen, field service owner, wants to see what is owed at a glance',
            ),
          ],
          [
            nx(
              'persona-elena',
              'Persona card: Elena Rostova, creative consultant, wants to get paid without awkward follow-ups',
            ),
          ],
        ],
      },
      {
        label: 'Problem',
        title: 'The job is done. The bill waits.',
        text: ['Three problems from the talks, and what Ninox does about each.'],
        cards: [
          {
            label: 'Problem',
            title: 'Sign up first?',
            text: 'Send now. An account is offered after.',
          },
          {
            label: 'Problem',
            title: 'One hand free',
            text: 'Big buttons, and − / + for hours.',
          },
          {
            label: 'Problem',
            title: 'Who still owes me?',
            text: 'Late invoices show first, in red.',
          },
        ],
        images: [
          [
            nx(
              'answers',
              'Three phones: the account offer after sending, the hours stepper and the list with late invoices in red',
            ),
          ],
        ],
      },
      {
        label: 'User flow',
        title: 'From job done to paid',
        images: [
          [
            nx(
              'userflow',
              'The user flow in two lanes: on site with no account, then at the desk signed in, joined at the Save to Ninox question',
            ),
          ],
        ],
      },
      {
        label: 'Wireframes',
        title: 'Paper first, then grey',
        text: [
          'I sketched the items step **3 ways**. The grey screens are the ones people tested.',
        ],
        images: [
          [nx('22-sketches', 'Paper sketches of steps 1 to 3, with 3 versions of the items step')],
          [nx('wf-phone', 'Four phone wireframes of the send flow, as tested in Maze')],
        ],
      },
      {
        label: 'Testing',
        title: 'Everybody sent it. Changing a rate was fiddly.',
        text: [
          'I tested clickable wireframes in Maze: **5 people sent an invoice on a phone**, and **5 others looked for late invoices on desktop**. The 2 biggest problems changed the design.',
        ],
        stats: [
          { value: '4 of 5', label: 'struggled to change a rate' },
          { value: '14 sec', label: 'on average to find who was late' },
          { value: '6', label: 'problems found in total' },
        ],
      },
      {
        label: 'Key decision',
        title: 'Bigger taps, louder late money',
        lead: [
          {
            title: 'Rates',
            text: 'small Edit links became buttons, hours got − / +, and the total stays above the button.',
          },
          {
            title: 'Late money',
            text: 'Overdue is the only red card, late rows are red, and Remind is a real button.',
          },
        ],
        images: [
          [
            {
              ...nx(
                'items',
                'The items step twice: grey with small Edit links, then final with Edit buttons and an hours stepper',
              ),
              caption: 'Tested, then final',
            },
          ],
          [
            {
              ...nx(
                'late-before',
                'The tested dashboard: three equal cards, and every row looks the same',
              ),
              caption: 'Tested: every row looks the same',
            },
          ],
          [
            {
              ...nx(
                'late-after',
                'The final dashboard: one red Overdue card, a red row and a Remind button',
              ),
              caption: 'Final: late money stands out',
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
          '2 testers use older phones and mostly bill on paper, so Ninox has to **work on older phones** and feel familiar.',
        ],
      },
      {
        label: 'Look',
        title: 'Red only ever means late',
        images: [
          [
            nx(
              'look',
              'Navy, late red, paid green and the page color, one font, and the buttons, badges and icons',
            ),
          ],
        ],
      },
      {
        label: 'Phone',
        title: 'Check on a client between jobs',
        images: [
          [nx('mobile', 'Three phones: the invoice list, one late invoice and the client list')],
        ],
      },
      {
        label: 'Desktop',
        title: 'Know whether to call or wait',
        text: [
          'Each invoice shows when it was sent, opened and reminded. Each client page keeps their contact, a note and what they still owe.',
        ],
        images: [
          [nx('remind', 'A laptop with the Remind Highland Park window over the dashboard')],
          [nx('invoices', 'A laptop with the invoice list, late rows in red')],
          [nx('invoice', 'A laptop with invoice #1042, 14 days late, and its activity')],
          [nx('client', 'A laptop with the Highland Park client page')],
        ],
      },
      {
        label: 'Website',
        title: 'The first page is the first step',
        images: [
          [
            nx(
              'landing',
              'The home page on a laptop and a phone: the first step of the invoice is already on it',
            ),
          ],
        ],
      },
      {
        label: 'What’s next',
        title: 'Test the final screens',
        list: [
          {
            title: 'Test it for real',
            text: 'Every number here comes from wireframes, tested indoors. Next: the final dashboard against the **14 seconds**, and the phone flow **in sunlight**.',
          },
          {
            title: 'The client’s side',
            text: 'Design the payment page the client sees when the text arrives.',
          },
          {
            title: 'What I learned',
            text: 'Asking for sign-up **after the first send** turned the account into something people chose.',
          },
        ],
      },
    ],
  },
  {
    slug: 'not-telling',
    title: 'Not Telling',
    kind: 'Branding and UX/UI design',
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
    brand: {
      story:
        'Going to the movies can feel predictable. So I kept the film a secret and made guessing it a game: fewer clues, bigger prize. You might even try a genre you’d never pick yourself.\n**Goal: 8 of 10 people who guess a film come back to guess again.**',
      steps: ntSteps,
      gallery: ntSteps.flatMap((s) => [
        ...(s.side ? [s.side] : []),
        ...s.rows.flat().map((x) => x.im),
      ]),
    },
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
  {
    slug: 'webbie',
    title: 'Webbie',
    kind: 'Branding and UX/UI design',
    hero: wb('macbook-x', 'Webbie open on a laptop, marking old replies on X'),
    liveBanner:
      'A wall of old posts. Black bars cover them until a few words are left: my boss can see all this, then and so can my mom too, then You can take it back now',
    card: wb('tile', 'The Webbie logo: five black bars on yellow, the top one with two eyes'),
    summary: 'A browser add-on that finds your old posts, saves you a copy and takes them down.',
    problem: 'Old posts stay online long after you’ve changed.',
    result: 'A brand and a browser add-on that cleans up your own history.',
    outcome: {
      heading: 'The promise',
      value: 'Copy first',
      label: 'nothing is deleted before your copy is saved',
    },
    role: 'Designer',
    timeline: '2 weeks',
    tools: ['Figma', 'Photoshop', 'Illustrator'],
    platform: 'Web add-on',
    brand: {
      story:
        'Time changes us, but not our internet past. Webbie uses context to find old posts, messages and people mentioning you, even if they never use your name, and helps you delete them.\n**Nothing is deleted before your copy is saved.**',
      note: 'A concept. Every account is invented, and it’s not made with or by X, WhatsApp or Instagram.',
      steps: webbieSteps,
      gallery: webbieSteps.flatMap((s) => [
        ...(s.side ? [s.side] : []),
        ...s.rows.flat().map((x) => x.im),
      ]),
    },
    sections: [],
  },
]

export const findCase = (slug?: string) => caseStudies.find((c) => c.slug === slug)

export const nextCase = (slug: string) => {
  const i = caseStudies.findIndex((c) => c.slug === slug)
  return caseStudies[(i + 1) % caseStudies.length]!
}

export const isPlaceholder = (s?: string) => !!s && s.startsWith('[')
