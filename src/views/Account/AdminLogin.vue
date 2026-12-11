<!-- 管理员登录 -->

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { Key, Lock, Message } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useInfoStores } from '@/stores/UserInfoStores.js'
import { UseTokenStores } from '@/stores/tokenSrores.js'
import { getCodeBack, UserLogin } from '@/request-API/Account.js'

const router = useRouter()
const infoStore = useInfoStores()
const tokenStore = UseTokenStores()

// 验证码倒计时
const countM = ref(0)

const LoginFormRef = ref(null)
const loginForm = ref({
    email: '',
    password: '',
    verificationCode: '',
    loginType: 'password',
    userType: 'admin' // 用户类型，默认为管理员
})

const rules = {

    email: [
        { required: true, message: "邮箱不能为空", trigger: 'blur' },
        { type: 'email', message: "请输入正确的邮箱", trigger: 'blur' },
    ]

}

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
    console.log('获取验证码')
    try {
        await LoginFormRef.value.validate()
    } catch (error) {
        // 校验失败：Element Plus 已经自动在输入框下面飘红字了，这里不用弹窗
        return // 直接结束函数，不发请求
    }
    // 调用方法更改倒计时
    timeSelectProps()

    try {
        let re = await getCodeBack(loginForm.value.email)
        console.log('后端返回的 re 是:', re)

        // 如果 re 是 undefined，这里会直接跳过赋值
        let msg = re?.data?.data || re?.data || '验证码发送成功'
        ElMessage.success(msg)

    } catch (error) {
        console.error('请求发生严重错误:', error) 
        ElMessage.error('获取验证码失败，请检查网络或控制台')
    }
}


const Login = async () => {
    console.log("loginForm = ", loginForm.value)

    try {
        await LoginFormRef.value.validate()
    } catch (error) {
        // 校验失败：Element Plus 已经自动在输入框下面飘红字了，这里不用弹窗
        console.warn('表单校验未通过', error)
        return // 直接结束函数，不发请求
    }

    // 2. 校验通过，单独请求接口
    try {
        console.log("登录请求参数：", loginForm.value)
        const rs = await UserLogin(loginForm.value)
        console.log("userLogin = ", rs)

        if (!rs?.accessToken) {
            ElMessage.error('登录失败：服务端未返回登录凭证')
            return
        }

        tokenStore.setTokens(rs.accessToken, rs.refreshToken)
        infoStore.setInfo({
            id: rs.id,
            username: rs.username,
            avatar: rs.avatar,
            type: rs.type,
        })
        ElMessage.success('登录成功')
        router.replace('/admin/UserManagement')

    } catch (error) {
        // 接口请求失败：这里必须弹窗提示用户，比如账号密码错误、网络超时
        console.error("登录请求失败:", error)
        ElMessage.error(error?.response?.data?.message || '登录失败，请重试')
    } finally {
        console.log("登录请求完成")
    }
}

const registerPush = () => {
    console.log("转跳注册")
    router.push('/admin-register')
}


</script>

<template>
    <div class="login-container">
        <el-card class="login-box">
            <h2 class="title">智能健康管理分析系统</h2>
            <p class="card-name">健康管理员登录</p>

            <el-form :model="loginForm" :rules="rules" ref="LoginFormRef">
                <el-form-item prop="email">
                    <el-input v-model="loginForm.email" placeholder="邮箱" :prefix-icon="Message" />
                </el-form-item>

                <el-form-item label="登陆方式:" label-position="right">
                    <el-radio-group v-model="loginForm.loginType" aria-label="label position">
                        <el-radio-button value="password"
                            @click="loginForm.verificationCode = ''">密码登录</el-radio-button>
                        <el-radio-button value="verificationCode"
                            @click="loginForm.password = ''">验证码登录</el-radio-button>
                    </el-radio-group>
                </el-form-item>

                <el-form-item v-if="loginForm.loginType === 'password'" prop="password">
                    <el-input type="password" v-model="loginForm.password" placeholder="密码" :prefix-icon="Lock"
                        @keyup.enter="Login" show-password />
                </el-form-item>

                <el-form-item v-else prop="verificationCode">
                    <div class="code-col">
                        <el-input v-model="loginForm.verificationCode" placeholder="验证码" :prefix-icon="Key"
                            @keyup.enter="Login" />
                        <el-button :disabled="countM > 0" @click="getCode"> {{ countM > 0 ? `${countM} s` : '获取验证码' }}
                        </el-button>
                    </div>
                </el-form-item>

                <!-- <div class="button-center"> -->
                <el-form-item>
                    <!-- <div class="button-center"> -->
                    <el-button style="width: 80%; margin: 10px auto;" type="primary" @click="Login">登录</el-button>
                    <!-- <el-button style="width: 80%; margin: 10px auto; border-style: solid;" type="primary" dashed
                        @click="registerPush">注册账号</el-button> -->
                    <!-- </div> -->
                </el-form-item>
                <!-- </div> -->
            </el-form>

            <div class="admin-link">
                <span>普通用户？</span>
                <el-link type="primary" @click="$router.push('/login')">用户登录</el-link>
                <span style="margin: 0 8px">|</span>
                <el-link type="warning" @click="$router.push('/admin-register')">管理员注册</el-link>
            </div>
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

    .login-box {
        width: 400px;


        .title {
            text-align: center;
            margin-bottom: 10px;
            color: #333;
        }

        .card-name {
            text-align: center;
            margin-bottom: 8px;
            color: #d9534f;
            font-size: 14px;
            font-weight: 600;
        }

        .code-col {
            display: flex;
            gap: 8px;
            width: 100%;

            el-input {
                flex: 1;
            }
        }



        .button-center {
            display: flex;
            justify-content: center;
            // width: 100%;
        }

        .admin-link {
            text-align: center;
            margin-top: 8px;
            font-size: 13px;
            color: #666;
        }
    }
}
</style>