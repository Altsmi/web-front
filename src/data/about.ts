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

export const openTo = 'Open to design roles'

/** One paragraph per grid box, so keep each under 190 characters. \u2060 stops a line break. */
export const story = [
  'My work started in graphic design, with logos, posters and magazine pages. Now I design apps and websites too, and I test them with people, because a good-\u2060looking screen can still confuse.',
  'Noticing that confusion comes from my job as a barista. For 4 years I’ve talked with customers all day, and when something is unclear or slow for them, I try to fix it.',
  'Fixing things continues at home. I’ve repaired electronics my whole life, and now it’s mostly old film cameras. The parts are tiny, and I check spacing and type with the same care.',
]

export const quote = ['I make the logo,', 'then the app', 'it lives in.']
export const quoteNote = 'Brand and product come from one hand, so they match.'
export const method =
  'I design from what I see people do, then ask them. Brew started behind the bar, then 6 baristas checked it.'

export const background: Fact[] = [
  { title: 'Contract Graphic Designer', detail: 'MediaCorp Canada\nSince Sept 2024' },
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
