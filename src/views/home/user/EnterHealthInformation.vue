<!-- 录入(查询)身体健康信息 -->

<script setup>
import dayjs from 'dayjs'
import { reactive, ref, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'
import { useInfoStores } from '@/stores/UserInfoStores'
import { submitHealthInformation, EnterHealthDatalist, deleteInformation } from '@/request-API/EnterHealth.js'

const useInfo = useInfoStores()

const HealthInformation = ref({
    // id   (被录入人的id)
    userId: null,
    // 姓名
    username: '自己',
    // 身高     (m)
    Height: '',
    // 体重     (kg)
    Weight: '',
    // 舒张压   (高压   mmHg)
    DiastolicPressure: '',
    // 收缩压   （低压  mmHg）
    SystolicBloodPressure: '',
    // 血糖     (mmol/L)
    BloodSugar: '',
    // 心率     (次/分)
    HeartRate: '',
    // 血样饱和度 (%)
    BloodOxygen: '',
    // Bmi  BMI=体重(kg)÷身高(m)2  (kg/m2)
    BMI: '',
    // 睡眠时长     (h)
    sleepTime: '',
    // 睡眠质量     (单选，优、良、差)
    sleepQuality: 'Good',

    // 状态快照（点选，比打字快）
    // 症状：['头晕', '心悸']
    symptoms: ['None'],
    // 是否服药（布尔）
    isMedicationTaken: true,
    // 是否空腹测量
    isFasting: true,

    updateBy: null,


    // 来源  (系统自动补充)
    recorderId: null,
    // 备注
    Remark: '',
    // 记录时间, 自动生成, 后端生成
    // RecordTime: new Date().toISOString(),
})

const symptomsMap = [
    { value: 'None', label: '无' },
    { value: 'headache', label: '头痛' },
    { value: 'dizziness', label: '头晕' },
    { value: 'palpitations', label: '心悸' },
    { value: 'fatigue', label: '乏力' },
    { value: 'chest_tightness', label: '胸闷' },
    { value: 'nausea', label: '恶心' },
    { value: 'shortness_breath', label: '气短' },
    { value: 'limb_numbness', label: '肢体麻木' },
    { value: 'insomnia', label: '失眠' },
    { value: 'others', label: '其他' },
]

const sleepMap = [
    { value: 'Excellent', label: '优秀' },
    { value: 'Good', label: '良好' },
    { value: 'Poor', label: "差" }
]

const formRef = ref(null)

const onSubmit = async () => {
    // 提交表单部分
    console.log('submit!')
    // let tim = new Date(HealthInformation.value.RecordTime)
    // let formattime = tim.toLocaleString('zh-cn', {
    //     hour12: false,
    //     timeZone: 'Asia/Shanghai'
    // })

    HealthInformation.value.recorderId = useInfo.useInfo.id;
    // let formattime = dayjs(HealthInformation.value.RecordTime).format('YYYY-MM-DD HH:mm:ss')

    if (!formRef.value) {

        console.error('formRef 未绑定')
        return
    }
    try {
        await formRef.value.validate()
        // 校验通过
        console.log('提交成功', HealthInformation.value)

        // 调用 API...
        let re = await submitHealthInformation(HealthInformation.value)
        ElMessage.success(re?.data?.message || '提交成功')
        resetForm()
        getTableData()

        return
    } catch (error) {
        // 校验失败
        console.log('校验失败', error)
        ElMessage.warning('请完善表单信息')
        return
    }

}

const resetForm = () => {
    formRef.value?.resetFields()
}

const tableData = ref([])

const getTableData = async () => {
    console.log("获取表格健康数据")

    try{
    let re = await EnterHealthDatalist(HealthInformation.value.userId)
    tableData.value = re
    console.log("表格数据", tableData.value)
    console.log("表格数据", re)
    console.log('re.data =', re?.data)
    }catch(err){
        console.error('请求发生严重错误:', err)
        ElMessage.error('获取表格健康数据失败，请检查网络或控制台')
    }
                     
}

// TODO 更新已经录入信息， 先还没实现，后续需添加
const handleUpdate = async (id) => {
    // 更新健康信息
    console.log(id)
}

// TODO 删除已经录入信息， 先还没实现，后续需添加
const handleDelete = async (id) => {
    // 删除健康信息
    // 进行弹窗确认
    console.log(id)

    ElMessageBox.confirm(
    '确定要删除该条记录吗?',
    '删除',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    }
  )
    .then(async () => {
    //   ElMessage({
    //     type: 'success',
    //     message: 'Delete completed',
    //   })
    await deleteInformation(id).then(async (res) => {
        ElMessage.success(res ? res : "删除成功")
        await getTableData()
    })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消删除',
      })
    })

}

