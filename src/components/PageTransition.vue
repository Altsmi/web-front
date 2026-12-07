<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pageLeft } from '@/router/scrollSignal'
import { settledName, isCaseStudy } from '@/router/pageState'

/**
 * Page change, like paper on a desk:
 *  - moving between the main pages: shuffle. The top sheet slides out to the side and the next one
 *    is already waiting under it
 *  - opening a case study: the new page drops onto the old one (the old one dims underneath)
 *  - leaving a case study: the case study slides down and away, which also
 *    uncovers the nav it was hiding (the opening animation, played backwards)
 * With reduced motion the pages simply swap.
 */
const DURATION = 500
const SHUFFLE = 900
/** Opening a case study: a softer, longer landing. */
const DROP = 600
const router = useRouter()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let exiting = false
let toCase = false
let toHome = false
let busy = false
let timer: ReturnType<typeof setTimeout> | undefined
let finishEnter: (() => void) | undefined
let finishLeave: (() => void) | undefined
/** Resolves two frames after the new page is mounted, so its drawing work is done before anything moves. */
/** A frozen copy of the nav as it was on the old page. It rides on the old sheet, like the nav is printed on it. */
let oldNav: HTMLElement | undefined
let navSheet: HTMLElement | undefined
let gate: Promise<void> | undefined
/** The page being left, so the arriving home page can be made tall enough to cover it. */
let leavingPage: HTMLElement | undefined
const settle = () =>
  (gate ??= new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  ))

// One quick tap at a time: ignore a new navigation while a page is still landing.
const stopGuard = router.beforeEach((to, from) => {
  if (busy) return false
  // The very first navigation (the site opening) is not a page change: it keeps the intro.
  if (!from.matched.length) return true
  // From now on pages arrive with the transition: their markers and lettering are already in place.
  document.documentElement.classList.add('navigated')
  document.documentElement.dataset.page = String(to.name)
  exiting = isCaseStudy(from.name) && !isCaseStudy(to.name)
  toCase = isCaseStudy(to.name)
  toHome = to.name === 'home' && from.name !== 'home'
  oldNav?.remove()
  oldNav = undefined
  const header = document.querySelector('header')
  if (!reduced && shuffling() && !toHome && header) {
    oldNav = header.cloneNode(true) as HTMLElement
    oldNav.setAttribute('aria-hidden', 'true')
    oldNav.setAttribute('inert', '')
  }
  return true
})
onBeforeUnmount(() => {
  stopGuard()
  clearTimeout(timer)
  clearTimeout(logoTimer)
  lockScroll(false)
})

const randomTilt = () => (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.6)
const shuffling = () => !exiting && !toCase
/** Going to the home page plays the shuffle backwards: the new page slides in over the old one. */
const reversing = () => shuffling() && toHome
const randomShift = () => (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 40)

/** The logo bars bounce once when the home page opens. */
let logoTimer: ReturnType<typeof setTimeout> | undefined
function playLogo() {
  if (reduced) return
  const root = document.documentElement
  clearTimeout(logoTimer)
  root.classList.remove('logo-play')
  void root.offsetWidth // restart the animation
  root.classList.add('logo-play')
  logoTimer = setTimeout(() => root.classList.remove('logo-play'), 1200)
}
onMounted(() => {
  // First opening: start the intro once the fonts are ready (logo first, the rest follows).
  const go = () => {
    document.documentElement.classList.add('intro-go')
    window.dispatchEvent(new Event('intro-go'))
    if (router.currentRoute.value.name === 'home') playLogo()
  }
  const wait = setTimeout(go, 1500) // safety: never wait longer than this
  const ready = document.fonts?.ready ?? Promise.resolve()
  void ready.then(() => {
    clearTimeout(wait)
    go()
  })
})

/** Both pages are released in the same moment, so there is never a frame with only one. */
function release() {
  if (!busy) return
  clearTimeout(timer)
  timer = undefined
  finishEnter?.()
  finishLeave?.()
  finishEnter = finishLeave = undefined
  gate = undefined
  lockScroll(false)
  navSheet?.remove()
  navSheet = oldNav = leavingPage = undefined
  busy = false
  settledName.value = String(router.currentRoute.value.name)
  if (settledName.value === 'home') playLogo()
  pageLeft()
}

