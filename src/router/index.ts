import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import useUserStore from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../layouts/AdminLayout.vue'),
      redirect: '/admin/dashboard',
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: '后台管理'
      },
      children: [
        {
          path: 'dashboard',
          name: 'adminDashboard',
          component: () => import('../views/admin/Dashboard.vue'),
          meta: { title: '管理仪表盘' }
        },
        {
          path: 'system/menu',
          name: 'menuManage',
          component: () => import('../views/admin/system/MenuManage.vue'),
          meta: { title: '菜单管理' }
        },
        {
          path: 'system/user',
          name: 'userManage',
          component: () => import('../views/admin/system/UserManage.vue'),
          meta: { title: '用户管理' }
        },
        {
          path: 'system/role-menu',
          name: 'roleMenuManage',
          component: () => import('../views/admin/system/RoleMenuManage.vue'),
          meta: { title: '角色菜单管理' }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('../views/NotFound.vue'),
      meta: { title: '页面不存在' }
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 在线教育平台`
  } else {
    document.title = '在线教育平台'
  }

  // 身份验证检查
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresAdmin = to.matched.some(record => record.meta.requiresAdmin)
  
  if (requiresAuth && !userStore.token) {
    // 未登录，重定向到登录页
    console.log("未登录，重定向到登录页")
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else if (requiresAdmin && !userStore.roles.includes('ADMIN')) {
    console.log("非管理员，无访问权限" + userStore.roles)
    // 非管理员，无访问权限
    next({ name: 'home' })
  } else {
    next()
  }
})

export default router