// const handleUserChange = (id) => {
//     const user = family.value.find(u => u.id === id)
//     if (user) {
//         HealthInformation.value.userId = user.id
//         HealthInformation.value.username = user.username
//     }
// }

const useNamespace = (rule, value, callback) => {
    if (value === '') {
        callback(new Error('请输入家庭成员'))
    } else if (!(family.value.some(u => u.username === value))) {
        callback(new Error("不可录入此人信息"))
    } else {
        callback()
    }
}

const validatorLenth = (rule, value, callback) => {
    if (HealthInformation.value.symptoms.length < 1) {
        callback(new Error("症状最少选择“无”"))
    } else {
        callback()
    }
}

// const isFastingspace = (rule, value, callback) => {

// }

const rules = {
    // TODO 剩下的数据校验
    username: [
        { required: true, message: '请输入家庭成员', trigger: ['blur', 'change'] },
        { validator: useNamespace, trigger: ['blur', 'change'] }
    ],

    height: [
        { required: true, message: '请输入身高', trigger: 'blur' },
        { type: 'number', message: '请输入身高：(数字)', trigger: 'blur' }
    ],

    weight: [
        { required: true, message: '请输入体重', trigger: 'blur' },
        { type: 'number', message: '请输入体重：(数字)', trigger: 'blur' }
    ],

    diastolicPressure: [
        { required: true, message: '请输入血压的舒张压', trigger: 'blur' },
        { type: 'number', message: '请输入血压的舒张压：(数字)', trigger: 'blur' }
    ],

    systolicBloodPressure: [
        { required: true, message: '请输入血压的收缩压', trigger: 'blur' },
        { type: 'number', message: '请输入血压的收缩压：(数字)', trigger: 'blur' }
    ],

    bloodSugar: [
        { required: true, message: '请输入血糖', trigger: 'blur' },
        { type: 'number', message: '请输入血糖：(数字)', trigger: 'blur' }
    ],

    heartRate: [
        { required: true, message: '请输入心率', trigger: 'blur' },
        { type: 'number', message: '请输入心率：(数字)', trigger: 'blur' }
    ],

    bloodOxygen: [
        { required: true, message: '请输入血氧饱和度', trigger: 'blur' },
        { type: 'number', message: '请输入血氧饱和度：(数字)', trigger: 'blur' }
    ],

    sleepTime: [
        { required: true, message: '请输入睡眠时长', trigger: 'blur' },
        { type: 'number', message: '请输入睡眠时长(数字)', trigger: 'blur' }
    ],

    symptoms: [
        { required: true, message: '症状最少选择“无”', trigger: 'change' },
        { validator: validatorLenth, trigger: 'change' }
    ],

    isFasting: [
        { required: true, message: '是否空腹选项未选', trigger: 'change' },
        // { validator: isFastingspace, trigger: 'change' }
    ],

    isMedicationTaken: [
        { required: true, message: '是否服药选项未选', trigger: 'change' },
        // { validator: isMedicationTakenspace, trigger: 'change' }
    ],

    sleepQuality: [
        { required: true, message: '睡眠质量未选', trigger: 'change' },
        // { validator: sleepQualityspace, trigger: 'change' }
    ],

    bmi: [
        { required: true, message: '请点击计算', trigger: 'change' },
    ]
}

// 建议的值（数组）
const restaurants = ref([])
const querySearch = (queryString, cb) => {
    const results = queryString ? restaurants.value.filter(createFilter(queryString)) : restaurants.value
    // call callback function to return suggestions
    cb(results)
}
const createFilter = (queryString) => {
    return (restaurant) => {
        return (
            restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
        )
    }
}
const loadAll = () => {
    return family.value.map(u => ({ value: u.username, link: u.id }))

    // return [
    //     { value: '自己', link: 1 },
    //     { value: '张三', link: 2 },
    //     { value: '李四', link: 3 },
    //     { value: '王五', link: 4 },
    // ]
}

const handleSelect = async (item) => {
    // let temp = item.value.link

    HealthInformation.value.userId = item.link
    HealthInformation.value.username = family.value.find(u => u.id === item.link).username
    await getTableData()
    console.log(HealthInformation.value)
    // console.log(temp.value)
    console.log(item)
}

