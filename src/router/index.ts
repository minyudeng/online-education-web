import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import useUserStore from '@/stores/user'
import {ElMessage} from "element-plus";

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
        requiredRoles: ['ADMIN'],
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
      path: '/user',
      name: 'user',
      component: () => import('../layouts/UserLayout.vue'),
      meta: {
        requiresAuth: true,
        title: '用户中心'
      },
      children: [
        {
          path: 'profile',
          name: 'userProfile',
          redirect: '/user/profile/course',
          component: () => import('../layouts/ProfileLayOut.vue'),
          meta: { title: '个人中心' },
          children:[
            {
              path: 'course',
              name: 'userCourse',
              component: () => import('../views/user/Profile/Course.vue'),
              meta: {title: '我的课程'}
            }
          ]
        },
        {
          path: 'settings',
          name: 'userSettings',
          component: () => import('../views/user/Settings.vue'),
          meta: { title: '账户设置' }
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
  
  // 首先检查是否需要登录
  if (requiresAuth && !userStore.token) {
    ElMessage.warning("未登录，请登录后再试")
    next({ name: 'home' })
    return
  }
  
  // 收集所有需要的角色
  const requiredRoles: string[] = []
  to.matched.forEach(record => {
    if (record.meta.requiredRoles) {
      requiredRoles.push(...(record.meta.requiredRoles as string[]))
    }
  })
  
  // 如果需要特定角色且用户没有所需角色，拒绝访问
  if (requiredRoles.length > 0 && !requiredRoles.some(role => userStore.roles.includes(role))) {
    ElMessage.warning(`访问权限不足，需要 ${requiredRoles.join(' 或 ')} 角色`)
    next({ name: 'home' })
    return
  }
  
  next()
})

export default router


