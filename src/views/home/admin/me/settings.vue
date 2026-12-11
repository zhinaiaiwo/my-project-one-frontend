<!-- 更改密码（管理员） -->

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useInfoStores } from '@/stores/UserInfoStores'
import { UseTokenStores } from '@/stores/tokenSrores'
import { updatePassword } from '@/request-API/Account.js'

const router = useRouter()
const userInfo = useInfoStores()
const tokenStore = UseTokenStores()
const submitting = ref(false)

const password = ref({
    oldPassword: '',
    newPassword: '',
    rePassword: '',
})

const validate = () => {
    if (!password.value.oldPassword) {
        ElMessage.warning('请输入旧密码')
        return false
    }
    if (!/^(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9]{8,16}$/.test(password.value.newPassword)) {
        ElMessage.warning('新密码必须为 8~16 位，且同时包含字母和数字')
        return false
    }
    if (password.value.newPassword !== password.value.rePassword) {
        ElMessage.warning('两次输入的新密码不一致')
        return false
    }
    return true
}

const onSubmit = async () => {
    if (!validate()) return

    submitting.value = true
    try {
        const message = await updatePassword(userInfo.useInfo.id, password.value)
        ElMessage.success(message || '密码修改成功，请重新登录')
        tokenStore.clearTokens()
        userInfo.removeInfo()
        router.replace('/admin-login')
    } catch (e) {
        console.log('修改密码失败', e)
    } finally {
        submitting.value = false
    }
}

const resetForm = () => {
    password.value = { oldPassword: '', newPassword: '', rePassword: '' }
    router.push('/admin/UserManagement')
}
</script>


<template>
    <div class="component-center">
        <h2 style="margin: 20px;">更改密码</h2>

        <el-form :model="password" label-width="auto" style="max-width: 600px">
            <el-form-item label="旧密码：">
                <el-input v-model="password.oldPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="新密码：">
                <el-input v-model="password.newPassword" type="password" show-password
                    placeholder="8~16 位，包含字母和数字" />
            </el-form-item>
            <el-form-item label="确认密码：">
                <el-input v-model="password.rePassword" type="password" show-password />
            </el-form-item>

            <div class="button-center">
                <el-form-item>
                    <el-button type="primary" :loading="submitting" @click="onSubmit">提交</el-button>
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
}
</style>
