import type { Directive } from 'vue'

/**
 * v-inview adds the class `is-in` once the element scrolls into view.
 * CSS does the rest (see .wipe and .bar-in in style.css).
 * With reduced motion the class is added straight away, so nothing stays hidden.
 */
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

/** On the very first load, wait for the intro to start (fonts ready) so the animation is actually seen. */
function whenIntroStarts(run: () => void) {
  if (document.documentElement.classList.contains('intro-go')) return run()
  window.addEventListener('intro-go', run, { once: true })
}

export const inview: Directive<HTMLElement> = {
  mounted(el) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('is-in')
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.classList.add('is-in')
        observer.disconnect()
      },
      { threshold: 0.2 },
    )
    // Watch the parent: the element itself is clipped to nothing until `is-in`,
    // and a fully clipped target never counts as intersecting.
    whenIntroStarts(() => observer.observe(el.parentElement ?? el))
    observers.set(el, observer)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
  },
}
