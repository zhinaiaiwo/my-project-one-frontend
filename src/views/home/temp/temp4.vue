<script setup>
import { ref, onMounted } from 'vue'
import { test } from '@/request-API/temp.js'

const ahh = ref('')

const ah = async () => {
    try {
        // 调用 test() 接口
        // 这里的 res 就是你拦截器里 return 出来的纯净 data
        const res = await test()

        // 把后端返回的数据转为字符串显示在页面上
        ahh.value = JSON.stringify(res)
        console.log("请求成功：", res)
    } catch (error) {
        console.error("请求失败：", error)
    }
}

// 如果你想在页面一加载就发请求，可以用 onMounted
onMounted(() => {
    ah()
})
</script>

<template>

    {{ ahh }}
</template>