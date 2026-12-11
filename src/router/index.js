import { createRouter, createWebHistory } from 'vue-router'
import pinia from '@/stores'
import { UseTokenStores } from '@/stores/tokenSrores'
import { useInfoStores } from '@/stores/UserInfoStores'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/', component: () => import('@/views/PageOne/ushome.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: 'enter-health-information', component: () => import('@/views/home/user/EnterHealthInformation.vue') },
        { path: 'health-information-details', component: () => import('@/views/home/user/HealthInformationDetails.vue') },
        { path: 'choose-health-manager', component: () => import('@/views/home/user/ChooseHealthManager.vue'), meta: { noPadding: true } },
        { path: 'health-manager-advice', component: () => import('@/views/home/user/HealthManagerAdvice.vue'), meta: { noPadding: true } },
        { path: 'family-information', component: () => import('@/views/home/user/FamilyInformation.vue') },
        { path: 'summary-report', component: () => import('@/views/home/user/SummaryReport.vue'), meta: { noPadding: true } },
        { path: 'profile', component: () => import('@/views/home/user/Info/profile.vue'), meta: { noPadding: true } },
        { path: 'UpdataPassword', component: () => import('@/views/home/user/Info/settings.vue') },
      ],
      redirect: '/enter-health-information'
    },
    { path: '/login', component: () => import('@/views/Account/Login.vue'), meta: { guestOnly: true } },
    { path: '/register', component: () => import('@/views/Account/Register.vue'), meta: { guestOnly: true } },

    { path: '/admin-login', component: () => import('@/views/Account/AdminLogin.vue'), meta: { guestOnly: true } },
    { path: '/admin-register', component: () => import('@/views/Account/AdminRegister.vue'), meta: { guestOnly: true } },

    {
      path: '/admin', component: () => import('@/views/PageOne/adhome.vue'),
      meta: { requiresAuth: true, adminOnly: true },
      children: [
        { path: 'UserManagement', component: () => import('@/views/home/admin/UserManagement/UserApplication.vue'), meta: { noPadding: true } },
        { path: 'User-bind', component: () => import('@/views/home/admin/UserManagement/BindUser.vue'), meta: { noPadding: true } },
        { path: 'userDetails/:id', name: 'userDetails', component: () => import('@/views/home/admin/UserManagement/Details/Details.vue'), meta: { noPadding: true } },
        { path: 'Invite-Management', component: () => import('@/views/home/admin/InviteManagement.vue') },
        { path: 'profile', component: () => import('@/views/home/admin/me/profile.vue') },
        { path: 'Suggestion-Management/:id?', name: 'Suggestion-Management', component: () => import('@/views/home/admin/SuggestionManagement.vue') },
        { path: 'UpdataPassword', component: () => import('@/views/home/admin/me/settings.vue') },
      ],
      redirect: '/admin/UserManagement',
    },

    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/ERROR/NotFound.vue') },
  ]
})

/**
 * 路由守卫：
 * - 需要登录的页面没有 token 时跳转登录页（管理端跳管理端登录）
 * - 已登录用户访问登录/注册页时跳回首页
 * - 普通用户不能进入 /admin
 */
router.beforeEach((to) => {
  const tokenStore = UseTokenStores(pinia)
  const userStore = useInfoStores(pinia)
  const loggedIn = !!tokenStore.accessToken

  if (to.meta.requiresAuth && !loggedIn) {
    return to.path.startsWith('/admin') ? '/admin-login' : '/login'
  }

  if (to.meta.adminOnly && loggedIn && userStore.useInfo.type && userStore.useInfo.type !== 'admin') {
    return '/'
  }

  if (to.meta.guestOnly && loggedIn) {
    return userStore.useInfo.type === 'admin' ? '/admin/UserManagement' : '/'
  }

  return true
})

router.onError((error, to) => {
  console.error('[路由错误]', to?.fullPath, error)
})

export default router
