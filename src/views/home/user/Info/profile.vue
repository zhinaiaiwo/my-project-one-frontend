<!-- 个人资料 -->

<script setup>

import { reactive, ref } from 'vue'
import dayjs from 'dayjs'

// do not use same name with ref
const user = reactive({
    id: 1,
    name: '张三',
    mail: '123456789@163.com',
    gender: '男', // 性别
    age: '', // 年龄
    phone: '132',
    DateOfBirth: '',   // 出生日期

    emergency: { id: 2, name: '李四', relationship: 1, phone: '12345678901', mail: '' },   // 应急联系人

    createTime: new Date().toISOString(),  // 注册时间（只读）
    updateTime: new Date().toISOString(),  // 更新时间 (每次更新自动填写)
})

const relationship = ref([
    { value: 1, label: '配偶' },
    { value: 2, label: '父亲' },
    { value: 3, label: '母亲' },
    { value: 4, label: '儿子' },
    { value: 5, label: '女儿' },
    { value: 6, label: '兄弟姐妹' },
    { value: 7, label: '朋友' },
    { value: 8, label: '其他' },

])


const onSubmit = () => {
    console.log('submit!', user)
}

const resetForm = () => {
    // formRef.value?.resetFields()
    console.log('清空!')
}


const value1 = ref('')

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
                        <el-date-picker v-model="user.DateOfBirth" type="date" value-format="YYYY-MM-DD"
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
                <el-input v-model="user.emergency.name" />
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
