<!-- 建议管理 -->

<script setup>
import { getAdminBindUser } from '@/request-API/admin-bind.js';
import { sendMessage, getListSendMsg } from '@/request-API/healthMsgList.js'
import 'element-plus/dist/index.css';
import { ProEditorElementPlus } from 'tiptap-vue-pro-element-plus';
import 'tiptap-vue-pro-element-plus/style.css';
import { useInfoStores } from '@/stores/UserInfoStores';
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import DOMPurify from 'dompurify';

const userInfo = useInfoStores()
const route = useRoute()

const sanitize = (html) => DOMPurify.sanitize(html || '')
const statusOf = (status) => SuggestionStatus.value[status] || { value: '未知', type: 'info' }

const toolbar = [
    ['undo', 'redo'],
    ['heading'],
    ['fontFamily', 'fontSize', 'lineHeight'],
    ['bold', 'italic', 'underline', 'strike', 'superscript', 'subscript'],
    ['color', 'highlight'],
    // 对齐与缩进按钮组
    ['increaseIndent', 'decreaseIndent'],
    ['bulletList', 'orderedList'],
    ['link', 'table', 'hr'],
];

const AdminUser = ref([])

const getAdminUserS = async () => {
    await getAdminBindUser(userInfo.useInfo.id).then((res) => {
        AdminUser.value = res
    })
}

const formData = ref({
    userId: null,
    username: '',
    title: '',
    detail: '',
    // SendTime: new Date().toISOString(),  // 发送时间 (每次更新自动填写) 
})

const listData = ref([
    // { id: 1, username: '张三', title: 'ahhhh', detail: 'fgdgdgfdfggggffdgfgdgrdg', SendTime: new Date().toISOString(), status: 0 },
    // { id: 2, username: '李四', title: 'ahhhh', detail: 'fgdgdgfdfggggffdgfgdgrdg', SendTime: new Date().toISOString(), status: 1 },
    // { id: 3, username: '张三', title: 'ahhhh', detail: 'fgdgdgfdfggggffdgfgdgrdg', SendTime: new Date().toISOString(), status: 0 },
])

const getListMsg = async () => {
    await getListSendMsg(userInfo.useInfo.id).then((res) => {
        listData.value = res
    })
}

const SuggestionStatus = ref({
    'UNREAD': { value: "未读", type: "danger" },
    'READ': { value: '已读', type: 'success' },
})


const onSubmit = async () => {
    console.log('submit!')
    console.log("user = ", formData.value)
    if (formData.value.username != '' && formData.value.userId == null) {
        ElMessage.error("请重新选择接收用户")
        return
    }

    if (formData.value.detail == '' || formData.value.title == '' || formData.value.userId == null) {
        ElMessage.error("请完善表单")
        return
    }

    await sendMessage(formData.value, userInfo.useInfo.id).then(async (res) => {
        ElMessage.success(res ? res : "发送成功")
        formDataIsNull()
        await getListMsg()
    })

}

const formDataIsNull = () => {
    formData.value = {
        userId: null,
        username: '',
        title: '',
        detail: '',
    }
} 

// 直接定义函数
const handleUserChange = (username) => {
  if (!username) { // clearable 清空时
    formData.value.userId = null;         // 这里不要加 this
    formData.value.username = '';     // 如果 formData 是 ref 定义的，要写成 formData.value.id
    return;
  }
  
  // 注意：如果 AdminUser 是用 ref([]) 定义的，这里必须加 .value
  const user = AdminUser.value.find(u => u.username === username); 
  
  formData.value.userId = user ? user.id : null; 
}

const detailVisible = ref(false);
const currentRow = ref(null);

function handleRowClick(row, column, event) {
    currentRow.value = row;          // 保存当前行
    detailVisible.value = true;      // 打开弹窗
}

const tableRef = ref(null);

function handleDialogClosed() {
    currentRow.value = null;
    tableRef.value?.setCurrentRow();   // 不传参 = 清除当前行高亮
}

onMounted(async () => {
    console.log("userInfo = ", userInfo.useInfo)
    await getAdminUserS()
    await getListMsg()

    // 从「已绑定用户 - 提供健康建议」跳转过来时，自动选中对应用户
    const presetUserId = Number(route.params.id)
    if (presetUserId && route.name === 'Suggestion-Management') {
        const preset = AdminUser.value.find(u => u.id === presetUserId)
        if (preset) {
            formData.value.username = preset.username
            formData.value.userId = preset.id
        }
    }
})

