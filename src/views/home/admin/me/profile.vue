<!-- 管理员的个人信息 -->


<script setup>

import { reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'

import temp from '@/assets/temp.jpg'


// do not use same name with ref
const user = reactive({
    id: 1,
    name: '张三',
    mail: '123456789@163.com',
    gender: '男', // 性别
    age: '', // 年龄
    phone: '132',
    DateOfBirth: '',   // 出生日期

    // createTime: new Date().toISOString(),  // 注册时间（只读）
    // updateTime: new Date().toISOString(),  // 更新时间 (每次更新自动填写)
})

// ==================== 2. 自动计算年龄 (基于 dayjs) ====================
watch(() => user.DateOfBirth, (newDate) => {
    if (!newDate) {
        user.age = ''
        return
    }

    // 使用 dayjs 精确计算年龄（考虑到今年生日是否已过）
    const birth = dayjs(newDate)
    const now = dayjs()
    let age = now.year() - birth.year()

    // 如果当前月份小于出生月份，或者月份相同但日期还没到，则年龄减 1
    if (now.month() < birth.month() || (now.month() === birth.month() && now.date() < birth.date())) {
        age--
    }

    user.age = age >= 0 ? age : 0
})

// ==================== 3. 证件照上传逻辑 ====================
const fileInputRef = ref(null)      // 隐藏的 input 引用
const previewUrl = ref(temp)          // 预览图地址
const selectedFile = ref(null)      // 实际的文件对象

// 触发文件选择
const triggerSelect = () => {
    fileInputRef.value?.click()
}

// 处理文件选择与校验
const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    // 校验格式
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
        ElMessage.error('仅支持 JPG / PNG 格式的图片')
        event.target.value = '' // 清空
        return
    }

    // 校验大小 (限制 5MB)
    if (file.size > 5 * 1024 * 1024) {
        ElMessage.error('图片大小不能超过 5MB')
        event.target.value = '' // 清空
        return
    }

    // 释放旧内存
    if (previewUrl.value) {
        URL.revokeObjectURL(previewUrl.value)
    }

    // 生成新预览
    selectedFile.value = file
    previewUrl.value = URL.createObjectURL(file)

    // 清空 input 的 value，保证下次选同一张图也能触发 change
    event.target.value = ''
}


// 删除照片
const removePhoto = (e) => {
    if (e) e.stopPropagation() // 阻止事件冒泡，防止触发重新选择
    selectedFile.value = null
    if (previewUrl.value) {
        URL.revokeObjectURL(previewUrl.value)
        previewUrl.value = ''
    }
}




const onSubmit = () => {
    console.log('submit!')



    // todo 提交
}

const resetForm = () => {
    // formRef.value?.resetFields()
    console.log('清空!')




    // todo 清空
}

</script>

<template>
    <div class="component-center">

        <h2 style="margin: 20px;">个人资料</h2>

        <el-form :model="user" label-width="auto" style="max-width: 600px">

            <el-divider>
                <span>账号基本信息</span>
            </el-divider>

            <!-- ================= 新增：证件照上传区 ================= -->
            <div class="photo-upload-wrapper">
                <!-- 1. 隐藏的 input 标签，绑定 ref 和 change 事件 -->
                <input type="file" ref="fileInputRef" accept="image/jpeg,image/png" style="display: none;"
                    @change="handleFileChange" />

                <!-- 2. 点击触发 triggerSelect -->
                <div class="id-photo-box" @click="triggerSelect">

                    <!-- 未上传状态 -->
                    <template v-if="!previewUrl">
                        <el-icon class="photo-icon">
                            <Plus />
                        </el-icon>
                        <span class="photo-text">上传证件照</span>
                        <span class="photo-tip">支持 JPG/PNG</span>
                    </template>

                    <!-- 已上传预览状态 -->
                    <template v-else>
                        <img :src="previewUrl" class="preview-img" alt="证件照" />
                        <!-- 悬浮遮罩 -->
                        <div class="photo-mask">
                            <span>点击更换</span>
                            <!-- 加上 .stop 阻止冒泡，防止点击删除时又弹出选择文件 -->
                            <el-icon class="delete-icon" @click.stop="removePhoto">
                                <Delete />
                            </el-icon>
                        </div>
                    </template>

                </div>
            </div>
            <!-- ===================================================== -->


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

/* ================= 新增：证件照上传区样式 ================= */
.photo-upload-wrapper {
    display: flex;
    justify-content: center;
    /* 整体居中 */
    margin-bottom: 30px;
    margin-top: 10px;
}

.id-photo-box {
    width: 120px;
    /* 证件照典型宽度 */
    height: 160px;
    /* 3:4 比例 */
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

    /* 👇 加上这两行，解决全屏点击问题 */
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
    /* 让提示字稍微小一点 */
}

/* ===== 新增：图片预览与遮罩层 ===== */
.preview-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* 保证图片铺满不拉伸 */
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
    /* 红色删除图标 */
    cursor: pointer;
    transition: transform 0.2s;
}

.delete-icon:hover {
    transform: scale(1.2);
}
</style>
