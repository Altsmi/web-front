export interface Fact {
  title: string
  /** One or two short lines under the title. */
  detail: string
}

/** The lead line, broken for each screen size: one line per grid row. */
export const lead = {
  d: ['From Ukraine to Toronto,', 'through graphic design', 'and coffee.'],
  t: ['From Ukraine', 'to Toronto,', 'through graphic', 'design and coffee.'],
  p: ['From Ukraine', 'to Toronto,', 'through', 'graphic design', 'and coffee.'],
}

export const openTo = 'Open to UX/UI roles'

/** One paragraph per grid box, so keep each under 170 characters. */
export const story = [
  'I moved to Toronto three years ago. I work as a graphic designer and as a barista. Now I’m moving into UX/UI, because I like making things that people can actually use.',
  'I started in graphic design, so I care about how things look. I moved into UX/UI so I could also care about how things work, and test them with real people.',
  'I spent 4 years behind a coffee bar. It taught me to watch how people actually use things, then fix what gets in their way.',
]

export const quote = ['I make the logo,', 'then the app', 'it lives in.']
export const quoteNote = 'Brand and product come from one hand, so they match.'
export const method =
  'I design from what I see people do, then ask them. Brew started behind the bar, then 6 baristas checked it.'

export const background: Fact[] = [
  { title: 'Contract graphic designer', detail: 'MediaCorp Canada\nSince Sept 2024' },
  { title: 'Freelance brand identity', detail: 'Logos, posters, album artwork' },
  { title: 'Interactive Media Design', detail: 'Algonquin College' },
  { title: 'Google UX Design', detail: 'Professional Certificate' },
  { title: 'Digital Product Management', detail: 'University of Virginia' },
]

/** Tools grouped by what they are for. */
export const tools: Fact[] = [
  { title: 'Figma', detail: 'Product and UI' },
  { title: 'Illustrator, Photoshop, InDesign', detail: 'Brand and print' },
  { title: 'C#, Vue, TypeScript', detail: 'ASP.NET, Avalonia, this portfolio' },
  { title: 'Claude', detail: 'Organizing information' },
]

export const team = 'I’d like to join a small team that ships often and tests with real users.'

export const photos = {
  bar: {
    src: '/about/about-bar.webp',
    alt: 'Illya behind the coffee bar during a shift',
    caption: 'Behind the bar',
    short: 'Behind the bar',
  },
  desk: {
    src: '/about/about-desk.webp',
    alt: 'Desk with film cameras being repaired',
    caption: 'Where I fix old film cameras',
    short: 'Fixing film cameras',
  },
  blossom: {
    src: '/about/about-blossoms.webp',
    alt: 'Illya, seen from behind, under cherry blossoms in a busy park',
    caption: 'Out for the cherry blossoms',
    short: 'Cherry blossoms',
  },
  dexter: {
    src: '/about/about-dexter.webp',
    alt: 'Dexter the black cat next to game controllers',
    caption: 'Dexter, guarding the controllers',
    short: 'Dexter, my cat',
  },
}
