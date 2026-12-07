import type { Directive } from 'vue'

/**
 * v-reveal fades an element up once, when it scrolls into view.
 * Optional value = delay in ms, for staggering a row of cards: v-reveal="index * 100".
 * Does nothing if the visitor prefers reduced motion.
 */
const observers = new WeakMap<HTMLElement, IntersectionObserver>()

/** On the very first load, wait for the intro to start (fonts ready) so the fade is actually seen. */
function whenIntroStarts(run: () => void) {
  if (document.documentElement.classList.contains('intro-go')) return run()
  window.addEventListener('intro-go', run, { once: true })
}

export const reveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Hide it first, with no transition, so it never animates *to* hidden.
    // (If the browser had already drawn it once, the fade would run backwards and look like nothing happens.)
    el.classList.add('opacity-0', 'translate-y-4')
    void el.offsetWidth
    el.classList.add(
      'transition-[opacity,translate]',
      'duration-1000',
      'ease-[cubic-bezier(0.16,1,0.3,1)]',
    )
    if (binding.value) el.style.transitionDelay = `${binding.value}ms`

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.classList.remove('opacity-0', 'translate-y-4')
        observer.disconnect()
        // Drop the helper classes after the animation so they never fight hover effects.
        setTimeout(
          () => {
            el.classList.remove(
              'transition-[opacity,translate]',
              'duration-1000',
              'ease-[cubic-bezier(0.16,1,0.3,1)]',
            )
            el.style.transitionDelay = ''
          },
          1100 + (binding.value ?? 0),
        )
      },
      { threshold: 0.12 },
    )
    whenIntroStarts(() => observer.observe(el))
    observers.set(el, observer)
  },
  unmounted(el) {
    observers.get(el)?.disconnect()
  },
}
