import { createPinia } from 'pinia'

/** 全局唯一的 Pinia 实例，供 main.js、路由守卫、axios 拦截器共用。 */
const pinia = createPinia()

export default pinia
