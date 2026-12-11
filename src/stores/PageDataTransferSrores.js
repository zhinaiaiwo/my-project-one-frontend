// 页面之间传输数据，优先使用路由 query；这个 store 作为替代方案保留。

import { ref } from "vue";
import { defineStore } from "pinia";

export const PageDataStores = defineStore("UpPageData", () => {

    const data = ref('')

    const setData = (NewData) => {
        data.value = NewData
    }

    const RemoveData = () => {
        data.value = ''
    }

    return {
        data, setData, RemoveData,
    }
}, {
    persist: true,
})
