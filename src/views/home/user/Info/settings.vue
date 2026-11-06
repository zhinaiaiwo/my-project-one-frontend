<!-- 更改密码 -->

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useInfoStores } from '@/stores/UserInfoStores'
import { updatePassword } from '@/request-API/Account.js'
import { ElMessage } from 'element-plus'

const userInfo = useInfoStores()
const router = useRouter()

const password = ref({
    oldPassword: '',
    newPassword: '',
    rePassword: '',
})

const onSubmit = async () => {
    // 提交信息
    // 验证完后转跳到 "/"
    // 失败给出提示

    await updatePassword(userInfo.useInfo.id, password.value).then((res) => {
        ElMessage.success(res ? res : "密码修改成功，请重新登录")
        userInfo.removeInfo()
        router.replace("/login")
    })

}


const resetForm = () => {
    password.value = {
        oldPassword: '',
        newPassword: '',
        rePassword: '',
    }
    router.replace('/')
}
</script>


<template>

    <div class="component-center">

        <h2 style="margin: 20px;">更改密码</h2>

        <el-form :model="user" label-width="auto" style="max-width: 600px">


            <el-form-item label="旧密码：">
                <el-input v-model="password.oldPassword" />
            </el-form-item>
            <el-form-item label="新密码：">
                <el-input v-model="password.newPassword" />
            </el-form-item>
            <el-form-item label="确认密码：">
                <el-input v-model="password.rePassword" />
            </el-form-item>

            <div class="button-center">
                <el-form-item>
                    <el-button type="primary" @click="onSubmit">提交</el-button>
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
}
</style>