export interface BackgroundRow {
  label: string
  title: string
  meta: string
}

export const aboutStatement = 'From Ukraine to Toronto, through graphic design and coffee.'

export const aboutIntro = [
  'I moved to Toronto three years ago. I work as a graphic designer and as a barista. Now I’m moving into UX/UI, because I like making things that people can actually use.',
  'I started in graphic design, so I care about how things look. I moved into UX/UI so I could also care about how things work, and test them with real people.',
]

export const background: BackgroundRow[] = [
  {
    label: 'Now',
    title: 'Contract graphic designer',
    meta: 'MediaCorp Canada / since Sept 2024',
  },
  { label: 'Freelance', title: 'Brand identity', meta: 'Logos, posters and album artwork' },
  { label: 'Diploma', title: 'Interactive Media Design', meta: 'Algonquin College' },
  { label: 'Certificate', title: 'Google UX Design', meta: 'Professional Certificate' },
  {
    label: 'Certificate',
    title: 'Digital Product Management',
    meta: 'Modern Fundamentals / University of Virginia',
  },
]

/** Tools grouped by what they are for, so each use is written once. */
export const toolGroups = [
  { use: 'Product and UI', tools: ['Figma'] },
  { use: 'Brand and print', tools: ['Illustrator', 'Photoshop', 'InDesign'] },
  { use: 'ASP.NET, Avalonia, this portfolio', tools: ['C#', 'Vue', 'TypeScript'] },
  { use: 'Organizing information', tools: ['Claude'] },
]

/** Top right of the About page. */
export const openTo = 'UX/UI roles'

export const howIWork = [
  '**I make the logo, then the app it lives in.** Brand and product come from one hand, so they match.',
  '**I design from what I see people do, then ask them.** Brew started behind the bar, then 6 baristas checked it.',
]

export const note = [
  'Hi, I’m Illya. I started in graphic design and spent 4 years behind a coffee bar. Both taught me to watch how people actually use things, then fix what gets in their way.',
  'I’d like to join a small team that ships often and tests with real users.\nThanks for reading,\nIllya',
]

export const offClock = {
  photos: [
    {
      src: '/about/about-bar.webp',
      alt: 'Illya behind the coffee bar during a shift',
      caption: 'Behind the bar',
      short: 'Behind the bar',
    },
    {
      src: '/about/about-desk.webp',
      alt: 'Desk with film cameras being repaired',
      caption: 'Where I fix old film cameras',
      short: 'Fixing film cameras',
    },
    {
      src: '/about/about-blossom.webp',
      alt: 'Illya walking under cherry blossoms',
      caption: 'Out for the cherry blossoms',
      short: 'Cherry blossoms',
    },
    {
      src: '/about/about-dexter.webp',
      alt: 'Dexter the black cat next to game controllers',
      caption: 'Dexter, guarding the controllers',
      short: 'Dexter, my cat',
    },
  ],
}

export const labels = ['Designer', 'Programmer', 'Gamer']
