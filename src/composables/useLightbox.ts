import { ref } from 'vue'

export interface LightboxImage {
  src: string
  alt: string
  tall?: boolean
}

export interface LightboxOrigin {
  rect: { left: number; top: number; width: number; height: number }
  src: string
  /** Natural size of the clicked <img>. Lets the lightbox start flying without decoding the image again. */
  natural: { w: number; h: number } | null
}

const current = ref<LightboxImage | null>(null)
/** Where the image should fly in from. Set by open(), read once by the lightbox. */
const origin = ref<LightboxOrigin | null>(null)
/** The clicked element. The lightbox flies the image back to it on close. */
let originEl: Element | null = null

export function useLightbox() {
  /** `from` is the clicked button. Its <img> is where the lightbox image flies in from. */
  function open(image: LightboxImage, from?: Element | null) {
    originEl = from ?? null
    const img = from?.querySelector('img') ?? null
    const box = img?.getBoundingClientRect()
    origin.value =
      img && box && box.width > 0
        ? {
            rect: { left: box.left, top: box.top, width: box.width, height: box.height },
            src: img.currentSrc || img.src,
            natural:
              img.complete && img.naturalWidth
                ? { w: img.naturalWidth, h: img.naturalHeight }
                : null,
          }
        : null
    current.value = image
  }
  function close() {
    current.value = null
  }
  return { current, origin, getOriginEl: () => originEl, open, close }
}