</script>

<template>
    <div class="heard-div">
        <el-form :model="formData" label-width="90px" class="center-form">

            <el-form-item label="接收用户: ">
                <!-- <el-select v-model="formData.username" placeholder="输入已绑定的用户名" style="width:100%" filterable clearable> -->
                    <!-- <el-option label="Zone one" value="shanghai" /> -->
                    <!-- <el-option v-for="u in AdminUser" :label=u.username :value="u.username" />
                </el-select> -->

                <el-select v-model="formData.username" placeholder="输入已绑定的用户名" style="width:100%"  filterable  clearable
                     @change="handleUserChange">
                        <el-option v-for="u in AdminUser" :key="u.id" :label="u.username" :value="u.username">
                            <span style="float:left">{{ u.username }}</span>
                            <span style="float:right;color:#8492a6;font-size:13px">{{ u.email }}</span>
                        </el-option>
                </el-select>


            </el-form-item>

            <el-form-item label="标题:">
                <el-input v-model="formData.title" placeholder="建议标题" />
            </el-form-item>

            <el-form-item label="内容:">
                <!-- <el-input v-model="formData.datail" :rows="6" type="textarea" placeholder="建议详细内容" /> -->
                <ProEditorElementPlus v-model="formData.detail" :toolbar="toolbar" />
            </el-form-item>
            <div class="button-center">
                <el-form-item>
                    <el-button type="primary" @click="onSubmit">提交</el-button>
                    <el-button @click="formDataIsNull">清空</el-button>
                </el-form-item>
            </div>
        </el-form>
    </div>

    <el-divider class="divider" />

    <div class="SuggestionList">
        <el-table ref="tableRef" :data="listData" border style="width: 100%" highlight-current-row
            @row-click="handleRowClick">
            <el-table-column prop="username" label="接收用户" width="180" />
            <el-table-column prop="title" label="标题" width="180" show-overflow-tooltip />
            <!-- <el-table-column prop="datail" label="内容" show-overflow-tooltip /> -->
            <el-table-column prop="SendTime" label="发送时间" show-overflow-tooltip />
            <el-table-column label="状态">
                <template #default="{ row }">
                    <el-tag :type="statusOf(row.status).type">
                        <span>{{ statusOf(row.status).value }}</span>
                    </el-tag>
                </template>
            </el-table-column>
        </el-table>


        <el-dialog v-model="detailVisible" title="建议详情" width="600px" @closed="handleDialogClosed">
            <el-descriptions v-if="currentRow" :column="1" border>
                <el-descriptions-item label="接收用户">
                    {{ currentRow.username }}
                </el-descriptions-item>
                <el-descriptions-item label="标题">
                    {{ currentRow.title }}
                </el-descriptions-item>
                <el-descriptions-item label="内容">
                    <!-- 内容可能很长，保留换行 -->
                    <div style="white-space: pre-wrap; word-break: break-all;">
                        <div style="max-height: 30pc; overflow-y: auto;" v-html="sanitize(currentRow.detail)"></div>
                    </div>
                </el-descriptions-item>
                <el-descriptions-item label="发送时间">
                    {{ currentRow.SendTime }}
                </el-descriptions-item>
                <el-descriptions-item label="状态">
                    <el-tag :type="statusOf(currentRow.status).type">
                        {{ statusOf(currentRow.status).value }}
                    </el-tag>
                </el-descriptions-item>
            </el-descriptions>

            <template #footer>
                <el-button @click="detailVisible = false">关闭</el-button>
            </template>
        </el-dialog>

    </div>


</template>

<style lang="scss" scoped>
.heard-div {
    width: 100%;
    display: flex;
    justify-content: center;
    /* 水平居中 */

    .center-form {
        width: 50%;
        max-width: 50%;
        margin: 0 auto;
    }

    .button-center {
        display: flex;
        justify-content: center;
        width: 100%;
    }
}

.divider {
    width: 90%;
    margin: 20px 0;
}

.SuggestionList {
    width: 100%;
    height: auto;
    display: flex;
    justify-self: center;

}

.SuggestionList :deep(.el-table__row) {
    cursor: pointer;
}
</style>