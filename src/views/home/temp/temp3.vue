<script setup>
import { ref } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
// 💡 1. 保留箭头图标导入（用于 #icon 插槽）
import { ArrowUp, ArrowDown, User, InfoFilled, Location, Setting } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

// 默认全部收起
const activeName = ref('')
</script>

<template>
    <div class="common-layout">
        <el-container style="width: 100%; height: 100%;">

            <!-- 左侧菜单栏 -->
            <el-aside class="LeftMenu">
                <el-collapse v-model="activeName" accordion class="custom-collapse">

                    <!-- 💡 2. 自定义右侧箭头（如果插槽生效会显示这个细箭头） -->
                    <template #icon="{ isActive }">
                        <el-icon class="collapse-arrow-icon" :size="12">
                            <ArrowUp v-if="isActive" />
                            <ArrowDown v-else />
                        </el-icon>
                    </template>

                    <!-- 项 1 -->
                    <el-collapse-item name="1">
                        <template #title>
                            <dl class="menu-list">
                                <dt class="menu-item">
                                    <el-icon>
                                        <User />
                                    </el-icon>
                                    <span>用户管理</span>
                                </dt>
                            </dl>
                        </template>
                        <div class="menu-content">
                            <p>Consistent with real life: in line with the process and logic of real life.</p>
                            <p>Consistent within interface: all elements should be consistent.</p>
                        </div>
                    </el-collapse-item>

                    <!-- 项 2 -->
                    <el-collapse-item name="2">
                        <template #title>
                            <dl class="menu-list">
                                <dt class="menu-item">
                                    <el-icon>
                                        <InfoFilled />
                                    </el-icon>
                                    <span>反馈信息</span>
                                </dt>
                            </dl>
                        </template>
                        <div class="menu-content">
                            <p>Operation feedback: enable the users to clearly perceive their operations.</p>
                            <p>Visual feedback: reflect current state by updating elements of the page.</p>
                        </div>
                    </el-collapse-item>

                    <!-- 项 3 -->
                    <el-collapse-item name="3">
                        <template #title>
                            <dl class="menu-list">
                                <dt class="menu-item">
                                    <el-icon>
                                        <Location />
                                    </el-icon>
                                    <span>位置服务</span>
                                </dt>
                            </dl>
                        </template>
                        <div class="menu-content">
                            <p>Simplify the process: keep operating process simple and intuitive.</p>
                            <p>Easy to identify: the interface should be straightforward.</p>
                        </div>
                    </el-collapse-item>

                    <!-- 项 4 -->
                    <el-collapse-item name="4">
                        <template #title>
                            <dl class="menu-list">
                                <dt class="menu-item">
                                    <el-icon>
                                        <Setting />
                                    </el-icon>
                                    <span>系统设置</span>
                                </dt>
                            </dl>
                        </template>
                        <div class="menu-content">
                            <p>Decision making: giving advice about operations is acceptable.</p>
                            <p>Controlled consequences: users should be granted the freedom to operate.</p>
                        </div>
                    </el-collapse-item>

                </el-collapse>
            </el-aside>

            <!-- 右侧主内容区 -->
            <el-main :class="['MainCenter', { 'no-padding': route.meta.noPadding }]">
                <RouterView></RouterView>
            </el-main>

        </el-container>
    </div>
</template>

<style lang="scss" scoped>
.common-layout {
    width: 100%;
    height: 100vh;
    overflow: hidden;

    /* ===== 左侧菜单栏 ===== */
    .LeftMenu {
        width: 10%;
        height: 100%;
        background: pink;
        overflow-y: auto;
    }

    /* ===== 右侧主内容区 ===== */
    .MainCenter {
        width: 90%;
        height: 100%;
        background: blanchedalmond;

        &.no-padding {
            padding: 0;
        }
    }
}

/* ===== 折叠面板标题样式 ===== */
.menu-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding-left: 16px;
    font-size: 14px;
    font-weight: 500;
    color: #303133;
}

/* ===== 折叠面板内容样式 ===== */
.menu-content {
    padding: 8px 16px 8px 32px;
    font-size: 13px;
    color: #606266;
    line-height: 1.6;

    p {
        margin: 4px 0;
    }
}

/* ===== 自定义右侧箭头（作用于 #icon 插槽） ===== */
.collapse-arrow-icon {
    color: #909399;
    font-weight: bold;
}

/* ===== 兜底方案：完美还原图二的细线 V 形箭头 ===== */
/* 隐藏 Element Plus 默认的箭头 */
:deep(.custom-collapse .el-collapse-item__arrow) {
    display: none;
}

:deep(.custom-collapse .el-collapse-item__header) {
    position: relative;
    /* 确保 header 有足够高度方便定位 */
    min-height: 48px;
}

/* 用 CSS 画一个极细的 V 形箭头 */
:deep(.custom-collapse .el-collapse-item__header)::after {
    content: '';
    position: absolute;
    right: 20px;
    top: 50%;
    width: 7px;
    height: 7px;
    /* 只画右边和下边，组合成 V 形 */
    border-right: 1.5px solid #909399;
    border-bottom: 1.5px solid #909399;
    /* 向下箭头 v：旋转 45 度 */
    transform: translateY(-70%) rotate(45deg);
    transition: transform 0.3s, border-color 0.3s;
}

/* 展开状态：变成向上箭头 ^ 且高亮为蓝色 */
:deep(.custom-collapse .el-collapse-item__header.is-active)::after {
    border-color: #409EFF;
    /* 向上箭头 ^：旋转 -135 度（相当于把 v 翻转 180 度） */
    transform: translateY(-30%) rotate(-135deg);
}

/* 鼠标悬停时高亮 */
:deep(.custom-collapse .el-collapse-item__header:hover)::after {
    border-color: #409EFF;
}
</style>