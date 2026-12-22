<script setup lang="ts">
/**
 * Ninox's tile in the home mosaic: the app icon with one notification, still until it is hovered.
 * Then one click opens the balance due, one click sends the reminder, a second later it is paid and
 * folds back to the icon. It repeats under the pointer, and always plays to the end before it rests.
 * Touch screens have no hover, so there it plays once each time the tile comes into view.
 * Everything is placed in a 544 unit square in the middle of the tile, so any tile shape works.
 * The still version is public/projects/ninox/ninox-tile.webp.
 */
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'

const props = defineProps<{
  /** The tile's shorter side in px. */
  side: number
  /** False while something covers the home page. */
  running: boolean
}>()

const root = useTemplateRef<HTMLElement>('root')
const shade = useTemplateRef<HTMLElement>('shade')
const card = useTemplateRef<HTMLElement>('card')
const body = useTemplateRef<HTMLElement>('body')
const who = useTemplateRef<HTMLElement>('who')
const due = useTemplateRef<HTMLElement>('due')
const cta = useTemplateRef<HTMLElement>('cta')
const send = useTemplateRef<HTMLElement>('send')
const sentEl = useTemplateRef<HTMLElement>('sentEl')
const got = useTemplateRef<HTMLElement>('got')
const icon = useTemplateRef<HTMLElement>('icon')
const mark = useTemplateRef<HTMLElement>('mark')
const check = useTemplateRef<HTMLElement>('check')
const badge = useTemplateRef<HTMLElement>('badge')
const pointer = useTemplateRef<SVGElement>('pointer')

/* ---- the story, in seconds ---- */
/** The notification has landed and the pointer is not here yet: where the tile rests. */
const REST = 0.55
const TOUCH = 1.14
const OPEN = 1.3
const SEND = 2.5
const PAID = 3.55
const CLOSE = 5
const LOOP = 6
/** Shown when the visitor asks for less motion: the card open, before the reminder goes out. */
const STILL = 2.3

