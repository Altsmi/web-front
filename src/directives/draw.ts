import type { Directive } from 'vue'

/**
 * v-draw makes the strokes of an inline SVG draw themselves in once it scrolls into view.
 * The SVG needs the `draw` class and every <path> needs pathLength="1".
 */
const observers = new WeakMap<Element, IntersectionObserver>()

export const draw: Directive<SVGElement> = {
  mounted(el) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.classList.add('is-drawn')
        observer.disconnect()
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    observers.set(el, observer)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
  },
}
