import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import useUserStore from '@/stores/user'
import {ElMessage} from "element-plus";
import MessageList from '@/views/Message/MessageList.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/category',
      name: 'category',
      component: () => import('../views/Category.vue'),
      meta: { title: '课程分类' }
    },
    {
      path: '/course/:id',
      name: 'courseDetail',
      component: () => import('../views/Course.vue'),
      meta: {
        requiresAuth: true,
        title: '课程详情'
      }
    },
    {
      path: '/payment/pay',
      name: 'payment',
      component: () => import('../views/payment/Pay.vue'),
      meta: { 
        requiresAuth: true,
        title: '课程支付' 
      }
    },
    {
      path: '/payment/result',
      name: 'paymentResult',
      component: () => import('../views/payment/PayResult.vue'),
      meta: { 
        requiresAuth: true,
        title: '支付结果' 
      }
    },
    {
      path: '/learn/:courseId',
      name: 'learn',
      component: () => import('../layouts/LearnLayout.vue'),
      meta: { 
        requiresAuth: true,
        title: '课程学习'
      },
      children: [
        {
          path: '',
          name: 'materials',
          component: () => import('../views/learn/Materials.vue'),
          meta: { title: '课程学习 - 课件' }
        },
        {
          path: 'assignments',
          name: 'assignments',
          component: () => import('../views/learn/Assignments.vue'),
          meta: { title: '课程学习 - 作业' }
        },
        {
          path: 'discussion',
          name: 'discussion',
          component: () => import('../views/learn/Discussion.vue'),
          meta: { title: '课程学习 - 讨论' }
        },
        {
          path: 'live',
          name: 'live',
          component: () => import('../views/learn/Live.vue'),
          meta: { title: '课程学习 - 直播' }
        }
      ]
    },
    {
      path: '/live-teacher/:courseId',
      name: 'liveTeacherDirect',
      component: () => import('../views/learn/LiveTeacher.vue'),
      meta: { 
        requiresAuth: true,
        requiredRoles: ['TEACHER'],
        title: '课程教师直播间' 
      },
      props: true
    },
    {
      path: '/live-student/:courseId',
      name: 'liveStudentDirect',
      component: () => import('../views/learn/LiveStudent.vue'),
      meta: { 
        requiresAuth: true,
        title: '观看课程直播' 
      },
      props: true
    },
    {
      path: '/course/:courseId/enrollment',
      name: 'courseEnrollment',
      component: () => import('../views/learn/CourseEnrollment.vue'),
      meta: {
        requiresAuth: true,
        title: '未选课提示'
      }
    },
    {
      path: '/message',
      name: 'message',
      component: MessageList,
      meta: {
        requiresAuth: true,
        title: '我的消息'
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('../views/NotFound.vue'),
      meta: { title: '页面不存在' }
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
        },
        {
          path: 'course/review',
          name: 'courseReview',
          component: () => import('../views/admin/course/Course.vue'),
          meta: { title: '课程管理' }
        },
        {
          path: 'course/category',
          name: 'courseCategory',
          component: () => import('../views/admin/course/CategoryManage.vue'),
          meta: { title: '课程分类管理' }
        },
        {
          path: 'course/knowledge-graph',
          name: 'knowledgeGraph',
          component: () => import('../views/admin/course/KnowledgeGraph.vue'),
          meta: { title: '课程知识图谱' }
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
          component: () => import('../views/user/Profile.vue'),
          meta: { title: '个人中心' },
        },
        {
          path: 'settings',
          name: 'userSettings',
          component: () => import('../views/user/Settings.vue'),
          meta: { title: '账户设置' }
        },
      ]
    },
    {
      path: '/teacher',
      name: 'teacher',
      component: () => import('../layouts/TeacherLayout.vue'),
      redirect: '/teacher/dashboard',
      meta: {
        requiresAuth: true,
        requiredRoles: ['TEACHER'],
        title: '教师后台'
      },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/teacher/Dashboard.vue'),
          meta: { title: '仪表盘' }
        },
        {
          path: 'courses',
          name: 'teacherCourses',
          component: () => import('../views/teacher/courses/CourseManagement.vue'),
          meta: { title: '课程管理' }
        },
        {
          path: 'courses/:id',
          name: 'courseDetails',
          component: () => import('../views/teacher/courses/[id]/CourseDetails.vue'),
          meta: { title: '课程详情' }
        },
        {
          path: 'courses/:courseId/sections/:sectionId',
          name: 'sectionEdit',
          component: () => import('../views/teacher/courses/sections/SectionEdit.vue'),
          meta: { title: '编辑小节' }
        },
        {
          path: 'assignments',
          name: 'teacherAssignments',
          component: () => import('../views/teacher/assignments/AssignmentManagement.vue'),
          meta: { title: '作业管理' }
        },
        {
          path: 'assignments/:id',
          name: 'Assignments',
          component: () => import('../views/teacher/assignments/[id]/index.vue'),
          meta: { title: '作业批改' }
        },
      ]
    },
  ]
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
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
    next({ path: '/' })
    return
  }
  
  // 如果是访问未选课提示页面，直接放行
  if (to.name === 'courseEnrollment') {
    next()
    return
  }
  
  // 检查课程学习页面是否已选课
  if (to.path.match(/^\/learn\/\d+/) && to.name !== 'notFound') {
    const courseId = to.params.courseId as string
    if (!courseId) {
      next({ path: '/' })
      return
    }
    
    try {
      // 导入课程相关API
      const { isEnrollment } = await import('@/api/course')
      const enrolled = await isEnrollment(Number(courseId), Number(userStore.userInfo.id))
      
      if (!enrolled) {
        ElMessage.warning('您尚未选修此课程，无法进入学习页面')
        next({ path: `/course/${courseId}/enrollment` })
        return
      }
    } catch (error) {
      console.error('检查选课状态失败', error)
      ElMessage.error('检查选课状态失败，请重试')
      next({ path: '/' })
      return
    }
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
    return
  }
  
  next()
})

export default router


