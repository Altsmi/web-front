import '@fontsource/archivo-black/latin-400.css'
import '@fontsource/archivo/latin-700.css'
import '@fontsource/courier-prime/latin-400.css'
import '@fontsource/courier-prime/latin-700.css'
import '@fontsource/caveat/latin-700.css'
import './styles/base.css'
import './styles/desk.css'
import './styles/desk-home.css'
import './styles/mobile.css'
import './styles/mobile-home.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
router.isReady().then(() => app.mount('#app'))
