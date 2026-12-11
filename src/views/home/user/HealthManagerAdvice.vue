<!-- 健康管理员建议 -->

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getMsgListAll, getMsgById } from '@/request-API/healthMsgList.js';
import { useInfoStores } from '@/stores/UserInfoStores.js'
import DOMPurify from 'dompurify';

import temp from '@/assets/temp.jpg'

const userInfo = useInfoStores()

// const msg = ref([
//     { id: 1, data: new Date().toISOString(), title: '消息1', details: '多角色协同健康管理模型创新\n将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。\n规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },
//     { id: 2, data: new Date().toISOString(), title: '消息2', details: '多角色协同健康管理模型创新\n将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。\n规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },
//     { id: 3, data: new Date().toISOString(), title: '消息3', details: '多角色协同健康管理模型创新\n将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。\n规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },
//     { id: 4, data: new Date().toISOString(), title: '消息4', details: '多角色协同健康管理模型创新\n将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。\n规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },
//     { id: 5, data: new Date().toISOString(), title: '消息5', details: '多角色协同健康管理模型创新\n将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。\n规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },

// ])

const msgList = ref([])

const getMsgList = async () => {

    try {
        // 后端获取健康管理员建议列表
        console.log("获取健康管理员建议列表")
        console.log("userInfo.value.id = ", userInfo.useInfo.id)
        let re = await getMsgListAll(userInfo.useInfo.id)
        msgList.value = re
        console.log("获取健康管理员建议列表成功，re = ", re)

    } catch (e) {
        console.log("获取健康管理员建议列表失败，请重试")
        console.log("e = ", e)
        ElMessage.error('获取健康管理员建议列表失败，请稍后重试')
    }

}

const datails = ref(
    // { id: 1, data: new Date().toISOString(), title: '消息1', details: '<p>&nbsp;&nbsp;多角色协同健康管理模型创新</p><p>&nbsp;&nbsp;将系统角色划分为普通用户、家庭监护人、健康管理员三类，构建“家庭内部协同监护 + 外部专业健康指导”的双层管理闭环。通过家庭组、管理员绑定审批等机制，解决家庭成员之间健康数据共享、代录、趋势跟踪以及专业指导对接不便的问题。</p>规则校验与大模型融合的健康分析机制\n系统先通过 HealthRule 对血糖、体重等健康指标进行阈值规则校验，识别异常项；再调用 DeepSeek 大模型接口，结合规则校验结果生成个性化健康总结报告。该方式兼顾了规则引擎的确定性判断和大模型的自然语言分析能力，提高了健康分析的实用性与可解释性。\n可选中间件条件加载与本地降级设计\n针对 RabbitMQ、阿里云 OSS 等非必需组件，系统采用 @ConditionalOnProperty、@ConditionalOnExpression 等条件加载机制。未配置 RabbitMQ 时不影响主业务启动，未配置 OSS 时自动降级为本地文件存储。该设计提升了系统在开发、测试和生产环境中的可移植性与部署灵活性。\n多中间件协同的性能与安全架构\n系统集成 Redis、RabbitMQ、JWT、MyBatis-Plus 等组件：Redis 缓存登录 Token、邮箱验证码和防刷锁；RabbitMQ 异步处理健康预警通知；JWT 实现无状态身份认证；RBAC 实现角色权限控制。该组合在提升并发性能的同时，增强了系统的安全性和可维护性。\n家庭组邀请码与管理员绑定审批机制\n家庭组创建后生成 8 位 UUID 邀请码，有效期 7 天且有效期内不限次使用；管理员注册需授权码或 8 位邀请码，邀请码 24 小时有效且单次使用。用户向管理员发起绑定申请后，管理员需审批同意或拒绝，并防止重复绑定。该机制在保证便捷性的同时强化了权限边界。\n健康数据全流程管理与可视化跟踪\n系统支持体征、运动、睡眠等健康数据的录入、编辑、删除、查询，卡路里可按步数自动计算，监护人可代录被监护成员数据；前端使用 ECharts 绘制体重、血压、步数、睡眠等趋势图。该设计实现了个人与家庭健康数据的持续追踪和可视化分析。\n' },
)

// const datals = ref(datails.value.details)
const datas = ref()

const sanitize = (html) => DOMPurify.sanitize(html || '')

const msgDetails = async (id) => {
    // 更新主页面的信息详情

    console.log(id)
    // 根据 id 查找 msgList 中的对应消息
    try {
        let re = await getMsgById(id)
        datails.value = re
    }catch (e) {
        console.log("查找消息详情失败，请重试")
        console.log("e = ", e)
        ElMessage.error('查找消息详情失败，请稍后重试')
    }


}


onMounted(async () => {
    getMsgList()
})
</script>

