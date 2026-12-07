<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { pageLeft } from '@/router/scrollSignal'
import { settledName, isCaseStudy } from '@/router/pageState'

/**
 * Page change, like paper on a desk:
 *  - opening a page: the new page drops onto the old one (the old one dims underneath)
 *  - leaving a case study: the case study slides down and away, which also
 *    uncovers the nav it was hiding (the opening animation, played backwards)
 * With reduced motion the pages simply swap.
 */
const DURATION = 500
const router = useRouter()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let exiting = false
let toCase = false
let busy = false
let timer: ReturnType<typeof setTimeout> | undefined
let finishEnter: (() => void) | undefined
let finishLeave: (() => void) | undefined

// One quick tap at a time: ignore a new navigation while a page is still landing.
const stopGuard = router.beforeEach((to, from) => {
  if (busy) return false
  exiting = isCaseStudy(from.name) && !isCaseStudy(to.name)
  toCase = isCaseStudy(to.name)
  return true
})
onBeforeUnmount(() => {
  stopGuard()
  clearTimeout(timer)
})

const randomTilt = () => (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.6)
const randomShift = () => (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 40)

/** Both pages are released in the same moment, so there is never a frame with only one. */
function release() {
  if (!busy) return
  clearTimeout(timer)
  timer = undefined
  finishEnter?.()
  finishLeave?.()
  finishEnter = finishLeave = undefined
  busy = false
  settledName.value = String(router.currentRoute.value.name)
  pageLeft()
}

function start() {
  busy = true
  // Normally released the moment the landing animation ends (see enter); this is only a safety net.
  timer ??= setTimeout(release, DURATION + 400)
}

function beforeEnter(el: Element) {
  if (reduced) return
  const page = el as HTMLElement
  start()
  if (exiting) {
    // The page underneath starts dim and brightens as the other one leaves.
    page.style.filter = 'brightness(0.93)'
    page.style.scale = '0.985'
    return
  }
  // The sheet lands exactly where the page will sit once it is released: under the nav.
  // (A case study has no nav, so it may cover it.) Otherwise the page would jump down at the end.
  const navHeight = toCase ? 0 : (document.querySelector('header')?.offsetHeight ?? 0)
  const y = Math.max(window.scrollY, navHeight)
  page.classList.add('sheet')
  Object.assign(page.style, {
    position: 'absolute',
    left: '0',
    right: '0',
    top: `${y}px`,
    zIndex: '30',
    minHeight: '100vh',
    backgroundPosition: `0 ${-y}px`,
  })
}

function enter(el: Element, done: () => void) {
  if (reduced) return done()
  const page = el as HTMLElement
  const options: KeyframeAnimationOptions = { duration: DURATION, fill: 'both' }
  let animation: Animation
  if (exiting) {
    animation = page.animate(
      [
        { filter: 'brightness(0.93)', scale: '0.985' },
        { filter: 'brightness(1)', scale: '1' },
      ],
      { ...options, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)' },
    )
  } else {
    animation = page.animate(
      [
        {
          opacity: 0,
          transform: `translate(${randomShift()}px, 120px) rotate(${randomTilt()}deg) scale(1.03)`,
        },
        { opacity: 1, offset: 0.3 },
        { opacity: 1, transform: 'none' },
      ],
      { ...options, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' },
    )
  }
  // Release exactly when the page has finished moving, so it never stops and then waits.
  animation.finished.then(release, () => {})
  finishEnter = () => {
    animation.cancel()
    page.classList.remove('sheet')
    page.removeAttribute('style')
    // The new page is now in the normal flow: put the view at its top in the same frame.
    window.scrollTo({ top: 0, behavior: 'instant' })
    done()
  }
}

function leave(el: Element, done: () => void) {
  if (reduced) return done()
  const page = el as HTMLElement
  start()
  let animation: Animation
  if (exiting) {
    const y = window.scrollY
    page.classList.add('sheet')
    Object.assign(page.style, {
      position: 'fixed',
      left: '0',
      right: '0',
      top: `${-y}px`,
      zIndex: '50',
      minHeight: '100vh',
      backgroundPosition: '0 0',
    })
    window.scrollTo({ top: 0, behavior: 'instant' })
    animation = page.animate(
      [
        { transform: 'none' },
        { transform: `translate(${randomShift()}px, 108vh) rotate(${randomTilt()}deg)` },
      ],
      { duration: DURATION, fill: 'both', easing: 'cubic-bezier(0.5, 0.05, 0.8, 0.4)' },
    )
  } else {
    animation = page.animate(
      [
        { filter: 'brightness(1)', scale: '1', opacity: 1 },
        { filter: 'brightness(0.93)', scale: '0.985', opacity: 0 },
      ],
      { duration: DURATION, fill: 'both', easing: 'cubic-bezier(0.3, 0, 0.6, 1)' },
    )
  }
  finishLeave = () => {
    animation.cancel()
    done()
  }
}
</script>

<template>
  <Transition :css="false" @before-enter="beforeEnter" @enter="enter" @leave="leave">
    <slot />
  </Transition>
</template>
