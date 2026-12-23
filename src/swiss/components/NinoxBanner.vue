<script setup lang="ts">
/**
 * Ninox's banner: one tap texts the invoice, the phone glides down and the paper invoice slides out
 * of it. Then the line steps aside and the name stays in the left corner.
 * Everything is placed in a scene 1000 units high, so it fits every shape of the banner.
 * The still version is public/projects/ninox/ninox-banner.webp.
 */
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import { computed, ref, watch } from 'vue'
import { playing } from '../playback'

const props = defineProps<{ w: number; h: number; alt?: string; active: boolean }>()

const run = computed(() => playing.value && props.active)
/** Until it has played once it shows its last scene, so people who ask for less motion see that. */
const started = ref(run.value)
watch(run, (on) => {
  if (on) started.value = true
})

const wide = computed(() => props.w / props.h > 1.5)
const scene = computed(() => ({
  width: `${(props.w / props.h) * 1000}px`,
  transform: `scale(${props.h / 1000})`,
  '--line': wide.value ? '126px' : '88px',
  '--name': wide.value ? '236px' : '184px',
  '--phone': wide.value ? '76.5%' : '75%',
}))
const LINES = ['Bill them', 'before you', 'start the van.']
const ROWS = [
  ['Service panel upgrade', '$1,200.00'],
  ['Labor, 6 h', '$510.00'],
  ['Materials', '$140.00'],
]
</script>

<template>
  <div class="banner" :class="{ paused: !run, still: !started }" role="img" :aria-label="alt">
    <div class="scene" :style="scene" aria-hidden="true">
      <p class="line">
        <span v-for="(l, i) in LINES" :key="l" :style="{ '--i': i }">{{ l }}</span>
      </p>
      <p class="name">ninox.</p>
      <div class="set">
        <div class="paper">
          <p class="from"><b>Vance Electric</b><span>#0001</span></p>
          <p class="to">To Highland Park</p>
          <p v-for="[what, price] in ROWS" :key="what" class="row">
            <span>{{ what }}</span
            ><b>{{ price }}</b>
          </p>
          <p class="total"><span>Due Sep 28</span><b>$1,850.00</b></p>
        </div>
        <div class="phone">
          <img src="/projects/ninox/ninox-banner-review.webp" alt="" />
          <img class="sent" src="/projects/ninox/ninox-banner-sent.webp" alt="" />
          <i class="tap" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.banner {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #0f3040;
  color: #fff;
  font-family: 'Plus Jakarta Sans Variable', sans-serif;
  --loop: 11s;
  --glide: cubic-bezier(0.3, 0, 0.1, 1);
}
.scene {
  position: absolute;
  left: 0;
  top: 0;
  height: 1000px;
  transform-origin: 0 0;
}
p {
  margin: 0;
}
.line,
.name {
  position: absolute;
  left: 88px;
  font-weight: 800;
  white-space: nowrap;
}
.line {
  bottom: 84px;
  font-size: var(--line);
  line-height: 1.03;
  letter-spacing: -0.03em;
}
.line span {
  display: block;
  opacity: 0;
  animation: line var(--loop) var(--glide) calc(var(--i) * 0.06s) infinite both;
}
.name {
  bottom: 84px;
  margin-left: -0.05em;
  font-size: var(--name);
  line-height: 0.92;
  letter-spacing: -0.045em;
  animation: name var(--loop) var(--glide) infinite both;
}
.set {
  position: absolute;
  left: var(--phone);
  top: 470px;
  transform: rotate(6deg);
}
.phone {
  position: absolute;
  left: -262px;
  top: -21px;
  width: 524px;
  animation: phone var(--loop) var(--glide) infinite both;
}
.phone img {
  display: block;
  width: 100%;
  height: auto;
}
.phone .sent {
  position: absolute;
  inset: 0;
  animation: sent var(--loop) linear infinite both;
}
.tap {
  position: absolute;
  left: 50%;
  top: 76.4%;
  width: 56px;
  height: 56px;
  margin: -28px;
  border-radius: 50%;
  background: rgb(150 172 184 / 60%);
  box-shadow: 0 0 0 2px rgb(255 255 255 / 80%);
  opacity: 0;
  animation: tap var(--loop) ease infinite both;
}
.paper {
  position: absolute;
  left: -202px;
  top: -378px;
  width: 404px;
  height: 700px;
  padding: 34px;
  background: #fff;
  color: #0f172a;
  font-size: 19px;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 18px 40px rgb(4 14 20 / 35%);
  animation: paper var(--loop) var(--glide) infinite both;
}
.paper p {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.paper b {
  font-weight: 700;
}
.paper .from {
  font-size: 26px;
}
.from span,
.paper .to {
  color: #5b6577;
}
.paper .to {
  margin: 8px 0 20px;
}
.paper .row {
  padding: 9px 0;
}
.paper .total {
  align-items: center;
  margin-top: 10px;
  padding-top: 14px;
  border-top: 2px solid #0f172a;
  font-size: 20px;
  font-weight: 600;
}
.total b {
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.paused * {
  animation-play-state: paused;
}
.still * {
  animation: none;
}

/* tap at 1.2 s, invoice out by 2.4 s, the name in at 4.6 s and there until the loop closes */
@keyframes phone {
  0%,
  12% {
    transform: translateY(-330px);
  }
  23%,
  95% {
    transform: none;
  }
  100% {
    transform: translateY(-330px);
  }
}
@keyframes paper {
  0%,
  12% {
    transform: translateY(80px);
  }
  25%,
  94% {
    transform: none;
  }
  99%,
  100% {
    transform: translateY(80px);
  }
}
@keyframes sent {
  0%,
  12% {
    opacity: 0;
  }
  14%,
  96% {
    opacity: 1;
  }
  99%,
  100% {
    opacity: 0;
  }
}
@keyframes tap {
  0%,
  7% {
    opacity: 0;
    transform: scale(1.25);
  }
  9% {
    opacity: 1;
    transform: scale(1.1);
  }
  11% {
    opacity: 1;
    transform: scale(0.85);
  }
  13%,
  100% {
    opacity: 0;
    transform: scale(1.1);
  }
}
@keyframes line {
  0% {
    opacity: 0;
    transform: translateY(26px);
  }
  6%,
  37% {
    opacity: 1;
    transform: none;
  }
  41%,
  100% {
    opacity: 0;
    transform: translateY(-26px);
  }
}
@keyframes name {
  0%,
  41% {
    opacity: 0;
    transform: translateY(40px);
  }
  48%,
  95% {
    opacity: 1;
    transform: none;
  }
  99%,
  100% {
    opacity: 0;
    transform: translateY(-26px);
  }
}
</style>
