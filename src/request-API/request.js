import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'
import pinia from '@/stores'
import { UseTokenStores } from '@/stores/tokenSrores'
import { useInfoStores } from '@/stores/UserInfoStores'

const request = axios.create({
    baseURL: '/api',
    timeout: 15000,
    withCredentials: true,
})

const getTokenStore = () => UseTokenStores(pinia)
const getUserStore = () => useInfoStores(pinia)

/* ------------------------------ 登录态工具 ------------------------------ */

const clearLoginState = () => {
    getTokenStore().clearTokens()
    getUserStore().removeInfo()
}

const redirectToLogin = () => {
    const path = router.currentRoute.value.path
    const target = path.startsWith('/admin') ? '/admin-login' : '/login'
    if (path !== target) {
        router.replace(target)
    }
}

/* ------------------------------ token 刷新 ------------------------------ */

let refreshPromise = null

const refreshAccessToken = async () => {
    const tokenStore = getTokenStore()
    if (!tokenStore.refreshToken) {
        throw new Error('没有 refresh token')
    }

    // refresh 接口使用裸 axios，避免再次进入本拦截器
    const response = await axios.post('/api/user/refresh', {
        refreshToken: tokenStore.refreshToken,
    })
    const body = response.data
    if (body?.code !== 200 || !body.data?.accessToken) {
        throw new Error(body?.message || '刷新登录状态失败')
    }

    tokenStore.setTokens(body.data.accessToken, body.data.refreshToken)
    if (body.data.id) {
        getUserStore().setInfo({
            id: body.data.id,
            username: body.data.username,
            avatar: body.data.avatar,
            type: body.data.type,
        })
    }
    return body.data.accessToken
}

/**
 * accessToken 过期时自动用 refreshToken 换新 token 并重放原请求。
 * 刷新失败则清理登录态并跳转登录页。
 */
const handleUnauthorized = (config) => {
    const url = config?.url || ''
    if (url.includes('/user/login') || url.includes('/user/refresh') || config?._retried) {
        clearLoginState()
        redirectToLogin()
        return Promise.reject(new Error('登录已过期'))
    }

    if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null
        })
    }

    return refreshPromise
        .then((newToken) => {
            const retryConfig = { ...config, _retried: true }
            retryConfig.headers = {
                ...(config.headers || {}),
                Authorization: `Bearer ${newToken}`,
            }
            return request(retryConfig)
        })
        .catch((error) => {
            clearLoginState()
            ElMessage.error('登录已过期，请重新登录')
            redirectToLogin()
            return Promise.reject(error)
        })
}

/* ------------------------------ 请求拦截 ------------------------------ */

request.interceptors.request.use((config) => {
    const tokenStore = getTokenStore()
    if (tokenStore.accessToken) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${tokenStore.accessToken}`
    }
    return config
})

/* ------------------------------ 响应拦截 ------------------------------ */

request.interceptors.response.use(
    (res) => {
        const { code, message, data } = res.data || {}

        // 业务成功：直接剥离外衣返回核心数据
        if (code === 200) {
            return data
        }

        // 业务 401：尝试刷新 token / 重新登录
        if (code === 401) {
            return handleUnauthorized(res.config)
        }

        if (code === 403) {
            ElMessage.error(message || '没有权限执行该操作')
            return Promise.reject(res.data)
        }

        ElMessage.error(message || '请求失败')
        return Promise.reject(res.data)
    },
    (err) => {
        // HTTP 401
        if (err.response?.status === 401) {
            return handleUnauthorized(err.config)
        }

        const errorMessage = err.response?.data?.message || err.message || '网络请求异常'
        ElMessage.error(errorMessage)
        return Promise.reject(err)
    }
)

export default request
