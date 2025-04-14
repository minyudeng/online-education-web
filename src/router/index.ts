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
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else if (requiresAdmin && !userStore.roles.includes('admin')) {
    // 非管理员，无访问权限
    next({ name: 'home' })
  } else {
    next()
  }
})

export default router


