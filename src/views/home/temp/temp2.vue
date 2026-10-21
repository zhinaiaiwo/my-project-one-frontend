
<!-- 健康信息详情 -->


<template>
    <div class="dashboard">
        <el-row :gutter="20">
            <!-- 图1：分组柱状图 -->
            <el-col :span="24">
                <el-card shadow="hover">
                    <template #header>
                        <span>数据对比统计</span>
                    </template>
                    <div class="chart-box">
                        <VChart class="chart" :option="barOption" autoresize />
                    </div>
                </el-card>
            </el-col>

            <!-- 图2：双折线图 -->
            <el-col :span="24" style="margin-top: 20px;">
                <el-card shadow="hover">
                    <template #header>
                        <span>趋势对比分析</span>
                    </template>
                    <div class="chart-box">
                        <VChart class="chart" :option="lineOption" autoresize />
                    </div>
                </el-card>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
// 引入柱状图和折线图
import { BarChart, LineChart } from 'echarts/charts'
import {
    TitleComponent,
    TooltipComponent,
    GridComponent,
    LegendComponent
} from 'echarts/components'

// 注册组件（如果之前的组件已经注册过，这里只需添加 BarChart 和 LineChart）
use([
    CanvasRenderer,
    BarChart,
    LineChart,
    TitleComponent,
    TooltipComponent,
    GridComponent,
    LegendComponent
])

// ================= 1. 分组柱状图配置 =================
const barOption = ref({
    tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' } // 鼠标悬浮显示阴影，更利于数据对比
    },
    legend: {
        data: ['2023', '2024'],
        top: 10 // 图例距离顶部距离
    },
    grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
    },
    xAxis: {
        type: 'category',
        data: ['被删', '哈士奇', '杨不易呀', '三掌柜', '花花', '喵喵侠'],
        axisTick: { alignWithLabel: true } // 刻度与标签对齐
    },
    yAxis: {
        type: 'value',
        max: 700 // 根据图片设置最大值，也可去掉让它自动计算
    },
    series: [
        {
            name: '2023',
            type: 'bar',
            barWidth: '25%', // 柱宽
            itemStyle: {
                color: '#4facfe', // 蓝色
                borderRadius: [4, 4, 0, 0] // 顶部圆角，更美观
            },
            data: [230, 340, 660, 90, 340, 30]
        },
        {
            name: '2024',
            type: 'bar',
            barWidth: '25%',
            itemStyle: {
                color: '#f7a96b', // 橙色
                borderRadius: [4, 4, 0, 0]
            },
            data: [230, 560, 660, 200, 290, 320]
        }
    ]
})

// ================= 2. 双折线图配置 =================
const lineOption = ref({
    tooltip: {
        trigger: 'axis'
    },
    legend: {
        data: ['数据 A', '数据 B'],
        top: 10
    },
    grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
    },
    xAxis: {
        type: 'category',
        boundaryGap: false, // 折线图两边贴边，不留空隙
        data: ['2016-1', '2016-3', '2016-5', '2016-6', '2016-7', '2016-8', '2016-9', '2016-10', '2016-11']
    },
    yAxis: {
        type: 'value'
    },
    series: [
        {
            name: '数据 A', // 对应红线
            type: 'line',
            smooth: true, // 平滑曲线
            showSymbol: false, // 隐藏数据点，只在悬浮时显示
            itemStyle: { color: '#f56c6c' }, // 红色
            areaStyle: {
                color: '#f56c6c',
                opacity: 0.1 // 面积填充的透明度
            },
            data: [5, 10, 45, 120, 230, 60, 45, 20, 5]
        },
        {
            name: '数据 B', // 对应蓝线
            type: 'line',
            smooth: true,
            showSymbol: false,
            itemStyle: { color: '#409eff' }, // 蓝色
            areaStyle: {
                color: '#409eff',
                opacity: 0.1
            },
            data: [2, 15, 25, 85, 160, 190, 80, 30, 0]
        }
    ]
})
</script>

<style scoped>
.dashboard {
    padding: 20px;
    background-color: #f5f7fa;
    min-height: 100vh;
}

.chart-box {
    height: 400px;
    width: 100%;
}

.chart {
    width: 100%;
    height: 100%;
}
</style>