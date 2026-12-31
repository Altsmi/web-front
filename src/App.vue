<script setup lang="ts">
import { computed, nextTick, ref, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { caseStudies, findCase, nextCase, type CaseStudy } from '@/data/caseStudies'
import { findDesign, thumbOf } from '@/data/designProjects'
import { site } from '@/data/site'
import { CFG, md, ratio, type Act } from '@/swiss/layout'
import {
  WALL_Y,
  aboutPage,
  casePanel,
  clipFor,
  homePage,
  lightboxPage,
  projectPage,
} from '@/swiss/pages'
import { mode, vh, vw } from '@/swiss/viewport'
import { unreveal } from '@/swiss/dom'
import { motionOk, playing } from '@/swiss/playback'
import LoopVideo from '@/swiss/components/LoopVideo.vue'
import PageStage from '@/swiss/components/PageStage.vue'
import HomeWork from '@/swiss/components/HomeWork.vue'

const route = useRoute()
const router = useRouter()
const slug = computed(() => String(route.params.slug ?? ''))
const view = computed(() =>
  route.name === 'project' || route.name === 'case'
    ? 'project'
    : route.name === 'about'
      ? 'about'
      : 'home',
)
const C = computed(() => CFG[mode.value])

/** Close an overlay page: step back if we came from the page under it, so Back doesn't reopen it. */
function leaveTo(path: string) {
  if (history.state?.back === path) router.back()
  else router.push(path)
}

/* ---- page under everything ---- */
/** Desktop is one fixed screen; on tablet the walls end where the screen ends. */
const wallH = computed(() =>
  mode.value === 't'
    ? Math.max(420, Math.floor((vh.value / vw.value) * C.value.SW) - WALL_Y.t - 24)
    : 716,
)
const current = computed(() => findCase(slug.value) ?? caseStudies[0]!)

/** Every image of a case, in reading order, for the image viewer. */
function caseImages(c: CaseStudy) {
  const seen = new Set<string>()
  const out: Shot[] = []
  const add = (src: string, alt: string, v?: string) => {
    if (seen.has(src)) return
    seen.add(src)
    out.push({ m: src, t: src, alt, cap: alt, v })
  }
  if (c.brand) {
    // the pictures speak for themselves: no text on them
    return c.brand.gallery.map((im) => ({
      m: im.src,
      t: im.src,
      alt: im.alt,
      v: clipFor(mode.value, im),
    }))
  }
  // the banner is the page's cover, not one of the pictures
  if (!c.liveBanner) seen.add((c.banner ?? c.hero).src)
  for (const s of c.sections)
    for (const row of s.images ?? [])
      for (const im of row) add(im.src, im.caption ?? im.alt, im.video)
  return out
}
const idxIn = (c: CaseStudy) => (src: string) =>
  Math.max(
    0,
    caseImages(c).findIndex((x) => x.m === src),
  )

const page = computed(() => {
  const m = mode.value
  if (view.value === 'project')
    return projectPage(m, current.value, nextCase(current.value.slug), idxIn(current.value))
  if (view.value === 'about') return aboutPage(m)
  return homePage(m, wallH.value)
})
const viewKey = computed(
  () => `${view.value}-${view.value === 'project' ? current.value.slug : ''}-${mode.value}`,
)

/* ---- full case panel ---- */
const panelOpen = computed(() => route.name === 'case')
const panelCase = ref<CaseStudy>(current.value)
watch(
  () => route.name === 'case' && current.value,
  (c) => {
    if (c) panelCase.value = c
  },
  { immediate: true },
)
const panel = computed(() =>
  casePanel(mode.value, panelCase.value, idxIn(panelCase.value), nextCase(panelCase.value.slug)),
)
const panelW = computed(() => ({ d: 874, t: 834, p: 390 })[mode.value])
const panelEl = ref<HTMLElement>()
const panelKey = ref(0)
watch(panelOpen, async (on) => {
  if (!on) return
  await nextTick()
  panelEl.value?.scrollTo(0, 0)
  setTimeout(() => panelKey.value++, 250)
  panelEl.value?.querySelector<HTMLElement>('.act')?.focus({ preventScroll: true })
})

/* ---- image viewer ---- */
interface Shot {
  m: string
  t: string
  alt: string
  /** Text shown on the picture. Creative work shows none. */
  cap?: string
  /** Looping video, with `m` as its poster. */
  v?: string
}
const lb = ref<{ items: Shot[]; title: string; desc?: string; fromRoute: boolean } | null>(null)
const at = ref(0)
const lbOn = ref(false)
const lbOut = ref(false)
const lbKey = ref(0)
const lbStage = ref<InstanceType<typeof PageStage>>()
let outT = 0
function openViewer(
  items: Shot[],
  i: number,
  title: string,
  desc: string | undefined,
  fromRoute: boolean,
) {
  clearTimeout(outT)
  lb.value = { items, title, desc, fromRoute }
  at.value = i
  lbOut.value = false
  lbOn.value = true
  lbKey.value++
  nextTick(() =>
    lbStage.value?.el?.querySelector<HTMLElement>('.act')?.focus({ preventScroll: true }),
  )
}
function closeViewer() {
  if (!lbOn.value) return
  // a print's address closes with its page change, so its picture can go back to the wall
  if (lb.value?.fromRoute && route.name === 'creative') return leaveTo('/')
  const el = lbStage.value?.el
  if (el) unreveal(el)
  lbOut.value = true
  lbOn.value = false
  // a video paused in the viewer must not leave the page still: there is no button for it there
  playing.value = motionOk
  outT = window.setTimeout(() => (lbOut.value = false), 800)
}
const shot = computed(() => lb.value?.items[at.value])
const lbPage = computed(() => {
  const L = lightboxPage(
    mode.value,
    lb.value?.title ?? '',
    lb.value?.desc,
    (lb.value?.items ?? []).map((s) => s.t),
    at.value,
    shot.value ? { src: shot.value.m, alt: shot.value.alt } : undefined,
  )
  for (const it of L.items)
    if (it.cls?.includes('alt')) it.html = (it.html ?? '') + md(shot.value?.cap ?? '')
  return L
})
const lbBox = computed(() => lbPage.value.items.find((i) => i.kind === 'lbimg'))
/** Where the picture really sits in its box (it keeps its shape, top on the grid line). */
const picBox = computed(() => {
  const b = lbBox.value
  const s = shown.value
  if (!b || !s) return undefined
  const a = ratio(s.m)
  const w = Math.min(b.w, (b.h ?? 0) * a)
  // phone centres the picture in its box, desktop and tablet set it on the top line
  const top = mode.value === 'p' ? ((b.h ?? 0) - w / a) / 2 : 0
  return { left: (b.w - w) / 2, top, width: w, height: w / a }
})
const capBox = computed(() => {
  const p = picBox.value
  if (!p || mode.value === 't' || !shown.value?.cap) return undefined
  return { left: p.left + 'px', top: p.top + p.height + 'px', width: p.width + 'px' }
})
const playBox = computed(() => {
  const p = picBox.value
  return (
    p && {
      left: p.left + 'px',
      top: p.top + 'px',
      width: p.width + 'px',
      height: p.height + 'px',
    }
  )
})
/** The print in the viewer, kept while it closes. */
const lbSlug = ref('')
/** The big image fades out, loads, then fades in. */
const shown = ref<Shot>()
const imgOn = ref(true)
watch(shot, (s) => {
  if (!s) return
  imgOn.value = false
  const n = new Image()
  n.onload = n.onerror = () => {
    shown.value = s
    imgOn.value = true
  }
  n.src = s.m
})
const step = (d: number) => {
  const n = lb.value?.items.length ?? 1
  at.value = (at.value + d + n) % n
}

// a print's address opens it over the home page
watch(
  () => route.name === 'creative' && slug.value,
  (s) => {
    if (!s) {
      if (lb.value?.fromRoute && lbOn.value) closeViewer()
      return
    }
    const p = findDesign(s)
    if (!p) return
    lbSlug.value = s
    openViewer(
      p.images.map((im) => ({ m: im.src, t: thumbOf(im.src), alt: im.alt, cap: im.caption })),
      0,
      p.label ?? p.title,
      undefined,
      true,
    )
  },
  { immediate: true },
)

/* ---- actions from strips ---- */
function onAct(a: Act) {
  if ('a' in a) {
    switch (a.a) {
      case 'case':
        router.push(`/work/${current.value.slug}/case`)
        break
      case 'close':
        if (lbOn.value) closeViewer()
        else if (panelOpen.value) leaveTo(`/work/${panelCase.value.slug}`)
        break
      case 'img': {
        const c = panelOpen.value ? panelCase.value : current.value
        openViewer(caseImages(c), a.i, `${c.title} images`, undefined, false)
        break
      }
      case 'thumb':
        at.value = a.i
        break
      case 'prev':
        step(-1)
        break
      case 'next':
        step(1)
        break
      case 'mail':
        location.href = `mailto:${site.email}`
        break
    }
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (lbOn.value) closeViewer()
    else if (panelOpen.value) leaveTo(`/work/${panelCase.value.slug}`)
  }
  if (lbOn.value && e.key === 'ArrowRight') step(1)
  if (lbOn.value && e.key === 'ArrowLeft') step(-1)
}
addEventListener('keydown', onKey)
// swipes: left/right steps through the viewer; a swipe right closes the full case panel
let sx: number | null = null
let sy = 0
addEventListener(
  'touchstart',
  (e) => {
    const t = e.touches[0]
    sx = (lbOn.value || panelOpen.value) && t ? t.clientX : null
    sy = t?.clientY ?? 0
  },
  { passive: true },
)
addEventListener(
  'touchend',
  (e) => {
    if (sx == null) return
    const t = e.changedTouches[0]
    const d = (t?.clientX ?? sx) - sx
    const dy = (t?.clientY ?? sy) - sy
    sx = null
    if (Math.abs(d) < 50 || Math.abs(dy) > Math.abs(d) * 0.6) return
    if (lbOn.value) step(d < 0 ? 1 : -1)
    else if (panelOpen.value && d > 80) leaveTo(`/work/${panelCase.value.slug}`)
  },
  { passive: true },
)

/* ---- sizing: the page is drawn at its grid width and zoomed to the window ---- */
const covered = computed(() => panelOpen.value || lbOn.value)
watchEffect(() => {
  const m = mode.value
  const c = C.value
  const R = document.documentElement.style
  const zw = vw.value / c.SW
  R.setProperty('--sw', c.SW + 'px')
  R.setProperty('--mg', c.MG + 'px')
  R.setProperty(
    '--z',
    String(m === 'd' && view.value === 'home' ? Math.min(vw.value / 1440, vh.value / 912) : zw),
  )
  R.setProperty('--pz', String(zw))
  R.setProperty('--lz', String(Math.min(zw, vh.value / c.SH)))
  document.body.classList.remove('md', 'mt', 'mp')
  document.body.classList.add('m' + m)
  document.body.style.overflow =
    covered.value || (m === 'd' && view.value === 'home') ? 'hidden' : ''
})
</script>

<template>
  <main :inert="covered || undefined">
    <h1 class="sr-only">{{ site.name }}, {{ site.role }}</h1>
    <div :key="viewKey" class="stage view">
      <PageStage :page="page" :mode="mode" :covered="covered" :reveal-key="viewKey" @act="onAct">
        <HomeWork v-if="view === 'home'" :mode="mode" :wall-h="wallH" :running="!covered" />
      </PageStage>
    </div>
  </main>

  <div
    class="ov"
    :class="{ on: panelOpen }"
    role="dialog"
    aria-modal="true"
    :aria-label="`${panelCase.title} full case`"
    :inert="!panelOpen || lbOn || undefined"
  >
    <div class="dim" @click="leaveTo(`/work/${panelCase.slug}`)" />
    <div ref="panelEl" class="panel" :style="{ width: panelW + 'px' }">
      <div class="pin" :style="{ width: panelW + 'px' }">
        <PageStage
          :key="`${panelCase.slug}-${mode}`"
          :page="panel"
          :covered="!panelOpen || lbOn"
          :mode="mode"
          :reveal-key="`${panelKey}`"
          :grid-offset="mode === 'd' ? -566 : 0"
          :width="panelW"
          @act="onAct"
        />
      </div>
    </div>
  </div>

  <div
    class="ov lb-ov"
    :class="{ on: lbOn, out: lbOut }"
    role="dialog"
    aria-modal="true"
    aria-label="Image viewer"
    :inert="!lbOn || undefined"
  >
    <div class="lbs" :style="{ width: C.SW + 'px', height: C.SH + 'px' }">
      <PageStage
        v-if="lb"
        ref="lbStage"
        :key="mode"
        :page="lbPage"
        :mode="mode"
        :reveal-key="`${lbKey}`"
        @act="onAct"
      >
        <div
          v-if="lbBox"
          class="lbimg"
          :style="{
            left: lbBox.x + 'px',
            top: lbBox.y + 'px',
            width: lbBox.w + 'px',
            height: lbBox.h + 'px',
          }"
        >
          <LoopVideo
            v-if="shown?.v"
            :key="shown.v"
            :active="lbOn"
            :src="shown.v"
            :poster="shown.m"
            :alt="shown.alt"
            :style="{ opacity: imgOn ? 1 : 0 }"
          />
          <img
            v-else-if="shown"
            :src="shown.m"
            :alt="shown.alt"
            :data-work="lb.fromRoute && shown === lb.items[0] ? lbSlug : undefined"
            :style="{ ...playBox, opacity: imgOn ? 1 : 0 }"
          />
          <button
            v-if="shown?.v"
            type="button"
            class="lbplay"
            :style="playBox"
            :aria-label="playing ? 'Pause video' : 'Play video'"
            @click="playing = !playing"
          >
            <span
              ><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path :d="playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15l12-7.5z'" /></svg
            ></span>
          </button>
          <div
            v-if="capBox"
            class="lbcap"
            :class="{ on: mode === 'p' }"
            :style="capBox"
            aria-hidden="true"
          >
            <span>{{ shown?.cap }}</span>
          </div>
        </div>
      </PageStage>
    </div>
  </div>
</template>
