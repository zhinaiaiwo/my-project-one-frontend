import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 登录 token 存储（持久化到 localStorage）。
 * accessToken 用于请求头，refreshToken 用于 accessToken 过期后换取新 token。
 */
export const UseTokenStores = defineStore('token', () => {
    const accessToken = ref('')
    const refreshToken = ref('')
    const isLoggedIn = computed(() => !!accessToken.value)

    const setTokens = (access, refresh) => {
        accessToken.value = access || ''
        if (refresh !== undefined && refresh !== null && refresh !== '') {
            refreshToken.value = refresh
        }
    }

    const clearTokens = () => {
        accessToken.value = ''
        refreshToken.value = ''
    }

    return {
        accessToken,
        refreshToken,
        isLoggedIn,
        setTokens,
        clearTokens,
    }
}, {
    persist: true,
})
