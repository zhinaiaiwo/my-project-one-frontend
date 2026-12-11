<!-- 管理员的个人信息 -->

<script setup>

import { reactive, ref, watch, onMounted } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'

import { getUserProFile, updateUsers } from '@/request-API/Account.js'
import { uploadAvatar } from '@/request-API/upload.js'
import { useInfoStores } from '@/stores/UserInfoStores'

const userInfo = useInfoStores()

const user = reactive({
    id: null,
    name: '',
    mail: '',
    gender: '男',
    age: '',
    phone: '',
    dateOfBirth: '',
    avatar: '',
})

const loading = ref(false)
const saving = ref(false)
const formRef = ref(null)
const originalMail = ref('')

const rules = {
    mail: [
        { required: true, message: '邮箱不能为空', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱', trigger: ['blur', 'change'] },
    ],
}

const disabledFutureDate = (date) => date.getTime() > Date.now()

// ==================== 自动计算年龄 (基于 dayjs) ====================
watch(() => user.dateOfBirth, (newDate) => {
    if (!newDate) {
        user.age = ''
        return
    }

    const birth = dayjs(newDate)
    const now = dayjs()
    let age = now.year() - birth.year()

    if (now.month() < birth.month() || (now.month() === birth.month() && now.date() < birth.date())) {
        age--
    }

    user.age = age >= 0 ? age : 0
})

// ==================== 证件照上传逻辑 ====================
const fileInputRef = ref(null)
const previewUrl = ref('')
const selectedFile = ref(null)

const triggerSelect = () => {
    fileInputRef.value?.click()
}

const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        ElMessage.error('仅支持 JPG / PNG / WEBP 格式的图片')
        event.target.value = ''
        return
    }

    if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片大小不能超过 5MB')
        event.target.value = ''
        return
    }

    if (previewUrl.value && previewUrl.value.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl.value)
    }

    selectedFile.value = file
    previewUrl.value = URL.createObjectURL(file)
    event.target.value = ''
}

const removePhoto = (e) => {
    if (e) e.stopPropagation()
    selectedFile.value = null
    if (previewUrl.value && previewUrl.value.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl.value)
    }
    previewUrl.value = ''
    user.avatar = ''
}

// ==================== 读取 / 提交 ====================
const loadProfile = async () => {
    if (!userInfo.useInfo.id) return
    loading.value = true
    try {
        const res = await getUserProFile(userInfo.useInfo.id)
        Object.assign(user, {
            id: res.id,
            name: res.name,
            mail: res.mail,
            gender: res.gender || '男',
            age: res.age ?? '',
            phone: res.phone || '',
            dateOfBirth: res.dateOfBirth || '',
            avatar: res.avatar || '',
        })
        previewUrl.value = res.avatar || ''
        originalMail.value = res.mail || ''
    } catch (e) {
        console.log('读取个人信息失败', e)
    } finally {
        loading.value = false
    }
}

const onSubmit = async () => {
    if (!user.id || !formRef.value) return

    try {
        await formRef.value.validate()
    } catch (e) {
        return
    }

    const mailChanged = (user.mail || '').trim().toLowerCase()
        !== (originalMail.value || '').trim().toLowerCase()

    saving.value = true
    try {
        if (selectedFile.value) {
            const uploaded = await uploadAvatar(selectedFile.value)
            user.avatar = uploaded.url
            previewUrl.value = uploaded.url
            selectedFile.value = null
        }

        await updateUsers({
            id: user.id,
            name: user.name,
            mail: user.mail,
            gender: user.gender,
            age: user.age,
            phone: user.phone,
            dateOfBirth: user.dateOfBirth || null,
            avatar: user.avatar,
        })
        userInfo.setInfo({ avatar: user.avatar })
        ElMessage.success(mailChanged
            ? '个人信息已保存，邮箱已更新，下次登录请使用新邮箱'
            : '个人信息已保存')
        await loadProfile()
    } catch (e) {
        console.log('保存个人信息失败', e)
    } finally {
        saving.value = false
    }
}

const resetForm = async () => {
    selectedFile.value = null
    await loadProfile()
    formRef.value?.clearValidate()
}

