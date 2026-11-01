<!-- 健康信息详情 -->

<script setup>

import { ref, onMounted, shallowRef } from 'vue'
import { use } from 'echarts/core'
import { ElMessage } from 'element-plus'
import { useInfoStores } from '@/stores/UserInfoStores.js'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { getHealthDataMonth } from '@/request-API/EnterHealth.js'

use([CanvasRenderer, LineChart, BarChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent])
// use([CanvasRenderer, LineChart, BarChart])

const useInfo = useInfoStores()

const WeightValue = shallowRef({})                       // 体重图
const BloodPressureValue = shallowRef({})                // 血压图
const BloodSugarValue = shallowRef({})        // 血糖图
const sleepTimeValue = shallowRef({})                    // 睡眠时长图

const BuildPicture = (title, xData, series) => ({
    // title: { text: title, left: 'center' },
    // tooltip: { trigger: 'axis' },
    // xAxis: { type: 'category', data: xData },
    // yAxis: { type: 'value' },
    // series

    title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 16, color: '#333' } // 稍微调一下标题字号
    },
    tooltip: {
        trigger: 'axis' // 鼠标悬浮显示当前数据的提示框
    },
    // 🌟 优化1：加上图例。如果 series 只有一条线，图例默认也会自动隐藏，不会突兀
    legend: {
        top: 'bottom', // 图例放在底部
        data: series.map(item => item.name), // 自动提取 series 里的 name
        selectedMode: false
    },
    // 🌟 优化2：控制图表绘图区域，防止标签被遮挡
    grid: {
        top: 50,      // 距离顶部，给 title 留空间
        bottom: 50,   // 距离底部，给 legend 和 x轴留空间
        left: '5%',
        right: '5%',
        containLabel: true // 确保坐标轴的标签不会溢出
    },
    xAxis: {
        type: 'category',
        data: xData,
        // boundaryGap: false // 让折线图从 Y 轴直接开始，不留下空隙，更好看
    },
    yAxis: {
        type: 'value',
        // scale: true // 🌟 优化3：Y轴不从 0 开始，根据数据自动缩放，折线波动更直观
    },
    series
})


// 模拟真实健康监测数据（一周）
const getMockData = async (userId) => {
    // return [
    //     { recordData: '10-01', Weight: 72.5, DiastolicPressure: 82, SystolicBloodPressure: 125, BloodSugar: 5.6, sleepTime: 7.2 },
    //     { recordData: '10-02', Weight: 72.1, DiastolicPressure: 80, SystolicBloodPressure: 122, BloodSugar: 5.4, sleepTime: 8.0 },
    //     { recordData: '10-03', Weight: 71.8, DiastolicPressure: 78, SystolicBloodPressure: 118, BloodSugar: 5.8, sleepTime: 6.5 },
    //     { recordData: '10-04', Weight: 72.0, DiastolicPressure: 85, SystolicBloodPressure: 130, BloodSugar: 6.1, sleepTime: 7.0 },
    //     { recordData: '10-05', Weight: 71.5, DiastolicPressure: 79, SystolicBloodPressure: 120, BloodSugar: 5.2, sleepTime: 7.8 },
    //     { recordData: '10-06', Weight: 71.2, DiastolicPressure: 81, SystolicBloodPressure: 124, BloodSugar: 5.5, sleepTime: 8.2 },
    //     { recordData: '10-07', Weight: 70.8, DiastolicPressure: 77, SystolicBloodPressure: 115, BloodSugar: 5.3, sleepTime: 7.5 },
    // ]
    console.log('userId = ', userId)

    // 模拟真实健康监测数据（一个月）
    try{
        console.log('开始获取健康监测数据')
        let re = await getHealthDataMonth(userId)
        console.log('数据获取如下')
        console.log('后端返回的健康监测数据 re = ', re)
        return re
    }catch(e) {
        ElMessage.error('获取健康监测数据失败，请稍后重试')
        return []
    }
}



const local = async () => {
    // 查询展示信息 InformationPicture => 去后端数据库查
    // const InformationPicture = await getInformationPicture(U.id)

    // todo 现在是只有自己的信息，后续需要更改
    const InformationPicture = { data: await getMockData(useInfo.useInfo.id) }

    console.log('后端返回的健康监测数据 InformationPicture = ', InformationPicture.data)

    if (!InformationPicture){
        return ElMessage.error('获取健康监测数据失败，请稍后重试')
    }

    const data = InformationPicture.data || []
    // const data = []
    const datas = data.map(d => d.recordData)

    WeightValue.value = BuildPicture('体重变化曲线', datas, [{ data: data.map(d => d.Weight), type: 'line', smooth: true, name: '体重(kg)' }])
    BloodPressureValue.value = BuildPicture('血压波动监测', datas, [{ data: data.map(d => d.DiastolicPressure), type: 'line', name: '舒张压(mmHg)' }, { data: data.map(d => d.SystolicBloodPressure), type: 'line', name: '收缩压(mmHg)' }])
    BloodSugarValue.value = BuildPicture('血糖监测', datas, [{ data: data.map(d => d.BloodSugar), type: 'line', name: '血糖浓度(mmol/L)' }])
    sleepTimeValue.value = BuildPicture('睡眠时长', datas, [{ data: data.map(d => d.sleepTime), type: 'line', name: '睡眠时长(h)' }])
}

onMounted(() => {
    local()
})

</script>

<template>
    <div class="dashboard">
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
}

/* .chart-box {
    height: 400px;
    width: 100%;
}

.chart {
    width: 100%;
    height: 100%;
} */
</style>