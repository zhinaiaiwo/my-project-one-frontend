<!-- 已绑定用户 -->

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const tableData = [
    {
        date: '2016-05-03',
        username: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036',
    },
    {
        date: '2016-05-02',
        username: 'Tom',
        state: 'California',
        city: 'Los Angeles',
        address: 'No. 189, Grove St, Los Angeles',
        zip: 'CA 90036',
    },

]


const ConditionalSearch = ref({
    username: '',
    phone: '',
    mail: '',
})

const onSubmitSearch = () => {
    // 提交搜索更新表格内容
    console.log("Conditional Search = ", ConditionalSearch.value)
}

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

</script>


<template>
    <div class="common-layout">
        <h2 style="margin: 20px;">已绑定用户</h2>

        <el-divider />

        <div class="formStyle">
            <el-form :model="ConditionalSearch" label-width="auto" style="width: 35%; margin-left: 20%;">
                <!-- 搜索要更改下面的表格的数据 -->
                <el-row :gutter="30">
                    <el-col :span="6">
                        <el-form-item label="姓名：">
                            <el-input v-model="ConditionalSearch.username" placeholder="请输入姓名" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="7">
                        <el-form-item label="电话：">
                            <el-input v-model="ConditionalSearch.phone" placeholder="请选择电话" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8">
                        <el-form-item label="邮箱：">
                            <el-input v-model="ConditionalSearch.mail" placeholder="请选择邮箱" />
                        </el-form-item>
                    </el-col>

                    <el-col :span="3">
                        <el-button type="primary" @click="onSubmitSearch">搜索</el-button>
                    </el-col>
                </el-row>
            </el-form>
        </div>


        <div class="tableStyle">
            <!-- <template> -->
            <el-table :data="tableData" border style="width: 100%;" height="95%">
                <el-table-column fixed prop="date" label="姓名" width="150" />
                <el-table-column prop="username" label="电话" width="120" />
                <el-table-column prop="state" label="邮箱" width="120" />
                <el-table-column prop="city" label="绑定时间" width="320" />
                <el-table-column prop="address" label="Address" width="600" />
                <el-table-column prop="zip" label="操作">
                    <template #default="{ row }">
                        <!-- 后面需要更改为 ID, 上面的函数也要进行修改 -->
                        <el-button type="primary" @click="CheckData(row.username)"> 查看健康数据 </el-button>
                        <el-button type="success" @click="GiveAdvice(row.usernaem)"> 提供健康建议 </el-button>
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