onMounted(async () => {
    console.log('useInfo = ', useInfo.useInfo)
    HealthInformation.value.userId = useInfo.useInfo.id
    HealthInformation.value.recorderId = useInfo.useInfo.id
    HealthInformation.value.updateBy = useInfo.useInfo.id
    restaurants.value = loadAll()
    await getTableData()
})

const Calculate = () => {
    // 计算 BMI
    console.log('计算')
    if (HealthInformation.value.Weight === '' || HealthInformation.value.Height === '') {
        // 弹窗提示
        ElMessageBox.alert('计算 BMI 时身高和体重是必须的', '提示', {
            confirmButtonText: '确认',
        })

        return
    }

    if (typeof HealthInformation.value.Weight === 'number' && typeof HealthInformation.value.Height === 'number') {
        console.log('计算 BMI')
        HealthInformation.value.BMI = Number((HealthInformation.value.Weight / ((HealthInformation.value.Height / 100) * (HealthInformation.value.Height / 100))).toFixed(2))
        return

    }
    // 弹窗提示
    ElMessageBox.alert('身高和体重是必须是数字', '提示', {
        confirmButtonText: '确认',
    })
    return
}

const symptomsNone = (value) => {
    console.log(value[value.length - 1])
    if (HealthInformation.value.symptoms.length < 1) {
        return
    }
    // 多选框选择 “无”，则取消其他的全部
    if (value[value.length - 1].includes('None')) {

        HealthInformation.value.symptoms = ['None']

        return
    }
    if (HealthInformation.value.symptoms.length === 2 && HealthInformation.value.symptoms[0] === 'None') {
        console.log(HealthInformation.value.symptoms)
        HealthInformation.value.symptoms = [value[value.length - 1]]
        console.log(HealthInformation.value.symptoms)
        return
    }

}



// 测试数据
const family = ref([
    // 数据库查询出来家庭内部的, 如果没有加入家庭则返回自己
    { id: 1, username: '自己' },
    { id: 2, username: '张三' },
    { id: 3, username: '李四' },
    { id: 4, username: '王五' },
])

const familyLength = () => {
    if (family.value.length === 1) {
        HealthInformation.value.userId = family.value[0].id
        console.log(HealthInformation.value)
        return
    }
}
familyLength()


</script>

