export interface DesignImage {
  src: string
  alt: string
  caption?: string
  video?: string
}

export interface DesignProject {
  slug: string
  title: string
  /** Short name for the strip under the print in its sleeve. Falls back to the title. */
  label?: string
  cover?: string
  tools: string[]
  description?: string
  images: DesignImage[]
}

export const designProjects: DesignProject[] = [
  {
    slug: 'wild-poster',
    title: 'Wild Whispers magazine covers',
    label: 'Wild Whispers',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A concept series of nature magazine covers.',
    images: [
      {
        src: '/design_img/wild/wild_2.webp',
        alt: 'Issue 001 cover: a lion in orange',
        caption: 'Issue 001 cover',
      },
      {
        src: '/design_img/wild/wild_3.webp',
        alt: 'Issue 002 cover: an otter in teal',
        caption: 'Issue 002 cover',
      },
      {
        src: '/design_img/wild/wild_4.webp',
        alt: 'Issue 003 cover: a stag in blue',
        caption: 'Issue 003 cover',
      },
      {
        src: '/design_img/wild/wild_5.webp',
        alt: 'Issue 004 cover: a sparrow in pink',
        caption: 'Issue 004 cover',
      },
      {
        src: '/design_img/wild/wild_6.webp',
        alt: 'Three issues stacked on a concrete bench',
        caption: 'Magazines',
      },
    ],
  },
  {
    slug: 'farm-boy-poster',
    title: 'Farm Boy Poster Design',
    label: 'Farm Boy',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A poster for Farm Boy',
    images: [
      { src: '/design_img/farmboy/Farmboy_1.webp', alt: 'Poster', caption: 'Fresh' },
      { src: '/design_img/farmboy/Farmboy_2.webp', alt: 'Poster', caption: 'Healthy' },
      { src: '/design_img/farmboy/Farmboy_Main.webp', alt: 'Poster Mockup', caption: 'Poster' },
    ],
  },
  {
    slug: 'heartless',
    title: 'Heartless',
    tools: ['Photoshop'],
    description:
      'Album cover concept combining vintage anatomy illustration, ink textures and torn-paper collage.',
    images: [
      {
        src: '/design_img/heartless/heartless_2.webp',
        alt: 'Heartless album cover with an engraved anatomical heart over black brush strokes and red paper',
      },
    ],
  },
  {
    slug: 'wrath-poster',
    title: 'Wrath poster',
    label: 'Wrath',
    tools: ['Photoshop'],
    images: [
      {
        src: '/design_img/wrath/wrath_1.webp',
        alt: 'Wrath poster inspired by the film Seven: black halftone figure with a gun over an orange grid corridor',
      },
    ],
  },
  {
    slug: 'poster-series',
    title: 'Dark Poster Series',
    label: 'Dark Posters',
    tools: ['Photoshop'],
    description:
      'Three experimental posters exploring type, grid and halftone texture around fear and anger.',
    images: [
      {
        src: '/design_img/poster-series/phobia.webp',
        alt: 'Social Phobia poster with a figure built from words and a crowd in halftone',
        caption: 'Social Phobia',
      },
      {
        src: '/design_img/poster-series/void.webp',
        alt: 'Void poster with vertical red type and a halftone portrait',
        caption: 'Void. Fear of the Unknown',
      },
    ],
  },
  {
    slug: 'clothing-poster',
    title: 'Clothing Festival',
    label: 'Clothing Fest',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A concept poster series for a fashion event.',
    images: [
      { src: '/design_img/clothing/clothing_4.webp', alt: 'Poster', caption: 'Traditional' },
      { src: '/design_img/clothing/clothing_2.webp', alt: 'Poster', caption: 'Fancy' },
      { src: '/design_img/clothing/clothing_3.webp', alt: 'Poster', caption: 'Casual' },
    ],
  },
  {
    slug: 'swift_branding',
    title: 'Swift Venture',
    cover: '/design_img/swift/swift_cover.webp',
    tools: ['Photoshop', 'Illustrator', 'Figma'],
    description: 'A brand identity for a delivery company.',
    images: [
      {
        src: '/design_img/swift/swift_1.webp',
        alt: 'Swift Venture logo on its construction grid next to the red app icon',
        caption: 'Logo construction and app icon',
      },
      {
        src: '/design_img/swift/swift_2.webp',
        alt: 'Swift Venture logo versions, Nohemi and Coolvetica type, and white, red and dark green colours',
        caption: 'Brand system: logo, colour and type',
      },
      {
        src: '/design_img/swift/swift_3.webp',
        alt: 'Swift Venture brand on a subway screen, a delivery point sign, a billboard and a phone home screen',
        caption: 'Brand in use: signage, outdoor and app',
      },
      {
        src: '/design_img/swift/swift_4.webp',
        alt: 'Billboard reading Your Trusted Partner in Fast, Reliable Deliveries',
        caption: 'Outdoor billboard',
      },
      {
        src: '/design_img/swift/swift_5.webp',
        alt: 'Denim cap with a Swift Venture patch, under the words Secure, Fast, Reliable',
        caption: 'Merchandise: cap',
      },
      {
        src: '/design_img/swift/swift_6.webp',
        alt: 'Stack of three boxes sealed with Swift Venture tape',
        caption: 'Packaging',
      },
    ],
  },
  {
    slug: 'arcane-branding',
    title: 'Arcane bookstore brand identity.',
    label: 'Arcane',
    cover: '/design_img/arcane/arcane_cover.webp',
    tools: ['Photoshop', 'Illustrator', 'Figma'],
    description: 'A brand identity for an online and offline bookstore.',
    images: [
      {
        src: '/design_img/arcane/arcane_5.webp',
        alt: 'Clear zip bag of white character stickers with a red Arcane label on black, next to a character bookmark sticking out of a red hardcover book.',
        caption: 'Stickers and bookmark',
      },
      {
        src: '/design_img/arcane/arcane_1.webp',
        alt: 'Open book with a red ribbon on a dark background, the red Arcane wordmark above it, and the lines “A journey through mystical lore” and “Online & offline bookstore”.',
        caption: 'Wordmark and positioning',
      },
      {
        src: '/design_img/arcane/arcane_2.webp',
        alt: 'Black lanyard and library pass card with a character illustration and barcode, beside the written task and solution for the Arcane bookstore.',
        caption: 'Brief: task and solution',
      },
      {
        src: '/design_img/arcane/arcane_3.webp',
        alt: 'Colour palette of Bone White #F9F6EE, Black Oil #0C0C0C and Punch Red #D62828, with photos of an ink bottle and a stack of books.',
        caption: 'Colour palette',
      },
      {
        src: '/design_img/arcane/arcane_4.webp',
        alt: 'Three canvas tote bags, each with a different character illustration and the red Arcane wordmark.',
        caption: 'Character system: tote bags',
      },
      {
        src: '/design_img/arcane/arcane_7.webp',
        alt: 'Two Arcane business cards with character illustrations and contact details, beside a black-and-white photo of a person facing a tall bookshelf.',
        caption: 'Business cards',
      },
      {
        src: '/design_img/arcane/arcane_6.webp',
        alt: 'Two social media post mockups: a hand taking a book from a shelf inside a white circle, and a post reading “Symbol of guiding wisdom” above a shelf of books.',
        caption: 'Social media',
      },
      {
        src: '/design_img/arcane/arcane_8.webp',
        alt: 'Rooftop billboard reading “Ancient wisdom meets modern design.” with the Arcane wordmark, arcane.com, Toronto, ON and a round photo of a library.',
        caption: 'Outdoor billboard',
      },
    ],
  },
  {
    slug: 'album-poster',
    title: 'Sacred Pulse album cover',
    label: 'Sacred Pulse',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A concept vinyl album cover with a red line-drawn heart.',
    images: [
      { src: '/design_img/album/album_3.webp', alt: 'Cover artwork', caption: 'Cover artwork' },
      {
        src: '/design_img/album/album_1.webp',
        alt: 'Sleeve and vinyl',
        caption: 'Sleeve and vinyl',
      },
      { src: '/design_img/album/album_2.webp', alt: 'Record label', caption: 'Vinyl' },
    ],
  },
  {
    slug: 'solaris-poster',
    title: 'Solaris poster series',
    label: 'Solaris',
    tools: ['Illustrator', 'Photoshop', 'InDesign'],
    description: 'A concept poster series on space.',
    images: [
      {
        src: '/design_img/solaris/solaris_4.webp',
        alt: 'Black Hole poster',
        caption: 'Black Hole',
      },
      { src: '/design_img/solaris/solaris_5.webp', alt: 'Milky Way poster', caption: 'Milky Way' },
      {
        src: '/design_img/solaris/solaris_6.webp',
        alt: 'Sun, Earth and Moon poster',
        caption: 'Orbital Dance',
      },
      {
        src: '/design_img/solaris/solaris_1.webp',
        alt: 'Poster on a street display',
        caption: 'Street View',
      },
      { src: '/design_img/solaris/solaris_7.webp', alt: 'Bus shelter', caption: 'Street View' },
    ],
  },
  {
    slug: 'edit-poster',
    title: 'Monochrome exhibition poster',
    label: 'Monochrome',
    tools: ['InDesign', 'Photoshop'],
    description: 'A concept poster for a gallery exhibition.',
    images: [
      { src: '/design_img/edit/editorial_3.webp', alt: 'Poster', caption: 'Event' },
      { src: '/design_img/edit/editorial_1.webp', alt: 'Poster Mockup', caption: 'Street View' },
    ],
  },
  {
    slug: 'flower-poster',
    title: 'The Essence of Growth poster series',
    label: 'Essence of Growth',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A concept poster series with halftone flower photos.',
    images: [
      { src: '/design_img/flower/flower_4.webp', alt: 'Poster', caption: 'Flowers' },
      { src: '/design_img/flower/flower_3.webp', alt: 'Poster', caption: 'Flowers' },
      { src: '/design_img/flower/flower_5.webp', alt: 'Poster', caption: 'Flowers' },
      { src: '/design_img/flower/flower_6.webp', alt: 'Poster', caption: 'Flowers' },
      { src: '/design_img/flower/flower_7.webp', alt: 'Poster', caption: 'Flowers' },
      { src: '/design_img/flower/flower_8.webp', alt: 'Posters', caption: 'Flowers' },
      { src: '/design_img/flower/flower_1.webp', alt: 'Poster Mockup', caption: 'Indoor View' },
    ],
  },
  {
    slug: 'sketch',
    title: 'Sketch & Drip',
    tools: ['Illustrator', 'Photoshop'],
    description: 'Brand poster and menu design for a small Toronto coffee shop.',
    images: [
      {
        src: '/design_img/sketch/sketch_2.webp',
        alt: 'Sketch & Drip menu with coffee, tea, bakery and breakfast sections',
        caption: 'Sketch & Drip menu',
      },
      {
        src: '/design_img/sketch/sketch_3.webp',
        alt: 'Full Sketch & Drip menu with prices for coffee, tea, bakery and breakfast',
        caption: 'Full Sketch & Drip menu with prices',
      },
      {
        src: '/design_img/sketch/sketch_1.webp',
        alt: 'Sketch & Drip poster with a hand-drawn pour-over kettle and coffee cup',
      },
      {
        src: '/design_img/sketch/sketch_4.webp',
        alt: 'Sketch & Drip menu and flyer printed and laid on wooden blocks',
      },
    ],
  },
  {
    slug: 'climate-poster',
    title: 'Protect our future poster series',
    label: 'Protect our future',
    tools: ['Illustrator', 'Photoshop'],
    description: 'A poster series for climate awareness',
    images: [
      { src: '/design_img/climate/climate_4.webp', alt: 'Poster', caption: 'Protect our future' },
      { src: '/design_img/climate/climate_2.webp', alt: 'Poster', caption: 'Protect our future' },
      { src: '/design_img/climate/climate_3.webp', alt: 'Poster', caption: 'Protect our future' },
      { src: '/design_img/climate/climate_1.webp', alt: 'Poster Mockup', caption: 'Indoor View' },
    ],
  },
]

/**
 * Small version (480px wide) for the collage and thumbnails. Each full image has one next to it:
 * name.webp → name-sm.webp. Small images keep the page flips smooth.
 */
export const thumbOf = (src: string) => src.replace(/(-lg)?\.webp$/, '-sm.webp')

/**
 * Screen version (1600px on the long side) for the open print: name.webp → name-lg.webp.
 * Big enough for a sharp print on retina, about half the decode work of the originals.
 */
export const largeOf = (src: string) => src.replace(/(-lg)?\.webp$/, '-lg.webp')

/** The image used on the desk: the cover if there is one, else the first image. */
export const deskImage = (p: DesignProject) => p.cover ?? p.images[0]?.src ?? ''

export const findDesign = (slug?: string) => designProjects.find((p) => p.slug === slug)
