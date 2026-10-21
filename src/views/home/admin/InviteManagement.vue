<!-- 邀请管理员的 -->

<script setup>
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'




const InvitationCodeStatus = ref({
    // size = large
    '-1': { value: '待使用', type: "warning" },
    0: { value: '已过期', type: 'danger' },
    1: { value: '已使用', type: 'success' }
})

const tableData = [
    {
        date: '2016-05-03',
        name: '0',
        address: 'No. 189, Grove St, Los Angeles',
    },
    {
        date: '2016-05-02',
        name: '1',
        address: 'No. 189, Grove St, Los Angeles',
    },
    {
        date: '2016-05-04',
        name: '-1',
        address: 'No. 189, Grove St, Los Angeles',
    },
    {
        date: '2016-05-01',
        name: '0',
        address: 'No. 189, Grove St, Los Angeles',
    },
]

const GenerateInviteCode = () => {
    // 生成邀请码，弹出弹框显示，并可一键复制
    console.log('生成邀请码')

}

</script>

<template>
    <el-card style="max-width: 100%; max-height: 100%;">
        <template #header>
            <div class="card-header">
                <span>邀请管理员</span>

                <el-button type="danger" @click="GenerateInviteCode"><el-icon>
                        <Plus />
                    </el-icon><span>生成邀请码</span></el-button>
            </div>
        </template>
        <el-table :data="tableData" border style="width: 100%">
            <el-table-column prop="date" label="邀请码" width="180" />
            <el-table-column label="状态" width="180">
                <template #default="{ row }">
                    <el-tag
                        :type=InvitationCodeStatus[row.name].type><span>{{ InvitationCodeStatus[row.name].value }}</span></el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="address" label="被邀请人" />
            <el-table-column prop="address" label="创建时间" />
            <el-table-column prop="address" label="过期时间" />
            <el-table-column prop="address" label="使用时间" />
        </el-table>
    </el-card>

</template>

<style lang="scss" scoped>
.card-header {
    display: flex;
    justify-content: space-between;
    /* 两端对齐 */
    align-items: center;
    /* 垂直居中 */
    width: 100%;
}
</style>