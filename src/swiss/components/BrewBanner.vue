<script setup lang="ts">
/**
 * Brew's banner: the kettle pours the logo. The four letters start empty, fill with coffee from the
 * bottom up, and stay as the wordmark while the cup on top winks. Then they drain and it starts over.
 * It opens on the finished logo, which is also what people see with motion turned off.
 * Letters are Corben Bold, the cup and kettle are the Figma vectors.
 */
import { computed } from 'vue'
import { playing } from '../playback'

const props = defineProps<{ w: number; h: number; alt?: string; active: boolean }>()

/** Drawn on 1108 x 666, the desktop banner. Taller slots get more orange above and below. */
const W = 1108
const box = computed(() => {
  const h = (W * props.h) / props.w
  return `0 ${(666 - h) / 2} ${W} ${h}`
})

/** 1000 units to the em, baseline at 0. */
const BREW =
  'M508 -438Q530 -438 543 -446Q557 -454 564 -469Q571 -484 574 -506Q576 -528 576 -555Q576 -584 573 -608Q569 -632 559 -648Q549 -665 533 -673Q516 -682 490 -682Q470 -682 458 -675Q447 -667 441 -655Q436 -642 435 -625Q434 -609 434 -591V-443Q437 -441 445 -440Q453 -439 467 -439Q482 -438 508 -438ZM508 -357Q482 -357 467 -356Q453 -355 445 -354Q437 -353 434 -352V-204Q434 -186 435 -169Q436 -153 441 -140Q447 -128 458 -120Q470 -113 490 -113Q516 -113 533 -122Q549 -130 559 -147Q569 -163 573 -187Q576 -210 576 -240Q576 -268 574 -289Q571 -311 564 -326Q557 -341 543 -349Q530 -357 508 -357ZM266 0Q208 0 164 -7Q119 -13 89 -27Q58 -41 42 -63Q26 -85 26 -115Q26 -127 32 -132Q38 -137 47 -140Q55 -143 65 -145Q75 -147 84 -154Q92 -160 98 -171Q104 -183 104 -205V-573Q104 -595 98 -607Q92 -619 84 -625Q75 -631 65 -633Q55 -636 47 -638Q38 -641 32 -646Q26 -651 26 -663Q26 -693 42 -715Q58 -737 89 -751Q119 -765 164 -771Q208 -778 266 -778H526Q608 -778 666 -769Q725 -761 764 -746Q804 -731 827 -711Q851 -691 864 -668Q876 -645 880 -620Q883 -595 883 -570Q883 -541 876 -519Q869 -497 856 -480Q843 -464 826 -452Q810 -441 791 -433Q772 -426 752 -422Q732 -418 713 -417Q748 -415 782 -404Q817 -394 844 -372Q872 -350 889 -313Q906 -277 906 -222Q906 -192 898 -164Q890 -135 870 -111Q851 -86 820 -66Q788 -45 742 -31Q695 -16 633 -8Q570 0 488 0ZM1317 -188Q1317 -168 1322 -157Q1328 -146 1336 -140Q1344 -134 1353 -132Q1362 -130 1370 -127Q1378 -125 1384 -120Q1389 -116 1389 -105Q1389 -49 1332 -25Q1274 0 1165 0Q1112 0 1072 -6Q1031 -12 1003 -25Q976 -38 961 -57Q947 -77 947 -105Q947 -116 952 -120Q958 -125 965 -127Q973 -130 982 -132Q992 -134 1000 -139Q1007 -145 1013 -156Q1018 -166 1018 -186V-447Q1018 -466 1013 -477Q1007 -488 1000 -493Q992 -499 982 -501Q973 -503 965 -505Q958 -508 952 -512Q947 -517 947 -528Q947 -556 961 -575Q976 -595 1003 -608Q1031 -621 1072 -627Q1112 -633 1165 -633Q1213 -633 1242 -623Q1271 -614 1288 -595Q1302 -604 1316 -612Q1331 -620 1348 -626Q1364 -632 1384 -636Q1403 -639 1427 -639Q1456 -639 1483 -633Q1510 -627 1531 -613Q1552 -599 1565 -577Q1577 -555 1577 -522Q1577 -500 1570 -480Q1562 -459 1548 -444Q1534 -428 1512 -418Q1490 -408 1462 -408Q1434 -408 1417 -417Q1401 -425 1393 -437Q1384 -449 1380 -464Q1375 -478 1371 -490Q1366 -502 1359 -511Q1351 -519 1336 -519Q1321 -519 1316 -515Q1311 -512 1311 -505Q1311 -496 1314 -482Q1318 -469 1318 -449ZM1979 -522Q1964 -522 1950 -515Q1937 -508 1927 -493Q1917 -479 1911 -456Q1905 -433 1905 -402H2061Q2061 -436 2056 -459Q2050 -482 2040 -496Q2030 -510 2014 -516Q1999 -522 1979 -522ZM1943 -647Q2009 -647 2061 -627Q2114 -608 2151 -574Q2188 -540 2207 -493Q2227 -447 2227 -394Q2227 -372 2221 -360Q2215 -348 2204 -342Q2192 -336 2176 -334Q2159 -333 2138 -333H1903Q1903 -279 1914 -246Q1925 -212 1945 -194Q1964 -175 1992 -169Q2019 -162 2052 -162Q2070 -162 2089 -166Q2107 -169 2125 -174Q2142 -180 2157 -186Q2171 -191 2181 -197Q2189 -201 2196 -201Q2208 -201 2214 -192Q2220 -182 2220 -170Q2220 -167 2220 -163Q2219 -160 2218 -156Q2204 -120 2179 -89Q2155 -59 2120 -36Q2085 -13 2039 0Q1993 12 1936 12Q1881 12 1836 -1Q1791 -14 1755 -37Q1718 -60 1691 -91Q1664 -123 1646 -159Q1627 -196 1618 -237Q1609 -277 1609 -318Q1609 -359 1619 -400Q1628 -441 1646 -478Q1665 -514 1693 -545Q1721 -576 1758 -599Q1795 -622 1841 -634Q1888 -647 1943 -647ZM3273 -548Q3273 -540 3268 -534Q3263 -527 3254 -521Q3246 -516 3236 -510Q3226 -504 3216 -499Q3206 -493 3198 -486Q3190 -480 3186 -472L2936 -4Q2933 1 2927 5Q2922 8 2916 8Q2905 8 2898 -4L2765 -237L2625 -4Q2622 1 2616 5Q2610 8 2604 8Q2593 8 2587 -4L2341 -444Q2331 -462 2318 -475Q2306 -487 2293 -495Q2281 -503 2270 -509Q2258 -514 2250 -520Q2241 -525 2235 -531Q2230 -537 2230 -547Q2230 -574 2246 -591Q2262 -608 2292 -617Q2323 -626 2367 -630Q2412 -633 2469 -633Q2486 -633 2508 -631Q2531 -630 2555 -626Q2579 -623 2602 -617Q2625 -611 2643 -601Q2661 -592 2672 -578Q2684 -565 2684 -547Q2684 -531 2677 -523Q2670 -515 2662 -510Q2654 -504 2648 -500Q2641 -495 2641 -486Q2641 -480 2645 -472L2708 -338L2771 -472Q2773 -476 2773 -479Q2773 -488 2764 -495Q2755 -501 2745 -508Q2734 -516 2726 -525Q2717 -534 2717 -548Q2717 -575 2725 -592Q2734 -608 2751 -617Q2769 -626 2795 -630Q2822 -633 2858 -633Q2886 -633 2907 -629Q2929 -625 2944 -616Q2958 -606 2966 -590Q2974 -573 2974 -547Q2957 -533 2944 -520Q2933 -509 2923 -497Q2914 -485 2914 -477Q2914 -474 2915 -472L2991 -338L3060 -472Q3062 -476 3062 -479Q3062 -488 3053 -494Q3044 -500 3034 -508Q3023 -515 3015 -524Q3006 -533 3006 -547Q3006 -572 3015 -589Q3024 -606 3043 -615Q3061 -625 3088 -629Q3116 -633 3152 -633Q3177 -633 3198 -630Q3220 -628 3236 -619Q3252 -611 3262 -594Q3272 -577 3273 -548Z'
