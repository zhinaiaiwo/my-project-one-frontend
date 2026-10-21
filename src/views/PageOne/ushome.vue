<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { UseTokenStores } from '@/stores/tokenSrores';
import { useInfoStores } from '@/stores/UserInfoStores';

import temp from '@/assets/temp.jpg'

const router = useRouter();
const route = useRoute();
const token = UseTokenStores();
const userInfo = useInfoStores();


const EnterHealthInformation = () => {
    console.log("录入身体健康信息")
    router.push("/enter-health-information")
    console.log(info)
    userInfo.setInfo(info.value)
    console.log("useInfo =", userInfo.useInfo)
}

const HealthInformationDetails = () => {
    console.log("健康信息详情")
    router.push('/health-information-details')
}

const ChooseHealthManager = () => {
    console.log("选择健康管理员")
    router.push('choose-health-manager')
}

const HealthManagerAdvice = () => {
    console.log("健康管理员建议")
    router.push('health-manager-advice')
}

const FamilyInformation = () => {
    console.log("家庭信息")
    router.push('family-information')
}

const SummaryReport = () => {
    console.log("总结报告")
    router.push('summary-report')
}

const handleCommand = (command) => {
    switch (command) {
        case 'profile':
            router.push('profile')
            break
        case 'UpdataPassword':
            router.push('UpdataPassword')
            break
        case 'logout':
            token.setToken('')
            userInfo.setInfo('')
            console.log('token =', token.token)
            console.log('useInfo = ', userInfo.useInfo)
            router.replace('/login')

        default:
            break
    }
}

// 测试数据
const info = ref({
    Avatar: temp,
    id: '1',
    username: '点点点兔'
})

</script>

<template>

    <div class="common-layout">
        <el-container class="full-height">
            <el-header class="heard">
                <dl class="dl-row">
                    <dt><el-button :key="1" text @click="EnterHealthInformation()">录入身体健康信息</el-button></dt>
                    <dt><el-button :key="2" text @click="HealthInformationDetails()">健康信息追踪</el-button></dt>
                    <dt><el-button :key="3" text @click="ChooseHealthManager()">选择健康管理员</el-button></dt>
                    <dt><el-button :key="4" text @click="HealthManagerAdvice()">健康管理员建议</el-button></dt>
                    <dt><el-button :key="5" text @click="FamilyInformation()">家庭信息</el-button></dt>
                    <dt><el-button :key="6" text @click="SummaryReport()">总结报告</el-button></dt>
                </dl>

                <div class="right-center">

                    <el-dropdown trigger="hover" @command="handleCommand" popper-append-to-body>
                        <template #default>
                            <el-button type="primary" text class="el-button-bg">
                                用户中心 <i class="el-icon-arrow-down el-icon--right"></i>
                            </el-button>
                        </template>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                                <el-dropdown-item command="UpdataPassword">更换密码</el-dropdown-item>
                                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>

                </div>
            </el-header>
            <el-main :class="{ 'no-padding': route.meta.noPadding }">
                <RouterView></RouterView>
            </el-main>
        </el-container>
    </div>

</template>

<style scoped>
.common-layout {
    height: 100vh;
    overflow: hidden;

    .full-height {
        height: 100%;

        .heard {
            display: flex;
            align-items: center;
            /* ✅ 给头部一个明确的高度 */
            height: 60px;
            background: #e0d9d9;
            position: relative;
            z-index: 10;
            padding: 0 20px;

            .dl-row {
                -webkit-text-fill-color: black;
                display: flex;
                flex-wrap: wrap;
                flex: 1;

                dt {
                    font-weight: bold;
                    margin-right: 10px;
                    align-items: center;
                }
            }

            .right-center {
                display: flex;
                align-items: center;
                margin: 0 20px;
                white-space: nowrap;
                flex-shrink: 0;

                .el-button-bg {
                    -webkit-text-fill-color: black;
                    outline: none;
                }
            }
        }

        /* ✅ 关键：让 el-main 成为可控高度的 flex 容器 */
        .el-main {
            flex: 1;
            min-height: 0;      /* 让 flex 子项可以被压缩 */
            overflow: hidden;   /* 防止内部页面撑破 */
            box-sizing: border-box;
        }

        .no-padding {
            padding: 0;
        }
    }
}
</style>