/* ---- sizes: card margin, icon in the card, icon on its own, card, height of the paid bar ---- */
const PAD = 30
const SMALL = 104
const BIG = 196
const CARD_W = 474
const CARD_H = 412
const BAR_H = SMALL + 2 * PAD

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const colour = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, i) => Math.round(mix(v, b[i]!, k))).join(' ')})`
const NAVY = [15, 48, 66]
const SLATE = [71, 95, 112]
const GREEN = [21, 128, 61]

function draw(t: number) {
  /** Starts softly, moves fast, settles slowly, never overshoots. */
  const glide = (from: number, z: number) => {
    const x = z * (t - from)
    return x <= 0 ? 0 : 1 - Math.exp(-x) * (1 + x + x ** 2 / 2)
  }
  const fade = (from: number, d: number) => {
    const x = clamp((t - from) / d)
    return x * x * (3 - 2 * x)
  }
  const press = (from: number) => Math.sin(Math.PI * clamp((t - from) / 0.32)) ** 2
  const pop = (from: number, d: number) => {
    const x = clamp((t - from) / d) - 1
    return x <= -1 ? 0 : 1 + 2.2 * x ** 3 + 1.2 * x ** 2
  }
  const put = (el: HTMLElement | null, x: number, y: number, opacity: number, scale = 1) => {
    if (!el) return
    el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    el.style.opacity = String(opacity)
  }
  if (!card.value || !shade.value || !body.value || !icon.value || !badge.value || !pointer.value)
    return

  // The card is measured from the icon: the same margin on every side, plus room for text to the
  // right and below. That room folds away first, so an even frame is left to thin out around the icon.
  const o = glide(OPEN, 14) - glide(CLOSE + 0.26, 14)
  const s = mix(BIG, SMALL, o)
  const pad = mix(-6, PAD, o)
  const right = (CARD_W - BAR_H) * (glide(OPEN + 0.08, 13) - glide(CLOSE, 19))
  const below = (CARD_H - BAR_H) * (glide(OPEN + 0.08, 13) - glide(PAID, 12))
  const w = s + 2 * pad + right
  const h = s + 2 * pad + below
  const x0 = (CARD_W - w) / 2
  const y0 = (CARD_H - h) / 2
  const radius = (48 * s) / BIG + pad
  card.value.style.clipPath = `inset(${y0}px ${x0}px round ${radius}px)`
  body.value.style.transform = `translate(${x0}px, ${y0}px)`
  // an empty box that only casts the shadow, since the clip would cut the card's own
  shade.value.style.width = `${w}px`
  shade.value.style.height = `${h}px`
  shade.value.style.borderRadius = `${radius}px`

  const paid = fade(PAID + 0.02, 0.28) * (1 - fade(CLOSE + 0.2, 0.25))
  const k = (s / BIG) * (1 - 0.05 * press(TOUCH))
  icon.value.style.transform = `translate(-50%, -50%) translate(${-right / 2}px, ${-below / 2}px) scale(${k})`
  icon.value.style.background = colour(NAVY, GREEN, paid)
  mark.value!.style.opacity = String(1 - paid)
  check.value!.style.opacity = String(paid)
  badge.value.style.transform = `translate(84px, -84px) scale(${pop(0.15, 0.4) * (1 - fade(OPEN - 0.05, 0.2))})`

  const beside = pad + s + 20
  const off = 1 - fade(PAID, 0.18)
  const rise = (from: number) => 12 * (1 - glide(from, 13))
  const sent = fade(SEND + 0.14, 0.2)
  put(who.value, beside, PAD + 14 + rise(OPEN + 0.1), fade(OPEN + 0.13, 0.24) * off)
  put(due.value, PAD + 2, BAR_H - 4 + rise(OPEN + 0.14), fade(OPEN + 0.17, 0.24) * off)
  put(
    cta.value,
    PAD,
    CARD_H - PAD - 80 + rise(OPEN + 0.18),
    fade(OPEN + 0.21, 0.24) * off,
    1 - 0.03 * press(SEND),
  )
  cta.value!.style.background = colour(NAVY, SLATE, sent)
  send.value!.style.opacity = String(1 - sent)
  sentEl.value!.style.opacity = String(sent)
  put(
    got.value,
    beside,
    PAD + 3 + rise(PAID + 0.12),
    fade(PAID + 0.14, 0.24) * (1 - fade(CLOSE - 0.08, 0.16)),
  )

  // the pointer: in to the icon, down to the button, and away
  const a = glide(REST, 10)
  const b = glide(1.75, 9)
  const c = glide(SEND + 0.25, 8)
  const px = 200 - 166 * a + 62 * b + 60 * c
  const py = 200 - 170 * a + 104 * b + 90 * c
  pointer.value.style.transform = `translate(${px}px, ${py}px) scale(${1 - 0.1 * (press(TOUCH) + press(SEND))})`
  pointer.value.style.opacity = String(fade(REST, 0.2) * (1 - fade(SEND + 0.28, 0.28)))
}

/* ---- playing ---- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(hover: none)')
let wanted = false
let raf = 0
let last = 0
let time = REST
function tick(now: number) {
  raf = 0
  if (props.running) {
    const before = time
    time += last ? Math.min(0.05, (now - last) / 1000) : 0
    if (time >= LOOP) time -= LOOP
    // back at rest with nobody asking for more: stop here
    if (!wanted && before < REST && time >= REST) {
      time = REST
      draw(time)
      return
    }
    draw(time)
  }
  last = now
  raf = requestAnimationFrame(tick)
}
function play() {
  if (raf || reduce.matches) return
  last = 0
  raf = requestAnimationFrame(tick)
}
function start() {
  wanted = true
  play()
}
function stop() {
  wanted = false
}
function rest() {
  cancelAnimationFrame(raf)
  raf = 0
  time = REST
  draw(reduce.matches ? STILL : REST)
}
const sight = new IntersectionObserver(
  (es) => {
    if (touch.matches && es.at(-1)!.isIntersecting) play()
  },
  { threshold: 0.7 },
)
let tile: HTMLElement | null = null
onMounted(() => {
  rest()
  tile = root.value!.closest<HTMLElement>('.tile')
  tile?.addEventListener('mouseenter', start)
  tile?.addEventListener('mouseleave', stop)
  tile?.addEventListener('focus', start)
  tile?.addEventListener('blur', stop)
  sight.observe(root.value!)
  reduce.addEventListener('change', rest)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  tile?.removeEventListener('mouseenter', start)
  tile?.removeEventListener('mouseleave', stop)
  tile?.removeEventListener('focus', start)
  tile?.removeEventListener('blur', stop)
  sight.disconnect()
  reduce.removeEventListener('change', rest)
})
</script>

<template>
  <span ref="root" class="ninox" aria-hidden="true">
    <span class="mid" :style="{ transform: `scale(${side / 544})` }">
      <span ref="shade" class="shade"></span>
      <span ref="card" class="card">
        <span ref="body" class="body">
          <span ref="who" class="lay who"><b>Highland Park</b><i>14 days overdue</i></span>
          <span ref="due" class="lay due">Total balance due<b>$1,850.00</b></span>
          <span ref="cta" class="lay cta">
            <span ref="send"
              ><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7Z" /></svg>Send
              reminder</span
            >
            <span ref="sentEl"
              ><svg viewBox="0 0 24 24" class="bold"><path d="M20 6 9 17l-5-5" /></svg>Reminder
              sent</span
            >
          </span>
          <span ref="got" class="lay got"><b>+$1,850.00</b><i>Highland Park paid</i></span>
        </span>
      </span>
      <span ref="icon" class="icon">
        <span ref="mark">n.</span>
        <span ref="check"
          ><svg viewBox="0 0 24 24" class="bold"><path d="M20 6 9 17l-5-5" /></svg
        ></span>
      </span>
      <span ref="badge" class="badge">1</span>
      <svg ref="pointer" class="pointer" viewBox="0 0 24 24">
        <path d="M5 2l14 11-6.5.8L9 20z" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
.ninox {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #4f8db0;
  font-family: 'Plus Jakarta Sans Variable', sans-serif;
  letter-spacing: -0.01em;
  color: #0f172a;
}
/* a point in the middle of the tile that everything is placed from */
.mid {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
}
.mid * {
  box-sizing: border-box;
}
i {
  font-style: normal;
}
svg {
  display: block;
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.bold {
  stroke-width: 3;
}
.shade {
  position: absolute;
  transform: translate(-50%, -50%);
  box-shadow: 0 24px 50px rgb(8 30 46 / 28%);
}
.card {
  position: absolute;
  left: -237px;
  top: -206px;
  width: 474px;
  height: 412px;
  background: #fff;
}
.body {
  position: absolute;
  inset: 0;
}
.lay {
  position: absolute;
  left: 0;
  top: 0;
  white-space: nowrap;
}
.lay b,
.lay i {
  display: block;
}
.who b {
  font-size: 33px;
  line-height: 42px;
  font-weight: 700;
  letter-spacing: -0.03em;
}
.who i {
  font-size: 25px;
  line-height: 34px;
  font-weight: 500;
  color: #991b1b;
}
.due {
  font-size: 25px;
  line-height: 32px;
  font-weight: 500;
  color: #475569;
}
.due b {
  font-size: 66px;
  line-height: 74px;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: #0f172a;
}
.cta {
  width: 414px;
  height: 80px;
  border-radius: 12px;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
}
.cta span {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.got b {
  font-size: 54px;
  line-height: 62px;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: #166534;
}
.got i {
  font-size: 27px;
  line-height: 36px;
  font-weight: 500;
  color: #475569;
}
.icon {
  position: absolute;
  display: grid;
  width: 196px;
  height: 196px;
  border-radius: 48px;
  font-size: 118px;
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.05em;
  color: #fff;
}
.icon span {
  grid-area: 1 / 1;
  display: grid;
  place-items: center;
}
.icon svg {
  width: 110px;
  height: 110px;
}
.badge {
  position: absolute;
  left: -41px;
  top: -41px;
  display: grid;
  place-items: center;
  width: 82px;
  height: 82px;
  border: 6px solid #4f8db0;
  border-radius: 50%;
  background: #b91c1c;
  font-size: 46px;
  line-height: 1.2;
  font-weight: 700;
  color: #fff;
}
.pointer {
  position: absolute;
  left: 0;
  top: 0;
  width: 44px;
  height: 44px;
  fill: #0f172a;
  stroke: #fff;
  stroke-width: 1.6;
  transform-origin: 20% 10%;
  filter: drop-shadow(0 3px 4px rgb(0 0 0 / 30%));
}
</style>
