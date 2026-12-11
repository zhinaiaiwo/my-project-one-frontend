<!-- 个人资料 -->

<script setup>

import { ref, onMounted, watch } from 'vue'
import { useInfoStores } from '@/stores/UserInfoStores'
import { getUserProFile, updateUsers } from '@/request-API/Account.js'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

const useInfo = useInfoStores()

const formRef = ref(null)
const originalMail = ref('')

const rules = {
    mail: [
        { required: true, message: '邮箱不能为空', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱', trigger: ['blur', 'change'] },
    ],
}

// 出生日期不能晚于今天
const disabledFutureDate = (date) => date.getTime() > Date.now()

// do not use same name with ref
const user = ref({
    id: null,
    name: '',
    mail: '',
    gender: '男', // 性别
    age: null, // 年龄
    phone: '',
    dateOfBirth: null,   // 出生日期

    emergency: { name: '', relationship: 'SPOUSE', phone: '', mail: '' },   // 应急联系人

})

const relationship = ref([
    { value: 'SPOUSE', label: '配偶' },
    { value: 'FATHER', label: '父亲' },
    { value: 'MOTHER', label: '母亲' },
    { value: 'SON', label: '儿子' },
    { value: 'DAUGHTER', label: '女儿' },
    { value: 'SIBLINGS', label: '兄弟姐妹' },
    { value: 'FRIEND', label: '朋友' },
    { value: 'OTHER', label: '其他' },

])

const loading = ref(false)
const saving = ref(false)

const getUserDeta = async () => {
    if (!useInfo.useInfo.id) return
    loading.value = true
    try {
        const res = await getUserProFile(useInfo.useInfo.id)
        if (!res.emergency) {
            user.value = {
                id: res.id,
                name: res.name,
                mail: res.mail,
                gender: res.gender || '男',
                age: res.age ?? null,
                phone: res.phone || '',
                dateOfBirth: res.dateOfBirth || null,
                emergency: { name: '', relationship: 'SPOUSE', phone: '', mail: '' },
            }
        } else {
            user.value = res
        }
        originalMail.value = res.mail || ''
    } catch (e) {
        console.log('读取个人资料失败', e)
    } finally {
        loading.value = false
    }
}

// 选择出生日期后即时计算年龄，最终以后端计算为准
watch(() => user.value.dateOfBirth, (value) => {
    if (!value) {
        user.value.age = null
        return
    }
    const birth = dayjs(value)
    const now = dayjs()
    let age = now.year() - birth.year()
    if (now.month() < birth.month() || (now.month() === birth.month() && now.date() < birth.date())) {
        age--
    }
    user.value.age = age >= 0 ? age : null
})


const onSubmit = async () => {
    if (!user.value.id || !formRef.value) return

    try {
        await formRef.value.validate()
    } catch (e) {
        return
    }

    const emergency = user.value.emergency || { name: '', relationship: 'SPOUSE', phone: '', mail: '' }
    if (emergency.name && !emergency.phone && !emergency.mail) {
        ElMessage.warning('若想添加应急联系人，请至少填写电话或邮箱')
        return
    }

    const mailChanged = (user.value.mail || '').trim().toLowerCase()
        !== (originalMail.value || '').trim().toLowerCase()

    saving.value = true
    try {
        const res = await updateUsers({
            id: user.value.id,
            name: user.value.name,
            mail: user.value.mail,
            gender: user.value.gender,
            phone: user.value.phone,
            dateOfBirth: user.value.dateOfBirth || null,
            emergency: {
                name: emergency.name || '',
                relationship: emergency.relationship || 'OTHER',
                phone: emergency.phone || '',
                mail: emergency.mail || '',
            },
        })
        if (res) {
            user.value = res.emergency
                ? res
                : { ...res, emergency: { name: '', relationship: 'SPOUSE', phone: '', mail: '' } }
        }
        ElMessage.success(mailChanged
            ? '个人信息已保存，邮箱已更新，下次登录请使用新邮箱'
            : '个人信息已保存')
        await getUserDeta()
    } catch (e) {
        console.log('保存个人资料失败', e)
    } finally {
        saving.value = false
    }
}

const resetForm = async () => {
    await getUserDeta()
    formRef.value?.clearValidate()
}

onMounted(async () => {
    console.log("useInfo = ", useInfo.useInfo)
    console.log("user = ", user.value)
    await getUserDeta()
})

</script>

<template>
    <div class="component-center" v-loading="loading">

        <h2 style="margin: 20px;">个人资料</h2>

        <el-form ref="formRef" :model="user" :rules="rules" label-width="auto" style="max-width: 600px">

            <el-divider>
                <span>账号基本信息</span>
            </el-divider>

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

            <el-form-item label="手机">
                <el-input v-model="user.phone" placeholder="输入手机号" />
            </el-form-item>



            <el-divider>
                <span>应急联系人</span>
            </el-divider>

            <el-form-item label="姓名：">
                <el-input v-model="user.emergency.name" placeholder="应急联系人的姓名" />
            </el-form-item>

            <el-form-item label="关系">
                <el-select v-model="user.emergency.relationship" placeholder="Select" style="width: 240px">
                    <el-option v-for="item in relationship" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </el-form-item>

            <el-form-item label="电话：">
                <el-input v-model="user.emergency.phone" placeholder="应急联系人的电话" />
            </el-form-item>
            <el-form-item label="邮箱：">
                <el-input v-model="user.emergency.mail" placeholder="应急联系人的邮箱" />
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
    /* justify-content: center; */
    padding: 20px;
    height: 100%;


    .button-center {
        display: flex;
        justify-content: center;
        width: 100%;
    }

    .form-tip {
        width: 100%;
        color: #909399;
        font-size: 12px;
        line-height: 1.5;
        margin-top: 4px;
    }

    .mail-field {
        width: 100%;
    }
}
</style>
