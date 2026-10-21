import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/', component: () => import('@/views/PageOne/ushome.vue'),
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
    { path: '/login', component: () => import('@/views/Account/Login.vue') },
    { path: '/register', component: () => import('@/views/Account/Register.vue') },


    { path: '/admin-login', component: () => import('@/views/Account/AdminLogin.vue') },
    { path: '/admin-register', component: () => import('@/views/Account/AdminRegister.vue') },


    {
      path: '/admin', component: () => import('@/views/PageOne/adhome.vue'),
      children: [
        { path: 'UserManagement', component: () => import('@/views/home/admin/UserManagement/UserApplication.vue'), meta: { noPadding: true } },
        { path: 'User-bind', component: () => import('@/views/home/admin/UserManagement/BindUser.vue'), meta: { noPadding: true } },
        { path: 'userDetails/:id',name: 'userDetails', component: () => import('@/views/home/admin/UserManagement/Details/Details.vue'), meta: { noPadding: true } },     // 跨页面第二页面
        { path: 'Invite-Management', component: () => import('@/views/home/admin/InviteManagement.vue') },
        { path: 'profile', component: () => import('@/views/home/admin/me/profile.vue') },
        { path: 'Suggestion-Management/:id?', name: 'Suggestion-Management', component: () => import('@/views/home/admin/SuggestionManagement.vue') },
        { path: 'UpdataPassword', component: () => import('@/views/home/admin/me/settings.vue') },

      ],
      redirect: '/admin/UserManagement',
    },

    { path: '/:pathMatch(.*)*', name: 'NotFound', component: () => import('@/views/ERROR/NotFound.vue') },


    { path: '/temp', component: () => import('@/views/home/temp/temp4.vue') },
  ]
})

// router.onError((error, to) => {
//   console.error('[全局路由错误] 目标路径:', to.fullPath)
//   console.error('错误详情:', error)
//   // 如果错误是由于动态导入模块失败（如网络问题或文件不存在）
//   if (error.message.includes('Failed to fetch dynamically imported module')) {
//     // 可以在这里执行重试加载或提示用户刷新
//     window.location.href = to.fullPath // 强制重新加载目标页面
//   }
// })

// app.use(router)

export default router