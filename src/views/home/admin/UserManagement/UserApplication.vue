<!-- 用户申请的 -->

<script setup>
import { ref } from 'vue';


// 字段与后端 admin_bind_request 返回的 VO 对齐：
// userId / username（申请人）/ status（-1 待审批, 0 已拒绝, 1 已同意, 2 已解除）/ applyTime / auditTime
const tableData = ref([
    { id: 1, userId: 2, username: '张三', status: -1, applyTime: '2026-10-21 09:12:00', auditTime: '' },
    { id: 2, userId: 4, username: '王五', status: -1, applyTime: '2026-10-20 15:40:00', auditTime: '' },
    { id: 3, userId: 3, username: '李四', status: 1, applyTime: '2026-10-15 10:05:00', auditTime: '2026-10-15 11:20:00' },
    { id: 4, userId: 5, username: '赵六', status: 0, applyTime: '2026-10-12 08:30:00', auditTime: '2026-10-12 09:00:00' },
])

const statusMap = ref({
    '-1': { value: "待审批", type: "primary" },
    0: { value: "已拒绝", type: "danger" },
    1: { value: "已同意", type: "success" },
    2: { value: "已解除", type: "info" },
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
            <el-table-column prop="username" label="申请人" min-width="100" />
            <el-table-column prop="applyTime" label="申请时间" min-width="160" />
            <el-table-column prop="auditTime" label="审批时间" min-width="160" />
            <el-table-column label="状态" min-width="100">
                <template #default="{ row }">
                    <el-tag :type="statusMap[row.status]?.type || 'info'" effect="dark">
                        {{ statusMap[row.status]?.value || '未知' }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" min-width="100" align="center">
                <template #default="{ row }">
                    <div v-if="row.status === -1">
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