import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 当前登录用户信息。
 * id / username / avatar / type（user | admin）
 */
export const useInfoStores = defineStore('userInfo', () => {

    const emptyInfo = () => ({
        id: null,
        username: '',
        avatar: '',
        type: '',
    })

    const useInfo = ref(emptyInfo())

    const setInfo = (info) => {
        if (!info) {
            return
        }
        useInfo.value = { ...useInfo.value, ...info }
    }

    const removeInfo = () => {
        useInfo.value = emptyInfo()
    }

    return {
        useInfo,
        setInfo,
        removeInfo,
    }
}, {
    persist: true,
})
