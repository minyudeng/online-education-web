<template>
  <div class="admin-layout">
    <el-container class="container">
      <!-- 侧边栏 -->
      <el-aside width="220px" class="aside">
        <div class="logo">
          <img src="@/assets/logo.png" alt="Logo" />
          <h1>后台管理系统</h1>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="menu"
          :router="true"
          background-color="#001529"
          text-color="#fff"
          active-text-color="#409EFF"
        >
          <el-menu-item index="/admin/dashboard">
            <el-icon><Grid /></el-icon>
            <span>数据看板</span>
          </el-menu-item>
          
          <el-sub-menu index="/admin/system">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>系统管理</span>
            </template>
            <el-menu-item index="/admin/system/user">
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/system/menu">
              <el-icon><Menu /></el-icon>
              <span>菜单管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/system/role-menu">
              <el-icon><Menu /></el-icon>
              <span>角色菜单管理</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-aside>
      
      <!-- 内容区 -->
      <el-container>
        <!-- 顶部导航 -->
        <el-header class="header">
          <div class="header-left">
            <el-button @click="toggleCollapse" circle plain>
              <el-icon><Fold /></el-icon>
            </el-button>
          </div>
          <div class="header-right">
            <el-dropdown trigger="click">
              <div class="avatar-wrapper">
                <el-avatar :size="36" :src="userStore.userInfo?.avatar || ''" />
                <span class="username">{{ userStore.userInfo?.nickName || userStore.userInfo?.userName }}</span>
                <el-icon><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handlePersonalInfo">个人信息</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        
        <!-- 主内容区 -->
        <el-main class="main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Fold, Grid, Setting, User, Menu, ArrowDown } from '@element-plus/icons-vue'
import useUserStore from '@/stores/user'
import '@/assets/admin.css'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 侧边栏折叠状态
const isCollapse = ref(false)
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 个人信息
const handlePersonalInfo = () => {
  router.push('/user/profile')
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
  }).catch(() => {})
}

// 确保样式加载
onMounted(() => {
  document.body.className = 'admin-page'
})
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.container {
  height: 100%;
}

.aside {
  background-color: #001529;
  color: #fff;
  overflow: hidden;
}

.aside .logo {
  display: flex;
  align-items: center;
  padding: 16px;
  color: #fff;
}

.aside .logo img {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.aside .logo h1 {
  font-size: 16px;
  margin: 0;
  white-space: nowrap;
}

.aside .menu {
  border-right: none;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  background-color: #fff;
}

.avatar-wrapper {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.username {
  margin: 0 5px;
}

.main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>