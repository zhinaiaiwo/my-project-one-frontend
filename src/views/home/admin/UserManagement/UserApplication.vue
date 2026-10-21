<!-- 用户申请的 -->

<script setup>
import { ref } from 'vue';


const tableData = [
    {
        date: '2016-05-03',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: -1,
        status: -1,
    },
    {
        date: '2016-05-02',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: -1,
        status: -1,
    },
    {
        date: '2016-05-04',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: 1,
    },
    {
        date: '2016-05-01',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: 1,
    },
    {
        date: '2016-05-08',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: 0
    },
    {
        date: '2016-05-07',
        name: 'Tom',
        address: 'No. 189, Grove St, Los Angeles',
        apply: 0
    },
]
// status: 状态

const status = ref({
    '-1': { value: "待审批", type: "primary" },
    0: { value: "已拒绝", type: "danger" },
    1: { value: "已同意", type: "success" },
})

const ConditionalSearch = ref({
    username: '',
    status: '',
})

const onSubmitSearch = () => {
    // 提交搜索更新表格内容
    console.log("Conditional Search = ", ConditionalSearch.value)
}
</script>

<template>

    <div class="common-layout">
        <h2 style="margin: 20px;">用户申请</h2>

        <el-divider />

        <el-form :model="ConditionalSearch" label-width="auto" style="max-width: 50%;">

            <el-row :gutter="30">
                <el-col :span="10">
                    <el-form-item label="姓名">
                        <el-input v-model="ConditionalSearch.username" placeholder="请输入姓名" />
                    </el-form-item>
                </el-col>
                <el-col :span="10">
                    <el-form-item label="状态">
                        <el-select v-model="ConditionalSearch.status" placeholder="请选择状态">
                            <el-option label="待审核" value=-1 />
                            <el-option label="已同意" value=1 />
                            <el-option label="已拒绝" value=0 />
                        </el-select>
                    </el-form-item>
                </el-col>

                <el-col :span="4">
                    <el-button type="primary" @click="onSubmitSearch">搜索</el-button>
                </el-col>
            </el-row>
        </el-form>

        <el-table :data="tableData" border style="width: 100%; height: auto; max-height: 80%;">
            <el-table-column prop="date" label="申请人" min-width="100" />
            <el-table-column prop="name" label="申请时间" min-width="100" />
            <el-table-column prop="address" label="审批时间" min-width="100" />
            <el-table-column label="状态" min-width="100">
                <template #default="{ row }">
                    <el-tag :key="status[row.apply].value" :type="status[row.apply].type" effect="dark">
                        {{ status[row.apply].value }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" min-width="100" align="center">
                <template #default="{ row }">
                    <div v-if="row.apply === -1">
                        <el-button type="success">同意</el-button>
                        <el-button type="danger">拒绝</el-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
    </div>

</template>

<style lang="scss" scoped>
.common-layout {
    display: flex;
    flex-direction: column;
    // align-items: center;
    // justify-content: center;
    padding: 20px;
    height: 100%;
    // background: pink;

    el-col {
        padding: 20px;
    }


    h2 {
        text-align: center;
    }
}
</style>