</script>

<template>
  <svg
    class="pour"
    :class="{ rest: !playing || !active }"
    :viewBox="box"
    role="img"
    :aria-label="alt"
  >
    <clipPath id="brew-word">
      <path transform="translate(47.9 590) scale(0.3068)" :d="BREW" />
    </clipPath>
    <g clip-path="url(#brew-word)">
      <rect class="cream" y="330" :width="W" height="280" />
      <g class="level">
        <path
          class="wave ink"
          d="M-277 350q69 -14 138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0t138.5 0V640H-277Z"
        />
      </g>
    </g>
    <path class="line" transform="translate(47.9 590) scale(0.3068)" :d="BREW" />

    <path class="stream" d="M589.3 199.7C602 204.3 616 212 616 236V580" pathLength="1" />
    <g class="kettle">
      <g class="tilt" stroke-width="4.1">
        <path
          class="line"
          d="M16.1 41.900C5.2 44.6 0.6 51.9 2.4 63.800C5.2 71.1 10.7 73.8 18.9 72"
        />
        <path
          class="line"
          d="M112 58.300C122.9 58.3 128.7 53 130.1 37.600C131.5 22.2 144.7 23.1 144.7 23.1"
        />
        <rect class="line cream" x="13.4" y="25.5" width="104" height="52" rx="11" />
        <rect class="line cream" x="49" y="11.8" width="32.9" height="13.7" rx="5.5" />
        <circle class="ink" cx="65.4" cy="4.9" r="4.9" />
        <ellipse class="ink" cx="46.3" cy="44.6" rx="4.4" ry="6" />
        <ellipse class="ink" cx="84.6" cy="44.6" rx="4.4" ry="6" />
        <path class="line" d="M54.5 61.100C61.8 67.4 69.1 67.4 76.4 61.1" />
        <circle class="cheek" cx="33.9" cy="58.3" r="5.5" />
        <circle class="cheek" cx="96.9" cy="58.3" r="5.5" />
      </g>
    </g>

    <g transform="translate(746.5 192) scale(1.9)">
      <g class="cup" stroke-width="3">
        <g class="line" stroke-width="2.6">
          <path
            class="steam"
            d="M13.7 31.100C9.7 27.1 9.7 23.1 13.7 19.100C17.7 15.1 17.7 11.1 13.7 7.1"
          />
          <path
            class="steam"
            d="M29.8 25.300C25.8 21.3 25.8 17.3 29.8 13.300C33.8 9.3 33.8 5.3 29.8 1.3"
          />
          <path
            class="steam"
            d="M45.7 31.100C41.7 27.1 41.7 23.1 45.7 19.100C49.7 15.1 49.7 11.1 45.7 7.1"
          />
        </g>
        <path class="line" d="M57.5 51.400H62.500A12 12 0 0 1 62.5 75.400H57.5" />
        <path
          class="line cream"
          d="M1.5 41.400H57.500V75.400A20 20 0 0 1 37.5 95.400H21.500A20 20 0 0 1 1.5 75.400Z"
        />
        <ellipse class="line ink" cx="29.5" cy="41.4" rx="28" ry="6" />
        <path class="line" d="M20.5 77.400C26.5 82.7 32.5 82.7 38.5 77.4" />
        <path class="wink line" d="M12.3 65.400C15.8 60.2 19.2 60.2 22.7 65.4" />
        <ellipse class="eye left ink" cx="17.5" cy="63.4" rx="3.2" ry="4.4" />
        <ellipse class="eye ink" cx="41.5" cy="63.4" rx="3.2" ry="4.4" />
        <circle class="cheek" cx="10.5" cy="75.4" r="4.5" />
        <circle class="cheek" cx="48.5" cy="75.4" r="4.5" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.pour {
  display: block;
  width: 100%;
  height: 100%;
  background: #ec5d3d;
}
.line {
  fill: none;
  stroke: #16130f;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.pour > .line {
  stroke-width: 16;
}
.cream {
  fill: #fdfbef;
}
.ink {
  fill: #16130f;
}
.cheek {
  fill: #ec5d3d;
}
.stream {
  fill: none;
  stroke: #16130f;
  stroke-width: 8.6;
  stroke-dasharray: 1 1;
  stroke-dashoffset: -1;
}

