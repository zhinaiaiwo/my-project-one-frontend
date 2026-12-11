<!-- 管理员查看某个用户的健康数据 -->

<script setup>

import { ref, onMounted, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { use } from 'echarts/core'
import { ElMessage } from 'element-plus'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'

import { getHealthDataMonth } from '@/request-API/EnterHealth.js'
import { getUserProFile } from '@/request-API/Account.js'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent])

const route = useRoute()
const router = useRouter()

const userId = Number(route.params.id)
const userName = ref('')
const loading = ref(false)

const WeightValue = shallowRef({})
const BloodPressureValue = shallowRef({})
const BloodSugarValue = shallowRef({})
const sleepTimeValue = shallowRef({})

const BuildPicture = (title, xData, series) => ({
    title: { text: title, left: 'center', textStyle: { fontSize: 16, color: '#333' } },
    tooltip: { trigger: 'axis' },
    legend: { top: 'bottom', data: series.map(item => item.name), selectedMode: false },
    grid: { top: 50, bottom: 50, left: '5%', right: '5%', containLabel: true },
    xAxis: { type: 'category', data: xData },
    yAxis: { type: 'value' },
    series,
})

const loadUser = async () => {
    try {
        const res = await getUserProFile(userId)
        userName.value = res.name
    } catch (e) {
        userName.value = `用户 ${userId}`
    }
}

const local = async () => {
    if (!userId || Number.isNaN(userId)) {
        ElMessage.error('用户参数不正确')
        return
    }
    loading.value = true
    try {
        const data = await getHealthDataMonth(userId) || []
        if (data.length === 0) {
            ElMessage.warning('该用户暂无健康数据')
            return
        }
        const datas = data.map(d => d.recordData)
        WeightValue.value = BuildPicture('体重变化曲线', datas,
            [{ data: data.map(d => d.Weight), type: 'line', smooth: true, name: '体重(kg)' }])
        BloodPressureValue.value = BuildPicture('血压波动监测', datas,
            [{ data: data.map(d => d.DiastolicPressure), type: 'line', name: '舒张压(mmHg)' },
            { data: data.map(d => d.SystolicBloodPressure), type: 'line', name: '收缩压(mmHg)' }])
        BloodSugarValue.value = BuildPicture('血糖监测', datas,
            [{ data: data.map(d => d.BloodSugar), type: 'line', name: '血糖浓度(mmol/L)' }])
        sleepTimeValue.value = BuildPicture('睡眠时长', datas,
            [{ data: data.map(d => d.sleepTime), type: 'line', name: '睡眠时长(h)' }])
    } catch (e) {
        console.log('获取健康数据失败', e)
    } finally {
        loading.value = false
    }
}

onMounted(async () => {
    await loadUser()
    await local()
})

</script>

<template>
    <div class="dashboard" v-loading="loading">
        <div class="page-header">
            <el-button @click="router.back()">返回</el-button>
            <h2>{{ userName || '用户' }}的健康数据（近 7 次）</h2>
        </div>

        <el-row :gutter="20">
            <el-col :span="12">
                <el-card><v-chart :option='WeightValue' style="height:400px" autoresize /></el-card>
            </el-col>

            <el-col :span="12">
                <el-card><v-chart :option='BloodPressureValue' style="height:400px" autoresize /></el-card>
            </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 20px;">
            <el-col :span="12">
                <el-card><v-chart :option='BloodSugarValue' style="height:400px" autoresize /></el-card>
            </el-col>

            <el-col :span="12">
                <el-card><v-chart :option='sleepTimeValue' style="height:400px" autoresize /></el-card>
            </el-col>
        </el-row>
    </div>
</template>

<style scoped>
.dashboard {
    padding: 20px;
    background-color: #f5f7fa;
    min-height: 100vh;

    .page-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 16px;

        h2 {
            margin: 0;
            font-size: 18px;
            color: #303133;
        }
    }
}
</style>
