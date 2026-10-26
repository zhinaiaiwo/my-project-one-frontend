<!-- 管理员登录 -->

<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { Key, Lock, Message } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

// 验证码倒计时
const countM = ref(0)

const loginForm = ref({
    email: '',
    password: '',
    VerificationCode: '',
    LoginType: 'password',
    userType: 'admin' // 用户类型，默认为管理员
})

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


const getCode = () => {
    // 获取验证码，并提示
    console.log('获取验证码')
    // 调用方法更改倒计时
    timeSelectProps()
}


const Login = () => {
    console.log("loginForm = ", loginForm.value)
}

const registerPush = () => {
    console.log("转跳注册")
    router.push('/register')
}


</script>

<template>
    <div class="login-container">
        <el-card class="login-box">
            <h2 class="title">智能健康管理分析系统</h2>
            <p class="card-name">健康管理员登录</p>

            <el-form :model="loginForm" >
                <el-form-item prop="mail">
                    <el-input v-model="loginForm.mail" placeholder="邮箱" :prefix-icon="Message" />
                </el-form-item>

                <el-form-item label="登陆方式:" label-position="right">
                    <el-radio-group v-model="loginForm.LoginType" aria-label="label position">
                        <el-radio-button value="password"
                            @click="loginForm.VerificationCode = ''">密码登录</el-radio-button>
                        <el-radio-button value="VerificationCode"
                            @click="loginForm.password = ''">验证码登录</el-radio-button>
                    </el-radio-group>
                </el-form-item>

                <el-form-item v-if="loginForm.LoginType === 'password'" prop="password">
                    <el-input type="password" v-model="loginForm.password" placeholder="密码" :prefix-icon="Lock"
                        @keyup.enter="Login"  show-password />
                </el-form-item>

                <el-form-item v-else prop="VerificationCode">
                    <div class="code-col">
                        <el-input v-model="loginForm.VerificationCode" placeholder="验证码" :prefix-icon="Key"
                            @keyup.enter="Login" />
                        <el-button :disabled="countM > 0" @click="getCode"> {{ countM > 0 ? `${countM} s` : '获取验证码' }}
                        </el-button>
                    </div>
                </el-form-item>

                <!-- <div class="button-center"> -->
                <el-form-item>
                    <!-- <div class="button-center"> -->
                    <el-button style="width: 80%; margin: 10px auto;" type="primary" @click="Login" >登录</el-button>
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