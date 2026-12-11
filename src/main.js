import './assets/main.css'
import locale from 'element-plus/dist/locale/zh-cn.js'

import { createApp } from 'vue'
import { createPersistedState } from 'pinia-persistedstate-plugin'

import App from './App.vue'
import router from '@/router'
import pinia from '@/stores'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

const app = createApp(App)

pinia.use(createPersistedState())
app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale })

app.mount('#app')
