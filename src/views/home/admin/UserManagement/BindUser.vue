<!-- 已绑定用户 -->

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInfoStores } from '@/stores/UserInfoStores'
import {getUserS} from '@/request-API/admin-bind.js' 

const userInfo = useInfoStores()
const router = useRouter()

// 字段与后端「已绑定用户」VO 对齐：
// userId / username / phone / email / bindTime（即 admin_bind_request.audit_time）
// const tableData = ref([
//     {
//         id: 1,
//         userId: 2,
//         username: '张三',
//         phone: '13800000002',
//         email: 'zhangsan@example.com',
//         bindTime: '2026-10-12 10:20:00',
//     },
//     {
//         id: 2,
//         userId: 4,
//         username: '王五',
//         phone: '13800000004',
//         email: 'wangwu@example.com',
//         bindTime: '2026-10-09 16:35:00',
//     },
// ])
const tableData = ref([])

const conditionalSearch = ref({
    username: '',
    phone: '',
    email: '',
})

const getUserAgreed = async () => {

    console.log("获取用户信息")
    await getUserS(conditionalSearch.value, userInfo.useInfo.id).then((res) => {
        tableData.value = res
    })

}



// const onSubmitSearch = () => {
//     // 提交搜索更新表格内容
//     console.log("Conditional Search = ", conditionalSearch.value)
// }

const CheckData = (id) => {
    // 查看健康信息的, 转跳到详细健康信息的页面

    // router.push({
    //     path: "/admin/userDetails",
    //     query: {id: id}
    // })

    router.push({
        name: 'userDetails',
        params: { id: id },
    })

}

const GiveAdvice = (id) => {
    // 一键提供建议的，转跳到提供建议的页面
    // router.push({
    //     path: '/temp3',
    //     query: {id: id},
    // })
    // URL: /temp3?id=123

    router.push({
        name: 'Suggestion-Management',
        params: { id: id },
    })
}


onMounted(async () => {
    await getUserAgreed()
})
</script>


<template>
    <div class="common-layout">
        <h2 style="margin: 20px;">已绑定用户</h2>

        <el-divider />

        <div class="formStyle">
            <el-form :model="conditionalSearch" label-width="auto" style="width: 35%; margin-left: 20%;">
                <!-- 搜索要更改下面的表格的数据 -->
                <el-row :gutter="30">
                    <el-col :span="6">
                        <el-form-item label="姓名：">
                            <el-input v-model="conditionalSearch.username" placeholder="请输入姓名" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="7">
                        <el-form-item label="电话：">
                            <el-input v-model="conditionalSearch.phone" placeholder="请选择电话" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="邮箱：">
                            <el-input v-model="conditionalSearch.email" placeholder="请选择邮箱" />
                        </el-form-item>
                    </el-col>

                    <el-col :span="3">
                        <el-button type="primary" @click="getUserAgreed()">搜索</el-button>
                    </el-col>
                </el-row>
            </el-form>
        </div>


        <div class="tableStyle">
            <!-- <template> -->
            <el-table :data="tableData" border style="width: 100%;" height="95%">
                <el-table-column fixed prop="username" label="姓名" min-width="150" />
                <el-table-column prop="phone" label="电话" min-width="140" />
                <el-table-column prop="email" label="邮箱" min-width="220" />
                <el-table-column prop="bindTime" label="绑定时间" min-width="180" />
                <el-table-column label="操作" min-width="260">
                    <template #default="{ row }">
                        <el-button type="primary" @click="CheckData(row.userId)"> 查看健康数据 </el-button>
                        <el-button type="success" @click="GiveAdvice(row.userId)"> 提供健康建议 </el-button>
                    </template>
                </el-table-column>
            </el-table>
            <!-- </template> -->
        </div>
    </div>

</template>

<style lang="scss" scoped>
.common-layout {
    display: flex;
    flex-direction: column;
    align-items: center;
    // justify-content: center;
    padding: 20px;
    height: 100%;
    // background: pink;

    .formStyle {
        width: 100%;
        display: flex;
        flex-direction: column;
        // align-items: center;
        // justify-content: center;
    }

    .tableStyle {
        width: 90%;
        height: 80%;
        max-height: 80%;
    }

    el-col {
        padding: 20px;
    }


    h2 {
        text-align: center;
    }
}
</style>