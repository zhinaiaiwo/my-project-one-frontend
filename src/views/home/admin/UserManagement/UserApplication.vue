<!-- 用户申请的 -->

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useInfoStores } from '@/stores/UserInfoStores';
import { getUserBindSatus, auditBind } from '@/request-API/admin-bind.js'

const userInfo = useInfoStores()


// 字段与后端 admin_bind_request 返回的 VO 对齐：
// userId / username（申请人）/ status（-1 待审批, 0 已拒绝, 1 已同意, 2 已解除）/ applyTime / auditTime
// const tableData = ref([
//     { id: 1, userId: 2, username: '张三', status: 'WAITING', applyTime: '2026-10-21 09:12:00', auditTime: '' },
//     { id: 2, userId: 4, username: '王五', status: 'WAITING', applyTime: '2026-10-20 15:40:00', auditTime: '' },
//     { id: 3, userId: 3, username: '李四', status: 'AGREED', applyTime: '2026-10-15 10:05:00', auditTime: '2026-10-15 11:20:00' },
//     { id: 4, userId: 5, username: '赵六', status: 'DECLINED', applyTime: '2026-10-12 08:30:00', auditTime: '2026-10-12 09:00:00' },
//     { id: 4, userId: 5, username: '坤七', status: 'LIFTED', applyTime: '2026-10-12 08:30:00', auditTime: '2026-10-12 09:00:00' },
// ])
const tableData = ref([])

const ConditionalSearch = ref({
    username: null,
    status: null,
})

const getUserSatus = async () => {
    await getUserBindSatus(ConditionalSearch.value, userInfo.useInfo.id).then((res) => {
        tableData.value = res
        console.log("res = ", res)
    })
}

const statusMap = ref({
    'WAITING': { value: "待审批", type: "primary" },
    'DECLINED': { value: "已拒绝", type: "danger" },
    'AGREED': { value: "已同意", type: "success" },
    'LIFTED': { value: "已解除", type: "info" },
})

const handleAudit = async (row, agree) => {
    try {
        await ElMessageBox.confirm(
            agree ? `确定同意 ${row.username} 的绑定申请吗？` : `确定拒绝 ${row.username} 的绑定申请吗？`,
            '审批确认',
            { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
        )
    } catch (e) {
        return
    }

    try {
        const message = await auditBind(row.id, agree)
        ElMessage.success(message || '操作成功')
        await getUserSatus()
    } catch (e) {
        console.log('审批失败', e)
    }
}


// const onSubmitSearch = async () => {
//     // 提交搜索更新表格内容
//     console.log("Conditional Search = ", ConditionalSearch.value)
// }

onMounted(async () => {
    console.log("userInfo = ", userInfo.useInfo)
    await getUserSatus()
})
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
                            <el-option label="待审核" value='WAITING' />
                            <el-option label="已同意" value='AGREED' />
                            <el-option label="已拒绝" value='DECLINED' />
                            <el-option label="已取消" value='LIFTED' />
                        </el-select>
                    </el-form-item>
                </el-col>

                <el-col :span="4">
                    <el-button type="primary" @click="getUserSatus()">搜索</el-button>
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
                    <div v-if="row.status === 'WAITING'">
                        <el-button type="success" @click="handleAudit(row, true)">同意</el-button>
                        <el-button type="danger" @click="handleAudit(row, false)">拒绝</el-button>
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