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
    meta: 'MediaCorp Canada · since Sept 2024',
  },
  { label: 'Freelance', title: 'Brand identity', meta: 'Logos, posters and album artwork' },
  { label: 'Diploma', title: 'Interactive Media Design', meta: 'Algonquin College' },
  { label: 'Certificate', title: 'Google UX Design', meta: 'Professional Certificate' },
  {
    label: 'Certificate',
    title: 'Digital Product Management',
    meta: 'Modern Fundamentals · University of Virginia',
  },
  { label: 'Also', title: 'Barista + technical mentor', meta: 'Specialty coffee' },
]

/** The tool stamps on the About sheet. Each one shows where it was used. */
export const tools = [
  'Figma',
  'Illustrator',
  'Photoshop',
  'InDesign',
  'C#',
  'Vue',
  'TypeScript',
  'Claude',
]
