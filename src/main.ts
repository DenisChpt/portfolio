import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import i18n, { initLocale } from './i18n'
import './style.css'

const app = createApp(App).use(i18n).use(router)

initLocale().then(() => app.mount('#app'))
