<!-- 录入(查询)身体健康信息 -->

<script setup>
import dayjs from 'dayjs'
import { reactive, ref, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'
import { useInfoStores } from '@/stores/UserInfoStores'
import { submitHealthInformation, EnterHealthDatalist, deleteInformation, updateHealthInformation } from '@/request-API/EnterHealth.js'
import { getFamilyUsersByUserId } from '@/request-API/familyRequest.js'

const useInfo = useInfoStores()

const emptyForm = () => ({
    // 修改时的记录 id
    id: null,
    // id   (被录入人的id)
    userId: useInfo.useInfo.id,
    // 姓名
    username: useInfo.useInfo.username || '自己',
    // 身高     (cm)
    height: '',
    // 体重     (kg)
    weight: '',
    // 舒张压   (mmHg)
    diastolicPressure: '',
    // 收缩压   （mmHg）
    systolicBloodPressure: '',
    // 血糖     (mmol/L)
    bloodSugar: '',
    // 心率     (次/分)
    heartRate: '',
    // 血氧饱和度 (%)
    bloodOxygen: '',
    // Bmi  BMI=体重(kg)÷身高(m)²  (kg/m²)
    bmi: '',
    // 睡眠时长     (h)
    sleepTime: '',
    // 睡眠质量     (单选，优、良、差)
    sleepQuality: 'Good',
    // 症状：['headache', 'insomnia']，无则 ['None']
    symptoms: ['None'],
    // 是否服药（布尔）
    isMedicationTaken: true,
    // 是否空腹测量
    isFasting: true,
    // 备注
    remark: '',
    // 录入人（前端展示用，后端以登录用户为准）
    recorderId: useInfo.useInfo.id,
    updateBy: useInfo.useInfo.id,
})

const HealthInformation = ref(emptyForm())
const editingId = ref(null)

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
    } catch (error) {
        ElMessage.warning('请完善表单信息')
        return
    }

    const matched = family.value.find(u => u.username === HealthInformation.value.username)
    if (matched) {
        HealthInformation.value.userId = matched.id
    }
    HealthInformation.value.recorderId = useInfo.useInfo.id
    HealthInformation.value.updateBy = useInfo.useInfo.id

    const isEdit = !!editingId.value
    const payload = { ...HealthInformation.value, recorderId: useInfo.useInfo.id }

    try {
        const message = isEdit
            ? await updateHealthInformation(payload)
            : await submitHealthInformation(payload)
        ElMessage.success(message || (isEdit ? '修改成功' : '提交成功'))

        const currentUserId = HealthInformation.value.userId
        const currentName = HealthInformation.value.username
        resetForm()
        HealthInformation.value.userId = currentUserId
        HealthInformation.value.username = currentName
        await getTableData()
    } catch (error) {
        console.log('提交健康数据失败', error)
    }
}

const resetForm = () => {    const currentUserId = HealthInformation.value.userId || useInfo.useInfo.id
    const currentName = HealthInformation.value.username
        || family.value.find(u => u.id === currentUserId)?.username
        || '自己'
    HealthInformation.value = emptyForm()
    HealthInformation.value.userId = currentUserId
    HealthInformation.value.username = currentName
    editingId.value = null
    formRef.value?.clearValidate()
}

const cancelEdit = () => {
    resetForm()
}

const tableData = ref([])

const getTableData = async () => {
    if (!HealthInformation.value.userId) {
        return
    }
    try {
        const re = await EnterHealthDatalist(HealthInformation.value.userId)
        tableData.value = re || []
    } catch (err) {
        console.error('获取表格健康数据失败:', err)
    }
                     
}

