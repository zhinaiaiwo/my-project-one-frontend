import './assets/main.css'
import locale from 'element-plus/dist/locale/zh-cn.js'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createPersistedState } from 'pinia-persistedstate-plugin'

import App from './App.vue'
import router from '@/router'

import ElementPlus from 'element-plus'  // 导入element-plus
import 'element-plus/dist/index.css'    // 导入element-plus的样式


const pinia = createPinia()

const app = createApp(App)

pinia.use(createPersistedState())
app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale })

app.mount('#app')