<template>

    <div class="component-center">

        <h2 style="margin: 20px;">录入身体健康信息</h2>

        <el-form :model="HealthInformation" label-width="auto" :rules="rules" ref="formRef">
            <el-form-item label="姓名：" hide-required-asterisk="false" prop="username">
                <el-autocomplete v-model="HealthInformation.username" :fetch-suggestions="querySearch" clearable
                    class="w-50" placeholder="请输入家庭成员" @select="handleSelect" />
            </el-form-item>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="身高：" prop="Height">
                        <el-input v-model.number="HealthInformation.Height" placeholder="输入身高(单位：cm)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="体重：" prop="Weight">
                        <el-input v-model.number="HealthInformation.Weight" placeholder="输入体重(单位：kg)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="舒张压：" prop="DiastolicPressure">
                        <el-input v-model.number="HealthInformation.DiastolicPressure" placeholder="输入舒张压(单位：mmHg)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="收缩压：" prop="SystolicBloodPressure">
                        <el-input v-model.number="HealthInformation.SystolicBloodPressure"
                            placeholder="输入收缩压(单位：mmHg)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="血糖：" prop="BloodSugar">
                        <el-input v-model.number="HealthInformation.BloodSugar" placeholder="输入血糖(单位：mmol/L)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="心率：" prop="HeartRate">
                        <el-input v-model.number="HealthInformation.HeartRate" placeholder="输入心率(单位：次/分)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="血样饱和度：" prop="BloodOxygen">
                        <el-input v-model.number="HealthInformation.BloodOxygen" placeholder="输入血样饱和度" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="BMI：" prop="BMI">
                        <div class="BMICalculate">
                            <el-input v-model.number="HealthInformation.BMI" placeholder="BMI=体重(kg)÷身高(m)^2"
                                disabled />
                            <el-button @click="Calculate">计算</el-button>
                        </div>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="睡眠时长：" prop="sleepTime">
                        <el-input v-model.number="HealthInformation.sleepTime" placeholder="睡眠时长" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="睡眠质量：" prop="sleepQuality">
                        <el-radio-group v-model="HealthInformation.sleepQuality">
                            <el-radio v-for="itme in sleepMap" :value="itme.value">{{ itme.label }}</el-radio>
                        </el-radio-group>
                    </el-form-item>
                </el-col>
            </el-row>

            <el-form-item label="症状：" prop="symptoms">
                <el-checkbox-group v-model="HealthInformation.symptoms" @change="symptomsNone">
                    <!-- 需解决用户全部取消的问题 -->
                    <el-checkbox v-for="symptoms in symptomsMap" :key="symptoms.value" :value="symptoms.value"
                        name="type">
                        {{ symptoms.label }}
                    </el-checkbox>
                </el-checkbox-group>
            </el-form-item>

            <el-form-item label="备注：">
                <el-input v-model="HealthInformation.desc" type="textarea" />
            </el-form-item>

            <el-form-item label="是否服药：" prop="isMedicationTaken">
                <el-radio-group v-model="HealthInformation.isMedicationTaken">
                    <el-radio :value="true">是</el-radio>
                    <el-radio :value="false">否</el-radio>
                </el-radio-group>
            </el-form-item>

            <el-form-item label="是否空腹测量：" prop="isFasting">
                <el-radio-group v-model="HealthInformation.isFasting">
                    <el-radio :value="true">是</el-radio>
                    <el-radio :value="false">否</el-radio>
                </el-radio-group>
            </el-form-item>

            <div class="button-center">
                <el-form-item>
                    <el-button type="primary" @click="onSubmit">提交</el-button>
                    <el-button @click="resetForm">取消</el-button>
                </el-form-item>
            </div>
        </el-form>


        <!-- TODO 现在有些字段还是显示的后端传回的数据，后续需要修改一下 -->
        <div class="tableDataStyle" v-if="family.some(u => u.username === HealthInformation.username)">
            <el-divider class="divider" />

            <span>{{ HealthInformation.username }} 以往健康数据录入如下：</span>

            <div class="table">
                <el-table :data="tableData" class="table-style" border stripe>

                    <el-table-column prop="height" label="身高 (m)" min-width="90" />
                    <el-table-column prop="weight" label="体重 (kg)" min-width="90" />
                    <el-table-column prop="diastolicPressure" label="舒张压 (mmgh)" min-width="120" />
                    <el-table-column prop="systolicBloodPressure" label="收缩压 (mmgh)" min-width="120" />
                    <el-table-column prop="bloodSugar" label="血糖 (mmol/L)" min-width="120" />
                    <el-table-column prop="heartRate" label="心率 (次/分)" min-width="100" />
                    <el-table-column prop="bloodOxygen" label="血氧饱和度 (%)" min-width="120" />
                    <el-table-column prop="bmi" label="BMI" min-width="70" />
                    <el-table-column prop="sleepTime" label="睡眠时长 (h)" min-width="110" />
                    <el-table-column prop="sleepQuality" label="睡眠质量" min-width="90" />
                    <el-table-column prop="symptoms" label="症状" min-width="100" show-overflow-tooltip />
                    <el-table-column prop="isMedicationTaken" label="是否服药" min-width="100" />
                    <el-table-column prop="isFasting" label="是否空腹测量" min-width="110" />
                    <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="source" label="来源" min-width="80" />
                    <el-table-column prop="recordTime" label="记录时间" min-width="150" show-overflow-tooltip />
                    <el-table-column prop="updateUser" label="最后更新用户" min-width="120" />
                    <el-table-column prop="updateTime" label="最后修改时间" min-width="150" show-overflow-tooltip />
                    <el-table-column label="更新数据" min-width="180">
                        <!-- todo 现在还为实现 -->
                        <template #default="scope">
                            <el-button type="primary"
                                @click="handleUpdate(scope.row.healthInformationId)">修改</el-button>
                            <el-button type="danger" @click="handleDelete(scope.row.healthInformationId)">删除</el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>

</template>

<style scoped lang="scss">
.component-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    // justify-content: center;
    padding: 20px;
    height: 100%;

    .BMICalculate {
        display: flex;
        width: 100%;
        gap: 10px;
    }

    .button-center {
        display: flex;
        justify-content: center;
        width: 100%;
    }




    .tableDataStyle {
        width: 100%; // 👈 容器宽度
        flex: 1; // 👈 占满剩余高度
        min-height: 0; // 👈 防止 flex 溢出
        overflow-x: auto; // 👈 水平滚动
        overflow-y: auto; // 👈 垂直滚动

        display: flex;
        flex-direction: column;
        align-items: center;

        .divider {
            width: 90%;
            margin: 20px 0;
        }

        .table {
            width: 90%;

            .table-style {
                min-width: 100%;
                // float: 1;
                // min-height: 0;
            }
        }



    }

}
</style>