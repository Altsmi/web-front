<script setup lang="ts">
import { nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { mailto, site } from '@/data/site'

/**
 * "Leave a note": on Send the card folds in half, slides into the envelope and the flap closes.
 * The note is sent by Web3Forms (free) to the email on your Web3Forms account. Set
 * VITE_WEB3FORMS_KEY (see .env.example). Without it, Send opens the visitor's mail app instead.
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

const KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined
const result = reactive({ ok: true, title: '', small: '' })
const honey = ref(false)

/** Sends the note through Web3Forms. Without a key, falls back to the visitor's mail app. */
async function deliver(): Promise<boolean> {
  const subject = `Portfolio note from ${form.name}`
  if (!KEY) {
    window.location.href = mailto(subject, `${form.message}\n\n${form.name}\n${form.email}`)
    return true
  }
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: KEY,
        subject,
        from_name: 'Portfolio',
        name: form.name,
        email: form.email,
        message: form.message,
        botcheck: honey.value,
      }),
    })
    const data = (await res.json()) as { success?: boolean }
    return res.ok && !!data.success
  } catch {
    return false
  }
}

function send() {
  if (busy()) return
  ;(document.activeElement as HTMLElement | null)?.blur()
  const sending = deliver()
  const at = (t: number, fn: () => void) => timers.push(window.setTimeout(fn, t))
  st.fold = true
  at(160, () => (st.folded = true))
  at(560, () => (st.inenv = true))
  at(1080, () => (st.flap = true))
  at(1400, async () => {
    const ok = await sending
    if (!st.fold) return // reset while waiting (left Contact)
    Object.assign(result, {
      ok,
      title: ok ? 'in the envelope. thanks!' : 'it didn’t go through.',
      small: ok
        ? KEY
          ? `I’ll reply to ${form.email}.`
          : 'Your mail app opens with the note, ready to send.'
        : `Try again, or email me at ${site.email}.`,
    })
    st.msg = true
    const back = (t: number, fn: () => void) => at(t - 1400, fn)
    back(ok ? 4600 : 5200, () => (st.msg = false))
    back(ok ? 4800 : 5400, () => (st.flap = false))
    back(ok ? 5220 : 5820, () => (st.inenv = false))
    back(ok ? 5800 : 6400, () => (st.unfold = true))
    back(ok ? 6250 : 6850, () => {
      st.folded = st.unfold = false
      if (ok) Object.assign(form, { name: '', email: '', message: '' })
    })
    back(ok ? 6300 : 6900, () => (st.fold = false))
  })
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
      <input
        v-model="honey"
        type="checkbox"
        name="botcheck"
        class="sr-only"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
      />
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
      {{ result.title }}<small>{{ result.small }}</small>
    </p>
  </div>
</template>
