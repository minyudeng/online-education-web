<template>
  <div class="admin-layout">
    <!-- 侧边菜单 -->
    <el-aside width="220px" class="admin-aside">
      <div class="logo-container">
        <img src="/src/assets/logo.png" alt="Logo" class="logo-img">
        <h2 class="logo-text">后台管理</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="admin-menu"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#ffd04b"
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><Monitor /></el-icon>
          <span>控制台</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/users">
          <el-icon><UserFilled /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
        
        <el-menu-item index="/admin/menus">
          <el-icon><Menu /></el-icon>
          <span>菜单管理</span>
        </el-menu-item>
        
        <el-sub-menu index="courses">
          <template #title>
            <el-icon><Reading /></el-icon>
            <span>课程管理</span>
          </template>
          <el-menu-item index="/admin/courses">课程列表</el-menu-item>
          <el-menu-item index="/admin/courses/categories">课程分类</el-menu-item>
        </el-sub-menu>
        
        <el-sub-menu index="content">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>内容管理</span>
          </template>
          <el-menu-item index="/admin/banner">轮播图管理</el-menu-item>
          <el-menu-item index="/admin/notice">公告管理</el-menu-item>
        </el-sub-menu>
        
        <el-sub-menu index="stats">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>统计分析</span>
          </template>
          <el-menu-item index="/admin/stats/user">用户统计</el-menu-item>
          <el-menu-item index="/admin/stats/course">课程统计</el-menu-item>
          <el-menu-item index="/admin/stats/order">订单统计</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    
    <!-- 主内容区 -->
    <el-container class="admin-container">
      <!-- 顶部导航栏 -->
      <el-header class="admin-header">
        <div class="header-left">
          <el-icon :size="24" class="toggle-menu" @click="isCollapse = !isCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item 
              v-for="(item, index) in breadcrumbs" 
              :key="index"
              :to="item.path"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <el-dropdown trigger="click">
            <div class="admin-user">
              <el-avatar :src="userInfo.avatar" :size="32" />
              <span class="admin-username">{{ userInfo.nickName }}</span>
              <el-icon><CaretBottom /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/user/profile')">
                  <el-icon><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item @click="router.push('/user/settings')">
                  <el-icon><Setting /></el-icon> 账户设置
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <!-- 主内容 -->
      <el-main class="admin-main">
        <router-view />
      </el-main>
      
      <!-- 页脚 -->
      <el-footer class="admin-footer">
        <p>© 2023 在线教育平台 版权所有</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  Monitor, 
  UserFilled, 
  Menu, 
  Reading,
  Document,
  DataAnalysis,
  Fold,
  Expand,
  User,
  Setting,
  SwitchButton,
  CaretBottom
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import useUserStore from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 菜单折叠状态
const isCollapse = ref(false)

// 活动菜单
const activeMenu = computed(() => route.path)

// 用户信息
const userInfo = computed(() => {
  return userStore.userInfo || {
    nickName: '管理员',
    avatar: '/src/assets/default-avatar.png'
  }
})

// 面包屑导航
const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return matched.map(item => {
    return {
      path: item.path,
      title: item.meta.title
    }
  })
})

// 处理登出
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      userStore.logout()
      ElMessage.success('退出登录成功')
      router.push('/')
    } catch (error) {
      console.error('退出登录失败', error)
    }
  }).catch(() => {})
}

// 检查管理员权限
onMounted(() => {
  if (!userStore.roles.includes('admin')) {
    ElMessage.error('您没有管理员权限')
    router.push('/')
  }
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
}

.admin-aside {
  background-color: #001529;
  overflow: hidden;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
  transition: width 0.3s;
}

.admin-container {
  margin-left: 220px;
  width: calc(100% - 220px);
  min-height: 100vh;
}

.admin-header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 64px;
  position: sticky;
  top: 0;
  z-index: 999;
}

.header-left {
  display: flex;
  align-items: center;
}

.toggle-menu {
  margin-right: 20px;
  cursor: pointer;
}

.header-right {
  display: flex;
  align-items: center;
}

.admin-user {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.admin-username {
  margin: 0 8px;
  font-size: 14px;
}

.admin-main {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 64px - 60px);
}

.admin-footer {
  text-align: center;
  color: #666;
  padding: 20px 0;
  height: 60px;
}

.logo-container {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #002140;
  color: #fff;
  padding: 0 16px;
}

.logo-img {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
}

.admin-menu {
  border-right: none;
}
</style>