<script setup lang="ts">
import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { mailto, site } from '@/data/site'

/**
 * "Leave a note": on Send the card folds in half, slides into the envelope and the flap closes.
 * The site has no server, so it then opens the visitor's mail app with the note filled in.
 * After a few seconds everything plays back so another note can be written.
 */
const props = defineProps<{ active: boolean }>()

const form = reactive({ name: '', email: '', message: '' })
const st = reactive({
  fold: false,
  folded: false,
  unfold: false,
  inenv: false,
  flap: false,
  msg: false,
})
const instant = ref(false)
let timers: number[] = []
let resetT = 0

const busy = () => st.fold

async function resetNow() {
  timers.forEach(clearTimeout)
  timers = []
  instant.value = true
  Object.assign(st, {
    fold: false,
    folded: false,
    unfold: false,
    inenv: false,
    flap: false,
    msg: false,
  })
  Object.assign(form, { name: '', email: '', message: '' })
  await nextTick()
  void document.body.offsetWidth
  instant.value = false
}

function send() {
  if (busy()) return
  ;(document.activeElement as HTMLElement | null)?.blur()
  const body = `${form.message}\n\n${form.name}\n${form.email}`.trim()
  const at = (t: number, fn: () => void) => timers.push(window.setTimeout(fn, t))
  st.fold = true
  at(160, () => (st.folded = true))
  at(560, () => (st.inenv = true))
  at(1080, () => (st.flap = true))
  at(1400, () => {
    st.msg = true
    window.location.href = mailto(`Note from ${form.name || 'your portfolio'}`, body)
  })
  at(4600, () => (st.msg = false))
  at(4800, () => (st.flap = false))
  at(5220, () => (st.inenv = false))
  at(5800, () => (st.unfold = true))
  at(6250, () => {
    st.folded = st.unfold = false
    Object.assign(form, { name: '', email: '', message: '' })
  })
  at(6300, () => (st.fold = false))
}

// Leaving Contact mid-send: reset once the page has flipped out of view, not in front of you.
watch(
  () => props.active,
  (on) => {
    if (resetT) {
      window.clearTimeout(resetT)
      resetT = 0
      resetNow()
    }
    if (!on && busy()) {
      timers.forEach(clearTimeout)
      timers = []
      resetT = window.setTimeout(() => {
        resetT = 0
        resetNow()
      }, 1700)
    }
  },
)
onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  window.clearTimeout(resetT)
})
</script>

<template>
  <div class="mail" :class="{ instant }">
    <form
      class="card"
      :class="{ fold: st.fold, folded: st.folded, unfold: st.unfold, inenv: st.inenv }"
      @submit.prevent="send"
    >
      <h3>Leave a note</h3>
      <label for="n-name">Your name</label>
      <input id="n-name" v-model="form.name" autocomplete="name" required />
      <label for="n-email">Your email</label>
      <input id="n-email" v-model="form.email" type="email" autocomplete="email" required />
      <label for="n-msg">Message</label>
      <textarea id="n-msg" v-model="form.message" rows="2" required></textarea>
      <button class="btn" type="submit">Send note →</button>
    </form>
    <div class="envback"></div>
    <div class="flap" :class="{ closed: st.flap }"></div>
    <div class="env">
      <svg viewBox="0 0 500 240" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="kraft" width="256" height="256" patternUnits="userSpaceOnUse">
            <image href="/textures/kraft-soft.jpg" width="256" height="256" />
          </pattern>
        </defs>
        <path
          d="M0 6Q0 0 6 0L250 110L494 0Q500 0 500 6V234Q500 240 494 240H6Q0 240 0 234Z"
          fill="#C9A274"
        />
        <path
          d="M0 6Q0 0 6 0L250 110L494 0Q500 0 500 6V234Q500 240 494 240H6Q0 240 0 234Z"
          fill="url(#kraft)"
          style="mix-blend-mode: multiply"
          opacity=".6"
        />
      </svg>
      <div class="addr">
        To: {{ site.name }}<br /><span>{{ site.based }}</span>
      </div>
    </div>
    <p class="sentmsg" :class="{ on: st.msg }" role="status">
      in the envelope. thanks!<small>Your mail app opens with the note, ready to send.</small>
    </p>
  </div>
</template>
