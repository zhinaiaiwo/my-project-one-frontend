<!-- 选择健康管理员 -->

<script setup>
import { ref, onMounted } from 'vue';
import { getAdminList, getAdminListByName } from '@/request-API/Account.js';
import { commitAdminId, getAdminAndStatus, cancelBindAdmin } from '@/request-API/admin-bind.js'
import { getMsgList } from '@/request-API/healthMsgList.js'
import { ElMessage } from 'element-plus'
import { useInfoStores } from '@/stores/UserInfoStores.js'

import temp from '@/assets/temp.jpg'

// const userInfo = ref({
//     username: '张三',
//     id: 1,
//     avatar: temp
// })

const userInfo = useInfoStores()

const user = ref({
    // username: '',
    id: userInfo.useInfo.id,
    admin: null,
})

// const gerUserAdmin = async () => {
//     try{
//         let re = await getUserBindAdmin(userInfo.value.id)
//         user.value.admin = re
//         console.log("获取用户信息成功，re = ", re)
//     }catch(e){
//         console.log("获取用户信息失败，请重试")
//     }
// }

const AdminName = ref()

const admin = ref({
    id: null,
    name: '',
    avatar: '',
    phone: '',
    mail: '',
    review: ''
})


const getAdmin = async () => {
    try {
        const re = await getAdminAndStatus(userInfo.useInfo.id)
        admin.value = re
        user.value.admin = admin.value.id
    } catch (e) {
        // 没有选择过管理员
        admin.value = { id: null, name: '', avatar: '', phone: '', mail: '', review: '' }
        user.value.admin = null
    }
}


const admins = ref([])

// 记录加载失败的头像，失败时回退到本地默认图片
const brokenAvatars = ref(new Set())
const avatarSrc = (admin) => {
    if (!admin) return temp
    if (brokenAvatars.value.has(admin.id)) return temp
    return admin.avatar || temp
}
const handleAvatarError = (admin) => {
    if (!admin?.id) return
    const next = new Set(brokenAvatars.value)
    next.add(admin.id)
    brokenAvatars.value = next
}

const getAdmins = async () => {

    try {
        // 从后端获取管理员列表
        console.log("获取管理员列表")
        let re = await getAdminList()
        console.log("获取管理员列表成功，re = ", re)
        admins.value = re
    } catch (e) {
        console.log("获取管理员列表失败，请重试")
    }
}

// const msg = ref([
//     { id: 1, title: "8月建议", receivedTime: new Date().toISOString(), status: 0 }
// ])

const msg = ref([])

const getMsg = async () => {
    if (user.value.admin != null && admin.value.review === 'AGREED') {
        try {
            const re = await getMsgList(userInfo.useInfo.id, admin.value.id)
            msg.value = re || []
        } catch (e) {
            console.log("获取建议列表失败", e)
        }
    } else {
        msg.value = []
    }
}

const status = {
    "UNREAD": "未读",
    "READ": "已读"
}

// 控制弹窗显示与隐藏
const dialogVisible = ref(false)

// 存储当前被点击的管理员数据
const selectedAdmin = ref(null)

// 点击卡片事件
const handleCardClick = (admin) => {
    selectedAdmin.value = admin
    dialogVisible.value = true



}


const search = async () => {
    try {
        const re = await getAdminListByName(AdminName.value)
        admins.value = re || []
    } catch (e) {
        ElMessage.error('查询管理员失败，请稍后重试')
    }
}

const Admincommint = async (adminId) => {
    dialogVisible.value = false

    try {
        const re = await commitAdminId(adminId, userInfo.useInfo.id)
        user.value.admin = adminId
        ElMessage.success(re || '提交选择管理员成功')
        await getAdmin()
        await getMsg()
    } catch (e) {
        console.log("提交选择管理员失败", e)
    }
}

const cancel = async () => {
    // 已拒绝 / 已解除的记录不需要调用接口，直接回到选择界面
    if (admin.value.review === 'DECLINED' || admin.value.review === 'LIFTED') {
        user.value.admin = null
        admin.value = { id: null, name: '', avatar: '', phone: '', mail: '', review: '' }
        msg.value = []
        return
    }

    try {
        const re = await cancelBindAdmin(userInfo.useInfo.id)
        ElMessage.success(re || '解除绑定成功')
        user.value.admin = null
        admin.value = { id: null, name: '', avatar: '', phone: '', mail: '', review: '' }
        msg.value = []
    } catch (e) {
        console.log('解除绑定失败', e)
    }
}