/** 把某条历史记录填入表单，进入修改模式。 */
const handleUpdate = (row) => {
    editingId.value = row.healthInformationId
    HealthInformation.value = {
        ...HealthInformation.value,
        id: row.healthInformationId,
        height: row.height ?? '',
        weight: row.weight ?? '',
        diastolicPressure: row.diastolicPressure ?? '',
        systolicBloodPressure: row.systolicBloodPressure ?? '',
        bloodSugar: row.bloodSugar ?? '',
        heartRate: row.heartRate ?? '',
        bloodOxygen: row.bloodOxygen ?? '',
        bmi: row.bmi ?? '',
        sleepTime: row.sleepTime ?? '',
        sleepQuality: row.sleepQuality || 'Good',
        symptoms: (row.symptoms && row.symptoms.length > 0) ? [...row.symptoms] : ['None'],
        isMedicationTaken: !!row.isMedicationTaken,
        isFasting: !!row.isFasting,
        remark: row.remark || '',
    }
    ElMessage.info('已填入上方表单，修改后点击「保存修改」')
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleDelete = async (id) => {
    try {
        await ElMessageBox.confirm('确定要删除该条记录吗?', '删除', {
            confirmButtonText: '删除',
            cancelButtonText: '取消',
            type: 'warning',
        })
    } catch (e) {
        return
    }

    try {
        const message = await deleteInformation(id)
        ElMessage.success(message || '删除成功')
        if (editingId.value === id) {
            resetForm()
        }
        await getTableData()
    } catch (e) {
        console.log('删除失败', e)
    }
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

const Calculate = () => {
    // 计算 BMI
    console.log('计算')
    if (HealthInformation.value.weight === '' || HealthInformation.value.height === '') {
        // 弹窗提示
        ElMessageBox.alert('计算 BMI 时身高和体重是必须的', '提示', {
            confirmButtonText: '确认',
        })

        return
    }

    if (typeof HealthInformation.value.weight === 'number' && typeof HealthInformation.value.height === 'number') {
        HealthInformation.value.bmi = Number((HealthInformation.value.weight / ((HealthInformation.value.height / 100) * (HealthInformation.value.height / 100))).toFixed(2))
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



const family = ref([])

const loadFamily = async () => {
    const self = { id: useInfo.useInfo.id, username: useInfo.useInfo.username || '自己' }
    try {
        const res = await getFamilyUsersByUserId(useInfo.useInfo.id)
        const others = (res || [])
            .filter(u => u.id !== useInfo.useInfo.id)
            .map(u => ({ id: u.id, username: u.name }))
        family.value = [self, ...others]
    } catch (e) {
        // 未加入家庭时只允许录入自己的数据
        family.value = [self]
    }
    restaurants.value = family.value.map(u => ({ value: u.username, link: u.id }))
}

const symptomLabel = (value) => {
    const item = symptomsMap.find(s => s.value === value)
    return item ? item.label : value
}

const formatTime = (value) => value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '—'

onMounted(async () => {
    await loadFamily()
    HealthInformation.value.userId = useInfo.useInfo.id
    HealthInformation.value.username = useInfo.useInfo.username || '自己'
    HealthInformation.value.recorderId = useInfo.useInfo.id
    HealthInformation.value.updateBy = useInfo.useInfo.id
    await getTableData()
})


</script>

<template>

    <div class="component-center">

        <h2 style="margin: 20px;">录入身体健康信息</h2>
        <p v-if="editingId" class="edit-tip">正在修改第 {{ editingId }} 条记录，点击「退出修改」可取消。</p>

        <el-form :model="HealthInformation" label-width="auto" :rules="rules" ref="formRef">
            <el-form-item label="姓名：" hide-required-asterisk="false" prop="username">
                <el-autocomplete v-model="HealthInformation.username" :fetch-suggestions="querySearch" clearable
                    class="w-50" placeholder="请输入家庭成员" @select="handleSelect" />
            </el-form-item>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="身高：" prop="height">
                        <el-input v-model.number="HealthInformation.height" placeholder="输入身高(单位：cm)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="体重：" prop="weight">
                        <el-input v-model.number="HealthInformation.weight" placeholder="输入体重(单位：kg)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="舒张压：" prop="diastolicPressure">
                        <el-input v-model.number="HealthInformation.diastolicPressure" placeholder="输入舒张压(单位：mmHg)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="收缩压：" prop="systolicBloodPressure">
                        <el-input v-model.number="HealthInformation.systolicBloodPressure"
                            placeholder="输入收缩压(单位：mmHg)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="血糖：" prop="bloodSugar">
                        <el-input v-model.number="HealthInformation.bloodSugar" placeholder="输入血糖(单位：mmol/L)" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="心率：" prop="heartRate">
                        <el-input v-model.number="HealthInformation.heartRate" placeholder="输入心率(单位：次/分)" />
                    </el-form-item>
                </el-col>
            </el-row>

            <el-row>
                <el-col :span="12">
                    <el-form-item label="血氧饱和度：" prop="bloodOxygen">
                        <el-input v-model.number="HealthInformation.bloodOxygen" placeholder="输入血氧饱和度" />
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="BMI：" prop="bmi">
                        <div class="BMICalculate">
                            <el-input v-model.number="HealthInformation.bmi" placeholder="BMI=体重(kg)÷身高(m)^2"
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
                <el-input v-model="HealthInformation.remark" type="textarea" />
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
                    <el-button type="primary" @click="onSubmit">{{ editingId ? '保存修改' : '提交' }}</el-button>
                    <el-button @click="resetForm">取消</el-button>
                    <el-button v-if="editingId" type="warning" plain @click="cancelEdit">退出修改</el-button>
                </el-form-item>
            </div>
        </el-form>


        <div class="tableDataStyle" v-if="family.some(u => u.username === HealthInformation.username)">
            <el-divider class="divider" />

            <span>{{ HealthInformation.username }} 以往健康数据录入如下：</span>

            <div class="table">
                <el-table :data="tableData" class="table-style" border stripe>

                    <el-table-column prop="height" label="身高 (cm)" min-width="90" />
                    <el-table-column prop="weight" label="体重 (kg)" min-width="90" />
                    <el-table-column prop="diastolicPressure" label="舒张压 (mmHg)" min-width="120" />
                    <el-table-column prop="systolicBloodPressure" label="收缩压 (mmHg)" min-width="120" />
                    <el-table-column prop="bloodSugar" label="血糖 (mmol/L)" min-width="120" />
                    <el-table-column prop="heartRate" label="心率 (次/分)" min-width="100" />
                    <el-table-column prop="bloodOxygen" label="血氧饱和度 (%)" min-width="120" />
                    <el-table-column prop="bmi" label="BMI" min-width="70" />
                    <el-table-column prop="sleepTime" label="睡眠时长 (h)" min-width="110" />
                    <el-table-column prop="sleepQuality" label="睡眠质量" min-width="90" />
                    <el-table-column label="症状" min-width="120" show-overflow-tooltip>
                        <template #default="{ row }">
                            {{ (row.symptoms || []).map(symptomLabel).join('、') }}
                        </template>
                    </el-table-column>
                    <el-table-column label="是否服药" min-width="100">
                         <template #default="scope">
                            {{ scope.row.isMedicationTaken ? '是' : '否' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="isFasting" label="是否空腹测量" min-width="110" >
                        <template #default="scope">
                            {{ scope.row.isFasting ? '是' : '否' }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="sourceName" label="来源" min-width="90">
                        <template #default="{ row }">{{ row.sourceName || '—' }}</template>
                    </el-table-column>


                    <el-table-column prop="recordTime" label="记录时间" min-width="150" show-overflow-tooltip>
                        <template #default="{ row }">{{ formatTime(row.recordTime) }}</template>
                    </el-table-column>
                    <el-table-column prop="updateUserName" label="最后更新用户" min-width="120">
                        <template #default="{ row }">{{ row.updateUserName || '—' }}</template>
                    </el-table-column>


                    <el-table-column prop="updateTime" label="最后修改时间" min-width="150" show-overflow-tooltip>
                        <template #default="{ row }">{{ formatTime(row.updateTime) }}</template>
                    </el-table-column>
                    <el-table-column label="操作" min-width="180">
                        <template #default="scope">
                            <el-button type="primary"
                                @click="handleUpdate(scope.row)">修改</el-button>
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

    .edit-tip {
        color: #e6a23c;
        font-size: 14px;
        margin: 0 0 10px;
    }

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