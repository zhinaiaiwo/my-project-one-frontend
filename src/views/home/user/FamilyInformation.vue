<!-- 家庭信息 -->

<script setup>
import { ref } from 'vue'
import { ElButton, ElMessage, ElMessageBox } from 'element-plus'

const user = ref({
    id: 1,
    name: '张三',
    familyId: 1,
    familyname: '勇敢牛牛',
    familytype: 2,
    familyUserlenth: 2
})

const family = ref(
    [
        { id: 1, name: '张三', type: 0, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 2, name: '李四', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 3, name: '王五', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 4, name: '老六', type: 2, JoinTime: new Date().toISOString(), Inviter: 2 },
        { id: 5, name: '孙七', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
        { id: 6, name: '李四', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 7, name: '王五', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 8, name: '老六', type: 2, JoinTime: new Date().toISOString(), Inviter: 2 },
        { id: 9, name: '孙七', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
        { id: 10, name: '李四', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 11, name: '王五', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 12, name: '老六', type: 2, JoinTime: new Date().toISOString(), Inviter: 2 },
        { id: 13, name: '孙七', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
        { id: 14, name: '李四', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 15, name: '王五', type: 1, JoinTime: new Date().toISOString(), Inviter: 11 },
        { id: 16, name: '老六', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
        { id: 17, name: '孙七', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
        { id: 18, name: '李四', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 19, name: '王五', type: 1, JoinTime: new Date().toISOString(), Inviter: 1 },
        { id: 20, name: '老六', type: 2, JoinTime: new Date().toISOString(), Inviter: 2 },
        { id: 21, name: '孙七', type: 2, JoinTime: new Date().toISOString(), Inviter: 3 },
    ]
)
const typeMap = {
    0: '创建人',
    1: '监护人',
    2: '被监护人'
}

const familUser = ref({
    1: '张三',
    2: '李四',
    3: '王五',
    4: '老六',
    5: '孙七',
})

console.log(user.value.familyId)

const PopupJoin = ref(false)
const PonupCreate = ref(false)

const InvitationCode = ref()

const getCode = () => {
    // 获取更新邀请码
    InvitationCode.value = 'GBFDH9'
}
getCode()

const copyCode = async () => {
    try {
        await navigator.clipboard.writeText(InvitationCode.value)
        ElMessage.success('复制成功')
    } catch {
        // 兼容非 https 或不支持 clipboard 的环境
        const input = document.createElement('input')
        input.value = InvitationCode.value
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        ElMessage.success('复制成功')
    }
}

const familyDatails = ref({
    name: '',
    CreateUser: '',
    CreateTime: '',
})

const joinFamily = (code) => {
    // 加入家庭

    console.log('加入家庭')
    InvitationCode.value = ''
    PopupJoin.value = false
}

const createFamily = () => {
    // 创建家庭
    console.log('创建家庭')
    PonupCreate.value = false

}

const Cancel = () => {
    PonupCreate.value = false
    familyDatails.value = {
        name: '',
        CreateUser: '',
        CreateTime: ''
    }

}

const update = (u) => {
    // 更新成员信息
    if (u.type == 0) {
        ElMessage.error('创建人不需要修改')
    }
}


const Remove = (u) => {
    // 踢出成员

    if (u.type == 0) {
        ElMessage.error('创建人不可被踢出')
    }
}

</script>

<template>
    <div class="body-main">
        <div v-if="user.familyId == null" class="NotFamily">
            <!-- 没加入家庭 -->
            <h2 style="margin: 20px;">你还没有加入任何家庭</h2>

            <el-divider />
            <div class="FamilyOperation">
                <span>选择家庭操作：</span>
                <el-button type="success" @click="PopupJoin = true, InvitationCode = ''">加入家庭</el-button>
                <el-button type="success" @click="PonupCreate = true">创建家庭</el-button>
            </div>
        </div>
        <div v-else class="familyClass">
            <!-- 已经加入家庭 -->
            <h2 style="margin: 20px;">{{ user.familyname }} 欢迎你</h2>
            <div class="userfamily" v-if="user.familytype != 2">
                <span>选择家庭操作：</span>
                <el-button v-if="user.familytype === 0 || user.familytype === 1" type="primary">邀请加入</el-button>
                <el-button v-if="user.familytype === 0 && user.familyUserlenth === 1" type="danger">解散家庭</el-button>
                <el-popover content="需要家庭只有自己时方可解散。" placement="top">
                    <template #reference>
                        <el-button v-if="user.familytype === 0 && user.familyUserlenth != 1" type="danger"
                            disabled>解散家庭</el-button>
                    </template>
                </el-popover>
                <el-button v-if="user.familytype === 1" type="danger">退出家庭</el-button>
            </div>

            <el-divider />

            <div v-if="InvitationCode != null" class="sp-jian">
                <span>邀请码：</span> <el-input v-model="InvitationCode" style="width: 240px" disabled />
                <el-button type="primary" @click="copyCode">复制</el-button>
            </div>

            <h2 style="margin: 20px;">家庭成员信息</h2>

            <el-table :data="family" border style="width: 90%; max-height: 60%;">
                <el-table-column prop="name" label="姓名" width="180" />
                <el-table-column label="成员类型">
                    <template #default="{ row }">
                        {{ typeMap[row.type] }}
                    </template>
                </el-table-column>
                <el-table-column label="邀请人">
                    <template #default="{ row }">
                        {{ familUser[row.Inviter] }}
                    </template>
                </el-table-column>
                <el-table-column prop="JoinTime" label="加入时间" />
                <el-table-column fixed="right" label="操作" align="center"
                    v-if="user.familytype === 0 || user.familytype === 1">
                    <template #default="{ row }">
                        <el-button type="primary" @click="update(row)">编辑信息</el-button>
                        <el-button type="danger" @click="Remove(row)">踢出成员</el-button>
                    </template>
                </el-table-column>
            </el-table>

        </div>
    </div>

    <el-dialog v-model="PopupJoin" class="custom-transition-dialog" title="加入家庭" width="30%">
        <!-- 加入家庭弹窗 -->
        <div class='invite-row'>
            <span>输入邀请码：</span>
            <!-- <input/> -->
            <el-input v-model="InvitationCode" autocomplete="off" />
        </div>

        <template #footer>
            <el-button @click="PopupJoin = false, InvitationCode = ''">取消</el-button>
            <el-button type="primary" @click="joinFamily(code)">
                加入
            </el-button>
        </template>
    </el-dialog>

    <el-dialog v-model="PonupCreate" class="custom-transition-dialog" title="创建家庭" width="30%">
        <!-- 创建家庭弹窗 -->
        <div class='invite-row'>
            <span>给你的家庭取个名字：</span>
            <!-- <input/> -->
            <el-input v-model="InvitationCode" autocomplete="off" />
        </div>

        <template #footer>
            <el-button @click="Cancel">取消</el-button>
            <el-button type="primary" @click="createFamily(familyDatails)">
                加入
            </el-button>
        </template>
    </el-dialog>

</template>

<style scoped>
.body-main {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    flex-direction: column;

    .NotFamily {
        width: 80%;
        height: 100%;
        display: flex;
        align-items: center;
        flex-direction: column;

        .FamilyOperation {
            width: 80%;
            height: 3pc;
            display: flex;
        }


    }

    .familyClass {
        width: 80%;
        height: 100%;
        display: flex;
        align-items: center;
        flex-direction: column;

        .userfamily {
            width: 100%;
            display: flex;
            justify-content: flex-end;
            /* 内部子元素靠右 */
        }

        .sp-jian {
            margin: 20px auto;
            display: flex;
            align-items: center;
            /* 垂直居中对齐 */
            gap: 12px;
            /* 三者统一间距，最省事 */
        }
    }
}

code {
    background: var(--el-bg-color-page);
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    display: block;
    margin-top: 8px;
}


.invite-row {
    display: flex;
    align-items: center;
    /* 垂直居中对齐 */
    gap: 8px;
    /* 间距 */

    span {
        flex-shrink: 0;
        /* 防止文字被压缩换行 */
        white-space: nowrap;
        /* 文字不换行 */
    }
}
</style>

<style>
/* Scale Animation */
.dialog-scale-enter-active,
.dialog-scale-leave-active,
.dialog-scale-enter-active .el-dialog,
.dialog-scale-leave-active .el-dialog {
    transition: all 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.dialog-scale-enter-from,
.dialog-scale-leave-to {
    opacity: 0;
}

.dialog-scale-enter-from .el-dialog,
.dialog-scale-leave-to .el-dialog {
    transform: scale(0.5);
    opacity: 0;
}

/* Slide Animation */
.dialog-slide-enter-active,
.dialog-slide-leave-active,
.dialog-slide-enter-active .el-dialog,
.dialog-slide-leave-active .el-dialog {
    transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.dialog-slide-enter-from,
.dialog-slide-leave-to {
    opacity: 0;
}

.dialog-slide-enter-from .el-dialog,
.dialog-slide-leave-to .el-dialog {
    transform: translateY(-100px);
    opacity: 0;
}

/* Bounce Animation */
.dialog-bounce-enter-active,
.dialog-bounce-leave-active,
.dialog-bounce-enter-active .el-dialog,
.dialog-bounce-leave-active .el-dialog {
    transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.dialog-bounce-enter-from,
.dialog-bounce-leave-to {
    opacity: 0;
}

.dialog-bounce-enter-from .el-dialog,
.dialog-bounce-leave-to .el-dialog {
    transform: scale(0.3) translateY(-50px);
    opacity: 0;
}

/* Object Configuration Animation */
.dialog-custom-object-enter-active,
.dialog-custom-object-leave-active,
.dialog-custom-object-enter-active .el-dialog,
.dialog-custom-object-leave-active .el-dialog {
    transition: all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.dialog-custom-object-enter-from,
.dialog-custom-object-leave-to {
    opacity: 0;
}

.dialog-custom-object-enter-from .el-dialog,
.dialog-custom-object-leave-to .el-dialog {
    transform: rotate(180deg) scale(0.5);
    opacity: 0;
}
</style>