const repeat = async (adminId) => {
    try {
        const re = await commitAdminId(adminId, userInfo.useInfo.id)
        ElMessage.success(re || '重新提交申请成功')
        await getAdmin()
        await getMsg()
    } catch (e) {
        console.log("重新提交申请失败", e)
    }
}

onMounted(async () => {
    console.log("—————————————————— onMounted ——————————————————————")
    console.log("userInfo = ", userInfo.useInfo)
    console.log("第一个")
    await getAdmins()
    console.log("getAdmins = ", admins.value)
    console.log("第二个")
    await getAdmin()
    console.log("getAdmin = ", user.value)
    console.log("第三个")
    await getMsg()
})

</script>

<template>
    <div class='MainPage'>
        <div class="IsMain">

            <!-- <input type="button" @click="pageUp" value="点我为1" />
            <input type="button" @click="pageUpF" value="点我为 null" /> -->


            <div v-if="user.admin">
                <!-- 选择过管理员的 -->
                <h2 style="margin: 20px;" v-if="admin.review === 'AGREED'">已通过</h2>
                <h2 style="margin: 20px;" v-else-if="admin.review === 'WAITING'">等待通过</h2>
                <h2 style="margin: 20px;" v-else-if="admin.review === 'LIFTED'">已取消绑定</h2>
                <h2 style="margin: 20px;" v-else>不通过，请重新选这或申请</h2>
                <el-descriptions direction="vertical" border style="margin-top: 20px">
                    <el-descriptions-item :rowspan="3" :width="140" label="照片" align="center">
                        <el-image style="width: 100px; height: 100px" :src="admin.avatar || temp" />
                    </el-descriptions-item>
                    <el-descriptions-item label="姓名">{{ admin.name }}</el-descriptions-item>
                    <el-descriptions-item label="手机">{{ admin.phone }}</el-descriptions-item>
                    <el-descriptions-item label="邮箱">{{ admin.mail }}</el-descriptions-item>
                    <el-descriptions-item label="是否通过">
                        <el-tag v-if="admin.review === 'AGREED'" type="success" effect="dark">通过</el-tag>
                        <el-tag v-else-if="admin.review === 'WAITING'" type="primary" effect="dark">待通过</el-tag>
                        <el-tag v-else-if="admin.review === 'LIFTED'" type="danger" effect="dark">已取消绑定</el-tag>
                        <el-tag v-else type="danger" effect="dark">不通过</el-tag>
                    </el-descriptions-item>
                    <el-descriptions-item label="操作" :span="2">
                        <div v-if="admin.review === 'AGREED'">
                            <el-button type="danger" @click="cancel">取消选择</el-button>
                        </div>
                        <div v-else-if="admin.review === 'WAITING'">
                            <el-button type="danger" @click="cancel">取消选择</el-button>
                        </div>
                        <div v-else>
                            <el-button type="danger" @click="cancel">重新选择</el-button>
                            <el-button type="primary" @click="repeat(admin.id)">重新申请</el-button>
                        </div>
                    </el-descriptions-item>

                    <el-descriptions-item label="提供的建议" v-if="admin.review === 'AGREED'">
                        <el-empty description="现在还没有任何建议" v-if="msg.length === 0" />


                        <el-table :data="msg" v-else>
                            <el-table-column prop="title" label="标题" width="200" />
                            <el-table-column prop="receivedTime" label="接收时间" width="400" />
                            <el-table-column label="状态" width="200">
                                <template #default="{ row }">
                                    {{ status[row.status] || '未知' }}
                                </template>
                            </el-table-column>

                        </el-table>

                    </el-descriptions-item>
                </el-descriptions>



            </div>

            <div v-else>

                <!-- 没选择管理员的 -->
                <h2 style="margin: 20px;">请先选择你的健康管理员</h2>


                <div class="condition">

                    <el-row>
                        <el-col :span="15">
                            <el-form-item label="管理员姓名：">
                                <div class="conditionSearch">
                                    <el-input v-model.number="AdminName" placeholder="输入管理员的姓名" />
                                    <el-button @click="search">搜索</el-button>
                                </div>
                            </el-form-item>
                        </el-col>
                    </el-row>
                </div>



                <div class="body-container" v-if="admins.length > 0">

                    <!-- 管理员卡片 -->
                    <div class="admin-card" v-for="admin in admins" :key="admin.id" @click="handleCardClick(admin)">

                        <!-- img 框 -->
                        <div class="img-box">
                            <img class="admin-photo" :src="avatarSrc(admin)" :alt="`${admin.name}的头像`"
                                @error="handleAvatarError(admin)" />
                        </div>

                        <!-- name -->
                        <div class='label'>{{ admin.name }}</div>
                    </div>

                </div>
                <el-empty v-else description="暂无可选管理员" />


            </div>

            <!-- 弹窗部分 -->
            <el-dialog v-model="dialogVisible" title="管理员详情" width="300px" center>
                <div v-if="selectedAdmin" style="text-align: center;">
                    <img class="detail-photo" :src="avatarSrc(selectedAdmin)"
                        :alt="`${selectedAdmin.name}的头像`" @error="handleAvatarError(selectedAdmin)" />
                    <p style="font-size: 16px; font-weight: bold;">姓名：{{ selectedAdmin.name }}</p>
                    <p style="font-size: 16px; font-weight: bold;">电话：{{ selectedAdmin.phone }}</p>
                </div>
                <template #footer>
                    <span class="dialog-footer">
                        <el-button @click="dialogVisible = false">取 消</el-button>
                        <el-button type="primary" @click="Admincommint(selectedAdmin.id)">确 定</el-button>
                    </span>
                </template>
            </el-dialog>

        </div>

    </div>

