// 页面之间传输数据，如果不用可选这 路由 push(path:'', query: <{需要传的数据[键名: 键值]}>)

import { ref } from "vue";
import { defineStore } from "pinia"

export const PageDataStores = defineStore("UpPageData", () => {

    const data = ref('')

    const setData = (NewData) => {
        token.value = NewData
    }

    const RemoveData = () => {
        token.value = ''
    }

    return {
        data, setData, RemoveData,
    }
}, {
    persist: true,
})