import '@fontsource/hanken-grotesk/latin-400.css'
import '@fontsource/hanken-grotesk/latin-500.css'
import '@fontsource/hanken-grotesk/latin-700.css'
import '@fontsource/hanken-grotesk/latin-800.css'
import './styles/swiss.css'
import './styles/cursors.css'

import { createApp } from 'vue'
import { installMoves } from './swiss/moves'
import App from './App.vue'
import router from './router'

const app = createApp(App)
installMoves(router)
app.use(router)
// text heights are measured for the layout, so wait (briefly) for the font first
const fonts = ['400', '500', '700', '800'].map((w) =>
  document.fonts?.load(`${w} 16px "Hanken Grotesk"`),
)
Promise.all([
  router.isReady(),
  Promise.race([Promise.all(fonts), new Promise((r) => setTimeout(r, 1500))]),
]).then(() => app.mount('#app'))