/** Scrolling is paused while the pages change. Otherwise the view would jump to the top at the end. */
const stopScroll = (event: Event) => event.preventDefault()
const stopScrollKeys = (event: KeyboardEvent) => {
  const typing = (event.target as HTMLElement | null)?.closest('input, textarea, select')
  if (
    !typing &&
    [' ', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'].includes(event.key)
  ) {
    event.preventDefault()
  }
}
function lockScroll(on: boolean) {
  if (on) {
    window.addEventListener('wheel', stopScroll, { passive: false })
    window.addEventListener('touchmove', stopScroll, { passive: false })
    window.addEventListener('keydown', stopScrollKeys)
  } else {
    window.removeEventListener('wheel', stopScroll)
    window.removeEventListener('touchmove', stopScroll)
    window.removeEventListener('keydown', stopScrollKeys)
  }
}

function start() {
  if (!busy) lockScroll(true)
  busy = true
  // Normally released the moment the landing animation ends (see enter); this is only a safety net.
  timer ??= setTimeout(release, Math.max(SHUFFLE, DROP) + 400)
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
  const under = shuffling() && !reversing()
  page.classList.add('sheet')
  Object.assign(page.style, {
    position: 'absolute',
    left: '0',
    right: '0',
    top: `${y}px`,
    // Shuffle: waits under the old page. Drop: hidden until the animation starts (after the page is drawn).
    zIndex: '30',
    minHeight: '100vh',
    backgroundPosition: `0 ${-y}px`,
    opacity: under ? '1' : '0',
    // The page waiting underneath casts no shadow (it would show as a band under the nav).
    boxShadow: under ? 'none' : '',
    willChange: 'transform, opacity',
  })
}

async function enter(el: Element, done: () => void) {
  if (reduced) return done()
  const page = el as HTMLElement
  const options: KeyframeAnimationOptions = { duration: DURATION, fill: 'both' }
  await settle()
  if (!busy) return
  let animation: Animation
  if (exiting) {
    animation = page.animate(
      [
        { filter: 'brightness(0.93)', scale: '0.985' },
        { filter: 'brightness(1)', scale: '1' },
      ],
      { ...options, easing: 'cubic-bezier(0.2, 0.7, 0.1, 1)' },
    )
  } else if (reversing()) {
    // Reverse shuffle: the home page (and its nav) slides back in from the left and lands on the old page.
    const width = page.offsetWidth
    const y = page.offsetTop
    // Tall enough to hide the whole old page, so no tail of it shows below the arriving sheet.
    if (leavingPage) {
      const oldBottom = leavingPage.offsetTop + leavingPage.offsetHeight
      page.style.minHeight = `${Math.max(window.innerHeight, oldBottom - y)}px`
    }
    const shadow = '-16px 0 32px rgb(0 0 0 / 0.16)'
    page.style.zIndex = '40'
    page.style.boxShadow = shadow
    page.style.clipPath = 'inset(0 -48px 0 -48px)'
    page.style.transformOrigin = `${0.12 * width}px 0`
    const frames: Keyframe[] = [
      { opacity: 1, transform: `translate(${-1.08 * width}px, 14px) rotate(-3deg)` },
      { opacity: 1, transform: 'none' },
    ]
    const timing: KeyframeAnimationOptions = {
      duration: SHUFFLE,
      fill: 'both',
      easing: 'cubic-bezier(0.3, 0, 0.2, 1)',
    }
    const header = document.querySelector('header')
    if (header && page.parentElement) {
      navSheet = header.cloneNode(true) as HTMLElement
      navSheet.setAttribute('aria-hidden', 'true')
      navSheet.setAttribute('inert', '')
      navSheet.classList.add('sheet')
      Object.assign(navSheet.style, {
        position: 'absolute',
        left: '0',
        right: '0',
        top: '0',
        zIndex: '41',
        pointerEvents: 'none',
        boxShadow: shadow,
        clipPath: 'inset(0 -48px 0 -48px)',
        transformOrigin: `${0.12 * width}px ${y}px`,
        willChange: 'transform',
      })
      page.parentElement.appendChild(navSheet)
      navSheet.animate(frames, timing)
    }
    animation = page.animate(frames, timing)
  } else if (shuffling()) {
    // The page underneath stays perfectly still (so it lines up with the nav). This only keeps time.
    animation = page.animate([{ transform: 'none' }, { transform: 'none' }], {
      ...options,
      duration: SHUFFLE,
    })
  } else {
    // Turn around the middle of the visible part, so a tall page does not swing sideways.
    page.style.transformOrigin = `50% ${window.scrollY + window.innerHeight / 2 - page.offsetTop}px`
    // The leaving animation played backwards: the new page rises from below and lands on the old one.
    animation = page.animate(
      [
        {
          opacity: 1,
          transform: `translate(${randomShift()}px, 108vh) rotate(${randomTilt()}deg)`,
        },
        { opacity: 1, transform: 'none' },
      ],
      { ...options, duration: DROP, easing: 'cubic-bezier(0.2, 0.6, 0.5, 0.95)' },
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

async function leave(el: Element, done: () => void) {
  if (reduced) return done()
  const page = el as HTMLElement
  start()
  let animation: Animation
  if (exiting) {
    const y = window.scrollY
    // Only the part of the page that is on screen travels. A long page would otherwise keep
    // covering the screen while it slides (you would see its upper parts scroll past).
    const below = Math.max(0, page.offsetHeight - y - window.innerHeight)
    page.classList.add('sheet')
    Object.assign(page.style, {
      position: 'fixed',
      left: '0',
      right: '0',
      top: `${-y}px`,
      zIndex: '50',
      minHeight: '100vh',
      backgroundPosition: '0 0',
      // Turn around the middle of what is on screen (not the middle of the whole tall page),
      // otherwise a page scrolled to the bottom swings far off to the side.
      transformOrigin: `50% ${y + window.innerHeight / 2}px`,
      clipPath: `inset(${y}px -48px ${below}px -48px)`,
      willChange: 'transform',
    })
    window.scrollTo({ top: 0, behavior: 'instant' })
    await settle()
    animation = page.animate(
      [
        { transform: 'none' },
        { transform: `translate(${randomShift()}px, 108vh) rotate(${randomTilt()}deg)` },
      ],
      { duration: DURATION, fill: 'both', easing: 'cubic-bezier(0.5, 0.05, 0.8, 0.4)' },
    )
  } else if (reversing()) {
    // The old page just waits where it is; the home page lands on top of it.
    leavingPage = page
    await settle()
    animation = page.animate([{ transform: 'none' }, { transform: 'none' }], {
      duration: SHUFFLE,
      fill: 'both',
    })
  } else if (shuffling()) {
    // The old page becomes the top sheet right away (opaque, above the waiting page), so the new
    // page never shows for a moment before the move. Its shadow comes on when the move starts.
    page.classList.add('sheet')
    Object.assign(page.style, {
      position: 'relative',
      zIndex: '40',
      backgroundPosition: `0 ${-page.offsetTop}px`,
      willChange: 'transform',
      boxShadow: 'none',
    })
    await settle()
    page.style.boxShadow = '-16px 0 32px rgb(0 0 0 / 0.16)'
    // Cut the shadow off at the top and bottom edge: it may only show on the sides.
    page.style.clipPath = 'inset(0 -48px 0 -48px)'
    const width = page.offsetWidth
    // The whole top sheet (page and its nav) slides off to the left with a slight turn.
    const frames: Keyframe[] = [
      { transform: 'none' },
      { transform: `translate(${-1.08 * width}px, 14px) rotate(-3deg)` },
    ]
    const timing: KeyframeAnimationOptions = {
      duration: SHUFFLE,
      fill: 'both',
      easing: 'cubic-bezier(0.55, 0, 0.2, 1)',
    }
    // The nav rides on the old sheet (same move, same pivot).
    if (oldNav && page.parentElement) {
      navSheet = oldNav
      navSheet.classList.add('sheet')
      Object.assign(navSheet.style, {
        position: 'absolute',
        left: '0',
        right: '0',
        top: '0',
        zIndex: '41',
        pointerEvents: 'none',
        boxShadow: '-16px 0 32px rgb(0 0 0 / 0.16)',
        // Cut the shadow off at the top and bottom edge: it may only show on the sides.
        clipPath: 'inset(0 -48px 0 -48px)',
        transformOrigin: `${0.12 * width}px ${page.offsetTop}px`,
        willChange: 'transform',
      })
      page.style.transformOrigin = `${0.12 * width}px 0`
      page.parentElement.appendChild(navSheet)
      navSheet.animate(frames, timing)
    }
    animation = page.animate(frames, timing)
  } else {
    await settle()
    animation = page.animate(
      [
        { filter: 'brightness(1)', scale: '1' },
        { filter: 'brightness(0.9)', scale: '0.985' },
      ],
      // The old page stays fully opaque under the arriving one, so nothing shows through in between.
      { duration: DROP, fill: 'both', easing: 'cubic-bezier(0.3, 0, 0.6, 1)' },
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
