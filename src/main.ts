import './style.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@fontsource/tasa-orbiter/latin-500.css'
import '@fontsource/tasa-orbiter/latin-600.css'
import '@fontsource/tasa-orbiter/latin-700.css'
import '@fontsource/tasa-orbiter/latin-800.css'

import App from './App.vue'
import router from './router'

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
