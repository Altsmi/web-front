import './style.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/tasa-orbiter/latin-500.css'
import '@fontsource/tasa-orbiter/latin-600.css'
import '@fontsource/tasa-orbiter/latin-700.css'
import '@fontsource/tasa-orbiter/latin-800.css'

import { inview } from './directives/inview'
import App from './App.vue'
import { drag } from './directives/drag'
import { draw } from './directives/draw'
import { reveal } from './directives/reveal'
import { sketch } from './directives/sketch'
import router from './router'

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.directive('reveal', reveal)
app.directive('sketch', sketch)
app.directive('drag', drag)
app.directive('draw', draw)
app.directive('inview', inview)
// Wait for the first route (and the heading font) before showing anything.
// Mounting earlier shows the footer alone for a moment, then swaps pages.
const fontReady = Promise.race([
  document.fonts.load('800 1em "TASA Orbiter"'),
  new Promise((resolve) => setTimeout(resolve, 800)),
])
Promise.all([router.isReady(), fontReady]).then(() => app.mount('#app'))
