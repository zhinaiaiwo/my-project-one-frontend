<!-- 邀请管理员的 -->

<script setup>
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue'
import { useInfoStores } from '@/stores/UserInfoStores';
import { getAllInvites, createCode } from '@/request-API/Account.js'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'


const userInfo = useInfoStores()


const InvitationCodeStatus = ref({
    // size = large
    'PENDING': { value: '待使用', type: "warning" },
    'EXPIRED': { value: '已过期', type: 'danger' },
    'ALREADY': { value: '已使用', type: 'success' }
})

const tableData = ref([])

const getAllCode = async () => {
    console.log("userInfo = ", userInfo.useInfo)
    await getAllInvites(userInfo.useInfo.id).then((res) => {
        console.log("res = ", res)
        tableData.value = res
    })
}

const inviteCode = ref('')

const GenerateInviteCode = async () => {
    // 生成邀请码，弹出弹框显示，并可一键复制
    console.log('生成邀请码')

    await createCode(userInfo.useInfo.id).then(async (res) => {
        inviteCode.value = res

        // todo 这里需要添加一个弹窗，和家庭邀请码一样的

        await getAllCode()
    })


}

onMounted(async () => {
    console.log("getAllCode")
    await getAllCode()
})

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
            <el-table-column prop="inviteCode" label="邀请码" width="180" />
            <el-table-column label="状态" width="180">
                <template #default="{ row }">
                    <el-tag
                        :type=InvitationCodeStatus[row.status].type><span>{{ InvitationCodeStatus[row.status].value }}</span></el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="inviteeName" label="被邀请人" />
            <el-table-column prop="createTime" label="创建时间" />
            <el-table-column prop="expireTime" label="过期时间" />
            <el-table-column prop="usedTime" label="使用时间" />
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