onMounted(loadProfile)

</script>

<template>
    <div class="component-center" v-loading="loading">

        <h2 style="margin: 20px;">个人资料</h2>

        <el-form ref="formRef" :model="user" :rules="rules" label-width="auto" style="max-width: 600px">

            <el-divider>
                <span>账号基本信息</span>
            </el-divider>

            <!-- 证件照上传区 -->
            <div class="photo-upload-wrapper">
                <input type="file" ref="fileInputRef" accept="image/jpeg,image/png,image/webp" style="display: none;"
                    @change="handleFileChange" />

                <div class="id-photo-box" @click="triggerSelect">
                    <template v-if="!previewUrl">
                        <el-icon class="photo-icon">
                            <Plus />
                        </el-icon>
                        <span class="photo-text">上传证件照</span>
                        <span class="photo-tip">支持 JPG/PNG</span>
                    </template>

                    <template v-else>
                        <img :src="previewUrl" class="preview-img" alt="证件照" />
                        <div class="photo-mask">
                            <span>点击更换</span>
                            <el-icon class="delete-icon" @click.stop="removePhoto">
                                <Delete />
                            </el-icon>
                        </div>
                    </template>
                </div>
            </div>

            <el-form-item label="姓名：">
                <el-input v-model="user.name" disabled />
            </el-form-item>

            <el-form-item label="性别：">
                <el-radio-group v-model="user.gender">
                    <el-radio value="男">男</el-radio>
                    <el-radio value="女">女</el-radio>
                </el-radio-group>
            </el-form-item>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="出生日期：">
                        <el-date-picker v-model="user.dateOfBirth" type="date" value-format="YYYY-MM-DD"
                            :disabled-date="disabledFutureDate" placeholder="选择出生日期" size="default" />
                    </el-form-item>
                </el-col>

                <el-col :span="12">
                    <el-form-item label="年龄：">
                        <el-input v-model.number="user.age" placeholder="会自己算，不用自己填" disabled />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-form-item label="邮箱：" prop="mail">
                <div class="mail-field">
                    <el-input v-model="user.mail" placeholder="输入邮箱" />
                    <div class="form-tip">邮箱是登录账号，修改后请使用新邮箱登录</div>
                </div>
            </el-form-item>

            <el-form-item label="手机：">
                <el-input v-model="user.phone" placeholder="输入手机号" />
            </el-form-item>

            <div class="button-center">
                <el-form-item>
                    <el-button type="primary" :loading="saving" @click="onSubmit">提交</el-button>
                    <el-button @click="resetForm">取消</el-button>
                </el-form-item>
            </div>
        </el-form>
    </div>

</template>

<style scoped>
.component-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    height: 100%;

    .button-center {
        display: flex;
        justify-content: center;
        width: 100%;
    }

    .mail-field {
        width: 100%;
    }

    .form-tip {
        color: #909399;
        font-size: 12px;
        line-height: 1.5;
        margin-top: 4px;
    }
}

/* ================= 证件照上传区样式 ================= */
.photo-upload-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: 30px;
    margin-top: 10px;
}

.id-photo-box {
    width: 120px;
    height: 160px;
    border: 1px dashed #dcdfe6;
    border-radius: 8px;
    background-color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    position: relative;
    overflow: hidden;
}

.id-photo-box:hover {
    border-color: #409eff;
    color: #409eff;
}

.photo-icon {
    font-size: 28px;
    color: #8c939d;
    margin-bottom: 8px;
}

.id-photo-box:hover .photo-icon,
.id-photo-box:hover .photo-text {
    color: #409eff;
}

.photo-text {
    font-size: 14px;
    color: #606266;
}

.photo-tip {
    font-size: 12px;
    color: #c0c4cc;
    margin-top: 4px;
    transform: scale(0.9);
}

.preview-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.photo-mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
    font-size: 13px;
}

.id-photo-box:hover .photo-mask {
    opacity: 1;
}

.delete-icon {
    margin-top: 10px;
    font-size: 18px;
    color: #f56c6c;
    cursor: pointer;
    transition: transform 0.2s;
}

.delete-icon:hover {
    transform: scale(1.2);
}
</style>
