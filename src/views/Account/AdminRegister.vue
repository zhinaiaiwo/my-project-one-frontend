<!-- 管理员注册 -->

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus'
import { Key } from '@element-plus/icons-vue'
import { userRegister, getCdoeRegister } from '@/request-API/Account.js'

const router = useRouter()


const registerForm = ref({
    email: '',
    verificationCode: '',  // 验证码
    username: '',
    password: '',
    invitationCode: '',  // 邀请码
    userType: 'admin'  // 用户类型，默认为管理员
})

const countM = ref(0)
let timetr = null
const timeSelectProps = () => {
    countM.value = 60
    timetr = setInterval(() => {
        countM.value--
        if (countM.value <= 0) {
            clearInterval(timetr)
            timetr = null
        }
    }, 1000)
}

onBeforeUnmount(() => {
    if (timetr) clearInterval(timetr)
})


const getCode = async () => {
    // 获取验证码，并提示
    console.log('获取验证码 ', registerForm.value.email)
    try {
        await registerFormRef.value.validateField('email')
    } catch (error) {
        return
    }
    // 调用方法更改倒计时
    timeSelectProps()


    try {
        let re = await getCdoeRegister(registerForm.value.email)
        console.log('后端返回的 re 是:', re)

        let msg = re?.data?.data || re?.data || re || '验证码发送成功'
        ElMessage.success(msg)

    } catch (error) {
        console.error('请求发生严重错误:', error)
    }
}

const UseRegister = async () => {
    // 用户注册
    console.log("用户注册")
    console.log("registerForm = ", registerForm.value)

    // 1. 防御性判断：确保表单已经挂载
    if (!registerFormRef.value) return

    try {
        // 2. 🌟 核心：触发全局校验（挨个检查 rules 里的规则）
        await registerFormRef.value.validate()

        // 3. 如果代码能走到这里，说明所有输入框都合法，校验全部通过！
        isSubmitting.value = true // 开启按钮 loading，防止重复点击
        console.log("校验通过，准备提交的数据：", registerForm.value)


        // 4. 在这里写你的 Axios 请求发送给后端
        // await axios.post('/api/register', registerForm)
        let resp = await userRegister(registerForm.value)

        // 5. 成功后提示并跳转（假设你引入了 ElMessage）
        ElMessage.success('注册成功')
        router.push('/admin-login')

    } catch (error) {
        // 6. 如果用户填错了，或者没填全，会进入 catch
        // 此时表单会自动把出错的输入框标红并提示，你不需要额外写弹窗
        console.log("表单校验未通过", error)
    } finally {
        // 7. 无论成功还是失败，最终都要关闭 loading 状态
        isSubmitting.value = false
    }
}

const registerFormRef = ref(null)
const isSubmitting = ref(false)

const Password = (rule, value, callback) => {
    if (!value) {
        callback(new Error('密码不能为空'));
    } else if (value.length < 8 || value.length > 16) {
        callback(new Error('密码长度需在 8-16 位之间'));
    } else if (!/[0-9]/.test(value)) {
        callback(new Error('密码必须包含至少一个数字'));
    } else if (!/[a-zA-Z]/.test(value)) {
        callback(new Error('密码必须包含至少一个字母'));
    } else {
        callback(); // 校验通过
    }
}

const rules = {
    username: [
        { required: true, message: "姓名不能为空", trigger: 'blur' },
    ],

    email: [
        { required: true, message: "邮箱不能为空", trigger: 'blur' },
        { type: 'email', message: "请输入正确的邮箱", trigger: 'blur' },
    ],

    verificationCode: [
        { required: true, message: "请填写邮箱验证码", trigger: 'blur' },
    ],

    password: [
        { required: true, message: "密码不能为空", trigger: 'blur' },
        { validator: Password, trigger: 'blur' }
    ],

    invitationCode: [
        { required: true, message: "邀请码不能为空", trigger: 'blur' },
    ],

}


</script>

<template>
    <div class="login-container">
        <el-card class="box">
            <h2 class="title">用户注册</h2>

            <el-form :model="registerForm" label-width="80px" :rules="rules" ref="registerFormRef">
                <el-form-item label="姓名：" prop="username">
                    <el-input v-model="registerForm.username" placeholder="请输入姓名" />
                </el-form-item>

                <el-form-item label="邮箱：" prop="email">
                    <el-input v-model="registerForm.email" placeholder="请输入邮箱" />
                </el-form-item>

                <el-form-item label="验证码：" prop="verificationCode">
                    <div class="code-col">
                        <el-input v-model="registerForm.verificationCode" placeholder="邮箱验证码" />
                        <el-button :disabled="countM > 0" @click="getCode"> {{ countM > 0 ? `${countM} s` : '获取验证码' }}
                        </el-button>
                    </div>

                </el-form-item>

                <el-form-item label="密码：" prop="password">
                    <el-input v-model="registerForm.password" placeholder="请输入密码" show-password />
                </el-form-item>

                <el-form-item label="邀请码：" prop="invitationCode">
                    <el-input v-model="registerForm.invitationCode" placeholder="输入管理员邀请码" :prefix-icon="Key" />
                </el-form-item>

                <el-form-item>
                    <!-- <div class="button-center"> -->
                    <el-button style="width: 80%; margin: 8px auto;" type="primary" @click="UseRegister"
                        :loading="isSubmitting">注册</el-button>
                    <el-button style="width: 80%; margin: 8px auto; border-style: solid;" type="primary" dashed
                        @click="$router.push('admin-login')">返回管理员登录</el-button>
                    <!-- </div> -->
                </el-form-item>
            </el-form>


        </el-card>
    </div>
</template>

<style lang="scss" scoped>
.login-container {
    height: 100vh;
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #67deea 0%, #764ba2 100%);


    .box {
        width: 500px;

        .title {
            text-align: center;
            margin-bottom: 10px;
            color: #333;
        }


        .code-col {
            display: flex;
            gap: 8px;
            width: 100%;

            el-input {
                flex: 1;
            }
        }
    }
}
</style>