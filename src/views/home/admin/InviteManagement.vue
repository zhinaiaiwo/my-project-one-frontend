<!-- 邀请管理员的 -->

<script setup>
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue'
import { useInfoStores } from '@/stores/UserInfoStores';
import { getAllInvites, createCode } from '@/request-API/Account.js'
import { ElMessage } from 'element-plus'

const userInfo = useInfoStores()

const InvitationCodeStatus = ref({
    'PENDING': { value: '待使用', type: "warning" },
    'EXPIRED': { value: '已过期', type: 'danger' },
    'ALREADY': { value: '已使用', type: 'success' },
})

const tableData = ref([])
const loading = ref(false)
const inviteDialogVisible = ref(false)
const inviteCode = ref('')

const statusOf = (status) => InvitationCodeStatus.value[status] || { value: '未知', type: 'info' }

const getAllCode = async () => {
    if (!userInfo.useInfo.id) return
    loading.value = true
    try {
        const res = await getAllInvites(userInfo.useInfo.id)
        tableData.value = res || []
    } catch (e) {
        console.log('获取邀请码失败', e)
    } finally {
        loading.value = false
    }
}

const GenerateInviteCode = async () => {
    try {
        const res = await createCode(userInfo.useInfo.id)
        inviteCode.value = res
        inviteDialogVisible.value = true
        await getAllCode()
    } catch (e) {
        console.log('生成邀请码失败', e)
    }
}

const copyCode = async () => {
    try {
        await navigator.clipboard.writeText(inviteCode.value)
        ElMessage.success('邀请码已复制')
    } catch {
        const input = document.createElement('input')
        input.value = inviteCode.value
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        ElMessage.success('邀请码已复制')
    }
}

onMounted(async () => {
    await getAllCode()
})
</script>

<template>
    <el-card style="max-width: 100%; max-height: 100%;">
        <template #header>
            <div class="card-header">
                <span>邀请管理员</span>

                <el-button type="danger" @click="GenerateInviteCode">
                    <el-icon><Plus /></el-icon>
                    <span>生成邀请码</span>
                </el-button>
            </div>
        </template>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="inviteCode" label="邀请码" width="180" />
            <el-table-column label="状态" width="120">
                <template #default="{ row }">
                    <el-tag :type="statusOf(row.status).type">
                        {{ statusOf(row.status).value }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="inviteeName" label="被邀请人">
                <template #default="{ row }">{{ row.inviteeName || '—' }}</template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" />
            <el-table-column prop="expireTime" label="过期时间" />
            <el-table-column prop="usedTime" label="使用时间">
                <template #default="{ row }">{{ row.usedTime || '—' }}</template>
            </el-table-column>
        </el-table>
    </el-card>

    <el-dialog v-model="inviteDialogVisible" title="管理员邀请码" width="420px">
        <div class="invite-dialog">
            <p>请把下面的邀请码发给需要注册健康管理员的同事：</p>
            <el-input v-model="inviteCode" readonly size="large">
                <template #append>
                    <el-button @click="copyCode">复制</el-button>
                </template>
            </el-input>
            <p class="tip">邀请码 7 天内有效，仅可使用一次。</p>
        </div>
        <template #footer>
            <el-button type="primary" @click="inviteDialogVisible = false">知道了</el-button>
        </template>
    </el-dialog>

</template>

<style lang="scss" scoped>
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.invite-dialog {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .tip {
        color: #909399;
        font-size: 13px;
    }
}
</style>
