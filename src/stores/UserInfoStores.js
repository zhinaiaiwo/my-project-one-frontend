import { defineStore } from "pinia"
import { ref } from "vue"

export const useInfoStores = defineStore("useInfo", () => {

    const useInfo = ref({
        id: 1,
        username: '',
        Avatar: ''
    })

    const setInfo = (info) => {
        useInfo.value = info
    }

    const removeInfo = () => {
        useInfo.value = ''
    }

    return {
        useInfo, setInfo, removeInfo
    }
}, {
    persist: true
})