<script setup>
import { ref } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { User, Promotion, Message, UserFilled } from '@element-plus/icons-vue'
import { UseTokenStores } from '@/stores/tokenSrores'
import { useInfoStores } from '@/stores/UserInfoStores'

const route = useRoute()
const router = useRouter()
const tokenStore = UseTokenStores()
const userInfo = useInfoStores()


// 💡 修改1：初始值为空字符串，取消默认展开第一项
const activeName = ref('')
// ========================================

const adminlayout = () => {
    tokenStore.clearTokens()
    userInfo.removeInfo()
    router.replace('/admin-login')
}

// 菜单数据配置
const menus = [
    {
        key: '1',
        title: '用户管理',
        icon: User,
        children: [
            { label: '待审核申请', path: '/admin/UserManagement' },
            { label: '已绑定用户', path: '/admin/User-bind' }
        ]
    },
    {
        key: '2',
        title: '邀请管理',
        icon: Promotion,
        path: '/admin/Invite-Management'   // 没有 children，直接跳转
    },
    {
        key: '3',
        title: '建议管理',
        icon: Message,
        path: '/admin/Suggestion-Management'
    },
    {
        key: '4',
        title: '个人中心',
        icon: UserFilled,
        children: [
            { label: '个人信息', path: '/admin/profile' },
            { label: '更改密码', path: '/admin/UpdataPassword' },
            {
                label: '退出登录',
                onClick: () => {
                    adminlayout()
                }
            }
        ]
    },
]


// 切换一级菜单
const toggleMenu = (menu) => {
    // 没有 children：直接跳转
    if (!menu.children) {
        if (menu.path) router.push(menu.path)
        if (menu.path) {
            router.push(menu.path).catch(err => {
                // 忽略重复导航的报错，打印真正的跳转异常
                if (err.name !== 'NavigationFailure') {
                    console.error('路由跳转失败，目标路径:', menu.path, '错误详情:', err)
                }
            })
        }
        return
    }
    // 有 children：切换展开/收起
    activeName.value = activeName.value === menu.key ? '' : menu.key
}

// 💡 点击二级菜单：判断是跳转还是执行操作
const handleChildClick = (child) => {
    if (child.path) {
        router.push(child.path)
    } else if (child.onClick) {
        child.onClick()
    }
}
</script>

<template>
    <div class="common-layout">
        <el-container style="width: 100%; height: 100%;">
            <el-aside class="LeftMenu">

                <ul class="menu-root">
                    <li v-for="menu in menus" :key="menu.key" class="menu-block">
                        <!-- 一级菜单 -->
                        <div class="menu-title" :class="{ 'is-active': activeName === menu.key }"
                            @click="toggleMenu(menu)">
                            <el-icon class="title-icon">
                                <component :is="menu.icon" />
                            </el-icon>
                            <span class="title-text">{{ menu.title }}</span>
                            <span v-if="menu.children" class="arrow"
                                :class="{ 'is-open': activeName === menu.key }"></span>
                        </div>

                        <!-- 二级菜单 -->
                        <el-collapse-transition>
                            <ul v-show="menu.children && activeName === menu.key" class="submenu">
                                <li v-for="child in menu.children" :key="child.label" class="submenu-item"
                                    :class="{ 'is-active': child.path && route.path === child.path }"
                                    @click="handleChildClick(child)">
                                    {{ child.label }}
                                </li>
                            </ul>
                        </el-collapse-transition>
                    </li>
                </ul>
            </el-aside>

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

    .LeftMenu {
        width: 10%;
        height: 100%;
        background: #fff;
        border-right: 1px solid #ebeef5;
        overflow-y: auto;
    }

    .MainCenter {
        height: 100%;
        background: blanchedalmond;

        &.no-padding {
            padding: 0;
        }
    }
}

/* ===== 一级菜单 ===== */
.menu-root {
    list-style: none;
    margin: 0;
    padding: 8px 0;
}

.menu-title {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
    user-select: none;

    &:hover {
        background: #f5f7fa;
        color: #409EFF;
    }

    &.is-active {
        color: #409EFF;
    }

    .title-icon {
        font-size: 16px;
    }

    .title-text {
        flex: 1;
    }

    /* 细线 V 形箭头 */
    .arrow {
        width: 7px;
        height: 7px;
        border-right: 1.5px solid #909399;
        border-bottom: 1.5px solid #909399;
        transform: translateY(-2px) rotate(45deg);
        /* 向下 v */
        transition: transform 0.3s, border-color 0.3s;
    }

    .arrow.is-open {
        border-color: #409EFF;
        transform: translateY(-1px) rotate(-135deg);
        /* 向上 ^ */
    }
}

/* ===== 二级菜单 ===== */
.submenu {
    list-style: none;
    margin: 0;
    padding: 4px 0;
    background: #fafafa;
}

.submenu-item {
    padding: 10px 16px 10px 40px;
    /* 左缩进，形成层级感 */
    font-size: 13px;
    color: #606266;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;

    &:hover {
        background: #f0f2f5;
        color: #409EFF;
    }

    &.is-active {
        color: #409EFF;
        background: #ecf5ff;
        border-right: 3px solid #409EFF;
    }
}
</style>