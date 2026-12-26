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

/** One paragraph per grid box, so keep each under 190 characters. */
export const story = [
  'I work as a graphic designer, and I also design apps and websites. I enjoy the visual side, but I care just as much about how a product works, so I test it with the people who use it.',
  'I’ve worked as a barista for 4 years, so I’m used to talking with customers all day. I notice when something is confusing or slow for them, and I try to fix it.',
  'Fixing things is also what I do outside of work. I’ve repaired electronics my whole life, and now old film cameras are my hobby. The parts are tiny, so I have to pay attention to details.',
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
