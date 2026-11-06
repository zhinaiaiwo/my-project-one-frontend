<!-- 个人资料 -->

<script setup>

import { reactive, ref, onMounted } from 'vue'
import { useInfoStores } from '@/stores/UserInfoStores'
import { getUserProFile, updateUsers } from '@/request-API/Account.js'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

const useInfo = useInfoStores()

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
    { value: 'SOM', label: '儿子' },
    { value: 'DAUGHTER', label: '女儿' },
    { value: 'SIBLINGS', label: '兄弟姐妹' },
    { value: 'FRIEND', label: '朋友' },
    { value: 'OTHER', label: '其他' },

])

const getUserDeta = async () => {
    await getUserProFile(useInfo.useInfo.id).then((res) => {
        console.log("res = ", res)
        if (res.emergency === null) {
            user.value = {
                id: res.id,
                name: res.name,
                mail: res.mail,
                gender: res.gender, // 性别
                age: res.age, // 年龄
                phone: res.phone,
                dateOfBirth: res.dateOfBirth,   // 出生日期

                emergency: { name: '', relationship: 'SPOUSE', phone: '', mail: '' },   // 应急联系人
            }
            console.log("user = ", user.value)
        } else if (res.emergency != null) {
            user.value = res
        }
    })
}


const onSubmit = async () => {
    console.log('submit!', user)

    await updateUsers(user.value).then((res) => {
        // location.reload()
        console.log("res = ", res)
        if (res.emergency === null) {
            user.value = {
                id: res.id,
                name: res.name,
                mail: res.mail,
                gender: res.gender, // 性别
                age: res.age, // 年龄
                phone: res.phone,
                dateOfBirth: res.dateOfBirth,   // 出生日期

                emergency: { name: '', relationship: 'SPOUSE', phone: '', mail: '' },   // 应急联系人
            }
            console.log("user = ", user.value)


            if (user.value.emergency.name == '' && user.value.emergency.phone == '' && user.value.emergency.mail == '') {
                console.log("草拟吗")
                return
            }

            if (user.value.emergency.name == '' || (user.value.emergency.phone == '' && user.value.emergency.mail == '')) {
                ElMessage.warning("若想添加应急联系人请完善应急联系人信息")
                return
            }

        } else if (res.emergency != null) {
            user.value = res
        }
    })

}

const resetForm = async () => {
    // formRef.value?.resetFields()
    console.log('清空!')
    await getUserDeta()

}


const value1 = ref('')

onMounted(async () => {
    console.log("useInfo = ", useInfo.useInfo)
    console.log("user = ", user.value)
    await getUserDeta()
})

</script>

<template>
    <div class="component-center">

        <h2 style="margin: 20px;">个人资料</h2>

        <el-form :model="user" label-width="auto" style="max-width: 600px">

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
                            placeholder="选择出生日期" size="default" />
                    </el-form-item>
                </el-col>

                <el-col :span="12">
                    <el-form-item label="年龄：">
                        <el-input v-model.number="user.age" placeholder="会自己算，不用自己填" disabled />
                    </el-form-item>
                </el-col>

            </el-row>

            <el-form-item label="邮箱：">
                <el-input v-model="user.mail" placeholder="输入邮箱" />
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
