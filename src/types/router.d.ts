import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    // 是否需要认证
    requiresAuth?: boolean
    // 访问路由所需的角色列表（RBAC模式）
    requiredRoles?: string[]
    // 页面标题
    title?: string
  }
} 