</template>

<style scoped>
.MainPage {
    width: 100%;
    /* height: 100%; */
    display: flex;
    flex-direction: column;
    align-items: center;

    .IsMain {
        width: 80%;
        height: auto;
        /* background: pink; */
        text-align: center;
        /* display: flex;
        flex-direction: column; */
        align-items: center;
        justify-content: center;

        el-tag {
            width: 50px;
            text-align: center;
        }


    }


    .condition {
        /* display: flex;
            flex-direction: column; */
        /* 搜索栏在上，卡片区域在下 */
        align-items: center;
        /* 让内部所有子元素水平居中 */
        /* width: 100%; */
        width: 70%;
        justify-content: center;
        margin: 0 auto;


        .conditionSearch {
            display: flex;
            width: 90%;
            gap: 10px;

        }
    }

    .body-container {
        /* border: 2px solid #333; */
        padding: 20px;
        width: 80%;
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
        align-items: center;
        justify-content: center;
        margin: 0 auto;


        .admin-card {
            display: flex;
            flex-direction: column;
            align-items: center;
            border: 2px solid #333;
            padding: 10px;
            width: 150px;
            cursor: pointer;
            /* 👈 新增：鼠标放上去变成小手 */
            transition: all 0.2s;
            /* 可选：增加一点过渡动画 */

            .label {
                font-size: 15px;
                font-weight: bold;
                text-align: center;
                width: 100%;
                word-break: break-all;
            }

            .img-box {
                border: 1px solid #666;
                border-radius: 6px;
                width: 120px;
                height: 160px;
                display: flex;
                justify-content: center;
                align-items: center;
                overflow: hidden;
                margin-bottom: 5px;
                background: #f5f7fa;

                .admin-photo {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    /* 证件照以人物头部为主，稍微偏上显示 */
                    object-position: center top;
                    display: block;
                }
            }

        }
    }
}

/* 弹窗会被 teleport 到 body，样式需要放在 .MainPage 外面才能生效 */
.detail-photo {
    width: 160px;
    height: 200px;
    object-fit: cover;
    object-position: center top;
    border: 1px solid #ebeef5;
    border-radius: 6px;
    background: #f5f7fa;
    margin-bottom: 15px;
}
</style>