/* One loop is 14 seconds and starts at 9, on the finished logo. Written out in full: the build
   turns an `animation` shorthand without a name into `none`. */
.level,
.stream,
.kettle,
.tilt,
.cup,
.wink,
.eye {
  animation-duration: 14s;
  animation-delay: -9s;
  animation-iteration-count: infinite;
}
.level {
  transform: translateY(-20px);
  animation-name: level;
}
.stream {
  animation-name: stream;
  animation-timing-function: linear;
}
.kettle {
  transform: translate(286px, -420px) scale(2.1);
  animation-name: kettle;
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
.tilt {
  transform-box: fill-box;
  transform-origin: center;
  animation-name: tilt;
}
.cup {
  transform-origin: 29.5px 97px;
  animation-name: cup;
}
.eye {
  transform-box: fill-box;
  transform-origin: center;
  animation-name: blink;
}
.eye.left {
  animation-name: eye-out;
  animation-timing-function: step-end;
}
.wink {
  opacity: 0;
  animation-name: wink;
  animation-timing-function: step-end;
}
.wave {
  animation: wave 2.4s linear infinite;
}
.steam {
  animation: steam 4s ease-in-out infinite;
}
.steam:nth-child(2) {
  animation-delay: -1.3s;
}
.steam:nth-child(3) {
  animation-delay: -2.6s;
}
.rest,
.rest * {
  animation-play-state: paused;
}

@keyframes kettle {
  0%,
  54%,
  100% {
    transform: translate(286px, -420px) scale(2.1);
  }
  8%,
  46% {
    transform: translate(286px, 110px) scale(2.1);
  }
}
@keyframes tilt {
  0%,
  9%,
  45%,
  100% {
    transform: none;
  }
  13%,
  40% {
    transform: rotate(16deg);
  }
}
/* leaves the tilted spout as one line, falls inside the e, then the last of it lands */
@keyframes stream {
  0%,
  13% {
    stroke-dashoffset: 1;
  }
  15.5%,
  40% {
    stroke-dashoffset: 0;
  }
  42.5%,
  100% {
    stroke-dashoffset: -1;
  }
}
@keyframes level {
  0%,
  15% {
    transform: translateY(262px);
    animation-timing-function: linear;
  }
  42%,
  93% {
    transform: translateY(-20px);
    animation-timing-function: ease-in-out;
  }
  100% {
    transform: translateY(262px);
  }
}
@keyframes cup {
  0%,
  44%,
  52%,
  74%,
  84%,
  100% {
    transform: none;
  }
  47% {
    transform: translateY(-9px) rotate(-6deg);
  }
  50% {
    transform: rotate(3deg);
  }
  76%,
  82% {
    transform: rotate(-6deg);
  }
}
@keyframes blink {
  0%,
  25%,
  26.6%,
  100% {
    transform: none;
  }
  25.8% {
    transform: scaleY(0.1);
  }
}
@keyframes eye-out {
  0% {
    opacity: 1;
  }
  75% {
    opacity: 0;
  }
  83% {
    opacity: 1;
  }
}
@keyframes wink {
  0% {
    opacity: 0;
  }
  75% {
    opacity: 1;
  }
  83% {
    opacity: 0;
  }
}
@keyframes wave {
  to {
    transform: translateX(277px);
  }
}
@keyframes steam {
  0%,
  100% {
    transform: translateY(1.2px);
    opacity: 0.55;
  }
  50% {
    transform: translateY(-1.2px);
    opacity: 1;
  }
}
</style>
