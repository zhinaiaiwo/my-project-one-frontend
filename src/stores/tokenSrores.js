// 后续更改为后端直接修改 Cookie，就可以弃用 token 了

import { ref } from "vue";
import { defineStore } from "pinia"

export const UseTokenStores = defineStore("token", () => {

    const token = ref('')

    const setToken = (NewTken) => {
        token.value = NewTken
    }

    const RemoveToken = () => {
        token.value = ''
    }

    return {
        token, setToken, RemoveToken
    }
}, {
    persist: true,
})

// 临时用，可能不用