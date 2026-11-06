<!-- 家庭信息 -->

<script setup>
import { ref, onMounted, defineComponent, h } from 'vue'
import { ElButton, ElMessage, ElMessageBox, ElOption, ElSelect } from 'element-plus'
import { getFamilyUsersByUserId, createFamilyMe, JoinFamilyByCode, getFamilyDataByUserId, getNewFamilyInvitationCode, getFamilyInvitationCode, updateFamilyUserType } from '@/request-API/familyRequest.js'
import { useInfoStores } from '@/stores/UserInfoStores.js'

const useInfo = useInfoStores()

const user = ref({
    familyId: null,
    familyName: '',
    familyType: null,
    familyUserLength: null,
})

const family = ref(
    [
        // { id: 1, name: '张三', type: 0, joinTime: new Date().toISOString(), inviter: 1 },
    ]
)

const getFamilyUsers = async () => {
    // 获取家庭成员信息
    // 这里模拟从后端获取数据
    let re = await getFamilyUsersByUserId(useInfo.useInfo.id)
    console.log('获取家庭成员信息', re)
    family.value = re
}

const typeMap = {
    "CREATOR": '创建人',
    "GUARDIAN": '监护人',
    "WARD": '被监护人'
}

const familyUser = ref({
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

const getNewCode = () => {
    // 获取更新邀请码
    // InvitationCode.value = 'GBFDH9'
    try {
        getNewFamilyInvitationCode(useInfo.useInfo.id).then((res) => {
            console.log('获取邀请码', res)
            console.log('获取邀请码', res)
            InvitationCode.value = res
        })
    } catch (e) {
        console.log('获取邀请码失败', e)
    }

}
const getCode = async () => {
    // 获取旧邀请码
    try {
        await getFamilyInvitationCode(useInfo.useInfo.id).then((res) => {
            console.log('获取邀请码', res)
            console.log('获取邀请码', res)
            InvitationCode.value = res
        })
        console.log('获取旧邀请码')
        console.log('InvitationCode = ', InvitationCode.value)
    } catch (e) {
        console.log('获取邀请码失败', e)
    }
}


const updateUser = async () => {
    // 更新用户信息
    console.log('更新用户信息')
    console.log('useInfo.Id = ', useInfo.useInfo.id)
    let re = await getFamilyDataByUserId(useInfo.useInfo.id)
    console.log('更新用户信息', re)
    user.value = {
        familyId: re.familyId,
        familyName: re.familyName,
        familyType: re.familyType,
        familyUserLength: re.familyUserLength
    }

}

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
    createUser: '',
})

const joinFamily = async (code) => {
    // 加入家庭

    console.log('加入家庭')
    // InvitationCode.value = ''
    try {
        PopupJoin.value = false
        let re = await JoinFamilyByCode(code, useInfo.useInfo.id)
        console.log('加入家庭成功', re)
        ElMessage.success(re ? re : '加入家庭成功')
        InvitationCode.value = ''

    } catch (e) {
        PopupJoin.value = false
        console.log('加入家庭失败', e)
        ElMessage.error('加入家庭失败，请重试')
    }


}

const createFamily = async () => {
    // 创建家庭
    console.log('创建家庭')
    familyDatails.value.createUser = useInfo.useInfo.id
    try {
        console.log('创建家庭, familyDatails =', familyDatails.value)
        let re = await createFamilyMe(familyDatails.value)

        // 更新user的家庭信息
        user.value = {
            familyId: re.data.familyId,
            familyName: re.data.familyName,
            familyType: re.data.familyType,
            familyUserLength: re.data.familyUserLength
        }

        console.log('创建家庭成功', re)
        familyDatails.value = {
            name: '',
            createUser: '',
        }
        ElMessage.success('创建家庭成功')
        PonupCreate.value = false

    } catch (e) {
        console.log('创建家庭失败', e)
        PonupCreate.value = false
        familyDatails.value = {
            name: '',
            createUser: '',
        }
        ElMessage.error('创建家庭失败，请重试')
    }
}

const Cancel = () => {
    PonupCreate.value = false
    familyDatails.value = {
        name: '',
        createUser: '',
    }

}


const typeMapMenu = [
    // { value: "CREATOR", label: '创建人' },
    { value: "GUARDIAN", label: '监护人' },
    { value: "WARD", label: '被监护人' }
]


