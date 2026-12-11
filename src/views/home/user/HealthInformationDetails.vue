<!-- 健康信息详情（趋势图） -->

<script setup>

import { ref, onMounted, shallowRef } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'

import { getHealthDataMonth } from '@/request-API/EnterHealth.js'
import { getFamilyUsersByUserId } from '@/request-API/familyRequest.js'
import { useInfoStores } from '@/stores/UserInfoStores.js'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent])

const useInfo = useInfoStores()

const members = ref([])
const selectedUserId = ref(useInfo.useInfo.id)
const loading = ref(false)
const hasData = ref(false)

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

const loadMembers = async () => {
    const self = { id: useInfo.useInfo.id, name: useInfo.useInfo.username || '自己' }
    try {
        const res = await getFamilyUsersByUserId(useInfo.useInfo.id)
        const others = (res || [])
            .filter(u => u.id !== useInfo.useInfo.id)
            .map(u => ({ id: u.id, name: u.name }))
        members.value = [self, ...others]
    } catch (e) {
        members.value = [self]
    }
}

const local = async () => {
    if (!selectedUserId.value) return
    loading.value = true
    try {
        const data = await getHealthDataMonth(selectedUserId.value) || []
        hasData.value = data.length > 0
        if (data.length === 0) {
            WeightValue.value = {}
            BloodPressureValue.value = {}
            BloodSugarValue.value = {}
            sleepTimeValue.value = {}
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

const onMemberChange = async () => {
    await local()
}

onMounted(async () => {
    await loadMembers()
    await local()
})

</script>

<template>
    <div class="dashboard" v-loading="loading">
        <div class="page-header">
            <span>查看成员：</span>
            <el-select v-model="selectedUserId" style="width: 220px" @change="onMemberChange">
                <el-option v-for="m in members" :key="m.id" :label="m.name" :value="m.id" />
            </el-select>
        </div>

        <el-empty v-if="!loading && !hasData" description="该成员暂无健康数据" />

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
        gap: 8px;
        margin-bottom: 16px;
        color: #606266;
    }
}
</style>