<template>
    <div class="common-layout">
        <el-splitter class="div-height">
            <el-splitter-panel :size="'20%'" :min="'10%'" :max="'40%'">
                <!-- 左边栏 -->
                <div class="left">
                    <el-card class="ls-height">
                        <template #header>
                            <div class="card-header">
                                <span>建议列表</span>
                            </div>
                        </template>
                        <template v-if="msgList.length === 0">
                            <el-empty description="暂无健康建议" :image-size="80" />
                        </template>
                        <template v-for="m in msgList" :key="m.id">
                            <div class="msg-ls">
                                <el-button @click="msgDetails(m.id)" :key="m.title" text class="ls-button">
                                    <span>{{ m.title }}</span>
                                </el-button>

                                <el-divider class="bt-divider" />
                            </div>
                        </template>


                        <!-- <p v-for="o in 100" :key="o" class="text item">{{ 'List item ' + o }}</p> -->
                    </el-card>
                </div>
            </el-splitter-panel>



            <el-splitter-panel :size="'80%'" :min="'60%'" :max="'90%'">
                <div class="main">
                    <div v-if="datails" style="width: 100%; height: 100%; align-self: center;">
                        <!-- 显示详细内容 -->
                        <div class="title">
                            <p>{{ datails.title }}</p>
                            <p>{{ datails.data }}</p>
                        </div>
                        <el-divider class="tit-main" />
                        <!-- <div class="main-center" v-html="datals">
                            <p>{{ datails.details }}</p>
                        </div> -->

                        <div class="main-center" v-html="sanitize(datails.details)"></div>
                    </div>


                    <div class="NullData" v-else>
                        <!-- 开始空状态 -->
                        <!-- <el-empty
                        :image="temp" /> -->
                        <el-empty description="No Data" />
                    </div>


                </div>
            </el-splitter-panel>
        </el-splitter>
    </div>
</template>

<style scoped>
.common-layout {
    /* .common-layout { */
    width: 100%;
    height: 100%;
    /* ✅ 关键：别再 calc(100% - 60px) */
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .div-height {
        flex: 1;
        min-height: 0;
        /* ✅ 允许被压缩 */
        width: 100%;
        box-sizing: border-box;
        overflow: hidden;

        .left {
            width: 100%;
            height: 100%;
            /* background: pink; */

            .ls-height {
                height: 100%;

                .card-header {
                    width: 100%;
                    height: 3pc;
                    display: flex;
                    align-items: center;
                }

                .msg-ls {
                    width: 100%;
                    text-align: center;

                    .ls-button {
                        width: 100%;
                        height: 4pc;
                        justify-content: flex-start;
                    }

                    .bt-divider {
                        width: 100%;
                        margin: 0 0;
                    }
                }
            }
        }

        .main {
            width: 100%;
            height: 100%;
            /* background: pink; */
            padding: 0 !important;
            box-sizing: border-box;
            /* } */

            .title {
                width: 100%;
                height: 4pc;
                justify-content: center;
                display: flex;
                flex-direction: column;
                align-items: center;
            }

            .tit-main {
                width: 90%;
                margin: 5 0;

            }

            .main-center {
                max-width: 80%;
                /* 限制行宽，防止文字过长引起阅读疲劳 */
                margin: 0 auto;
                /* 水平居中 */
                padding: 24px 32px;
                /* 增加内边距，留白 */
                background-color: #ffffff;
                /* 改为白色背景 */
                border-radius: 8px;
                /* 圆角 */
                box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
                /* 添加轻微阴影，卡片化 */
                border: 1px solid #ebeef5;
                /* 柔和边框替代原红框 */

                /* 基础文字排版 */
                font-size: 14px;
                color: #333333;
                line-height: 1.8;
                /* 增加行高，提升阅读舒适度 */
                word-break: break-word;
                /* 防止长英文或链接撑破容器 */

                /* 使用 :deep() 穿透 v-html 生成的标签，重置并优化富文本内部样式 */
                :deep(p) {
                    margin-bottom: 16px;

                    &:last-child {
                        margin-bottom: 0;
                    }
                }

                /* 加粗强调 */
                :deep(strong),
                :deep(b) {
                    color: #000;
                    font-weight: 600;
                }

                /* 补充：标题样式微调 (针对工具栏的 heading) */
                :deep(h1),
                :deep(h2),
                :deep(h3),
                :deep(h4),
                :deep(h5),
                :deep(h6) {
                    margin: 20px 0 12px 0;
                    font-weight: 600;
                    color: #1f2f3d;
                    line-height: 1.4;
                }

                /* 列表样式优化 (增加了 list-style-type 防止被全局样式清除) */
                :deep(ul) {
                    list-style-type: disc;
                    padding-left: 24px;
                    margin-bottom: 16px;
                }

                :deep(ol) {
                    list-style-type: decimal;
                    padding-left: 24px;
                    margin-bottom: 16px;
                }

                :deep(li) {
                    margin-bottom: 8px;
                }

                /* 补充：链接样式 (针对工具栏的 link) */
                :deep(a) {
                    color: #409eff;
                    /* 使用 Element Plus 的默认蓝 */
                    text-decoration: underline;
                    cursor: pointer;

                    &:hover {
                        color: #79bbff;
                    }
                }

                /* 补充：分割线样式 (针对工具栏的 hr) */
                :deep(hr) {
                    border: 0;
                    border-top: 1px solid #ebeef5;
                    margin: 20px 0;
                }

                /* 图片自适应 */
                :deep(img) {
                    max-width: 100%;
                    height: auto;
                    border-radius: 4px;
                    margin: 10px 0;
                }

                /* 表格自适应与滚动 */
                :deep(table) {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 16px;
                    display: block;
                    overflow-x: auto;
                    /* 防止宽表格撑破页面 */
                }

                :deep(th),
                :deep(td) {
                    border: 1px solid #ebeef5;
                    padding: 8px 12px;
                }

                :deep(th) {
                    background-color: #f5f7fa;
                    font-weight: 600;
                }
            }

            .NullData {
                width: 100%;
                height: 100%;
                display: flex;
                justify-content: center;
                align-items: center;

            }
        }
    }

}
</style>