const update = async (u) => {
    // TODO 更新成员信息
    // 弹窗，更改类型
    if (u.type === 'CREATOR') {
        ElMessage.error('创建人不需要修改')
        return
    }

    // 预填当前类型（假设 u.type 的值是 CREATOR / GUARDIAN 等英文）
    const selected = ref(u.type || '')

    // 用渲染函数包一层
    const SelectContent = defineComponent({
        name: 'SelectContent',
        setup() {
            // 2. 外层套一个 div，设置宽度并居中，解决下拉框缩成小方块的问题
            return () =>
                h('div', { style: 'width: 100%; padding: 10px 0; display: flex; justify-content: center;' }, [
                    h(
                        ElSelect,
                        {
                            modelValue: selected.value,
                            'onUpdate:modelValue': (val) => (selected.value = val),
                            placeholder: '请选择成员类型',
                            style: 'width: 260px;', // 给下拉框指定一个合适的宽度
                            teleported: true,       // 下拉菜单挂载到 body
                        },
                        () =>
                            typeMapMenu.map((item) =>
                                h(ElOption, {
                                    key: item.value,
                                    label: item.label,
                                    value: item.value
                                })
                            )
                    )
                ])
        },
    })

    try {
        await ElMessageBox({
            title: '提示',
            message: h(SelectContent),
            showCancelButton: true,
            confirmButtonText: '确认',
            cancelButtonText: '取消',
            center: true,
            beforeClose: (action, instance, done) => {
                if (action === 'confirm' && !selected.value) {
                    ElMessage.error('请选择成员类型')
                    return // 拦截关闭
                }
                done()
            },
        })

        // TODO 在这里调用后端接口更新
        console.log('更改成员类型为:', selected.value)
        if (selected.value === u.type) {
            // ElMessage.error('请选择成员类型')
            return
        }

        await updateFamilyUserType(u.id, selected.value)


        await getFamilyUsers()
        await updateUser()

        ElMessage({
            type: 'success',
            message: '更改类型完成',
        })
        
    } catch {
        // 取消时静默处理
    }
}


const Remove = async (u) => {
    // TODO 踢出成员

    if (u.type == 'CREATOR') {
        ElMessage.error('创建人不可被踢出')
        return
    }
}

onMounted(async () => {
    console.log("userInfo = ", useInfo.useInfo)
    console.log("userId = ", useInfo.useInfo.id)
    // 获取家庭成员信
    console.log("updateUser()")
    await updateUser()

    if (user.value.familyId != null) {
        console.log("获取旧的邀请码")
        await getCode()
    }

    console.log("getFamilyUsers()")
    await getFamilyUsers()
    console.log("user = ", user.value)
})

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
            <h2 style="margin: 20px;">{{ user.familyName }} 欢迎你</h2>
            <div class="userfamily" v-if="user.familyType != 'WARD'">
                <span>选择家庭操作：</span>
                <el-button v-if="user.familyType === 'CREATOR' || user.familyType === 'GUARDIAN'"
                    type="primary">邀请加入</el-button>
                <el-button v-if="user.familyType === 'CREATOR' && user.familyUserLength === 1"
                    type="danger">解散家庭</el-button>
                <el-popover content="需要家庭只有自己时方可解散。" placement="top">
                    <template #reference>
                        <el-button v-if="user.familyType === 'CREATOR' && user.familyUserLength != 1" type="danger"
                            disabled>解散家庭</el-button>
                    </template>
                </el-popover>
                <el-button v-if="user.familyType === 'GUARDIAN'" type="danger">退出家庭</el-button>
            </div>

            <el-divider />

            <div v-if="InvitationCode != null && user.familyType != 'WARD'" class="sp-jian">
                <span>邀请码：</span> <el-input v-model="InvitationCode" style="width: 240px" disabled />
                <el-button type="primary" @click="copyCode">复制</el-button>
                <el-button type="primary" @click="getNewCode">刷新</el-button>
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
                        {{ familyUser[row.inviter] }}
                    </template>
                </el-table-column>
                <el-table-column prop="joinTime" label="加入时间" />
                <el-table-column fixed="right" label="操作" align="center"
                    v-if="user.familyType === 'CREATOR' || user.familyType === 'GUARDIAN'">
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
            <el-button type="primary" @click="joinFamily(InvitationCode)">
                加入
            </el-button>
        </template>
    </el-dialog>

    <el-dialog v-model="PonupCreate" class="custom-transition-dialog" title="创建家庭" width="30%">
        <!-- 创建家庭弹窗 -->
        <div class='invite-row'>
            <span>给你的家庭取个名字：</span>
            <!-- <input/> -->
            <el-input v-model="familyDatails.name" autocomplete="off" />
        </div>

        <template #footer>
            <el-button @click="Cancel">取消</el-button>
            <el-button type="primary" @click="createFamily(familyDatails)">
                创建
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