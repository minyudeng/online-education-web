<template>
  <div class="admin-layout">
    <el-container class="container">
      <!-- 侧边栏 -->
      <el-aside :width="isCollapse ? '64px' : '220px'" class="aside">
        <div class="logo">
          <img src="@/assets/logo.png" alt="Logo" />
          <h1 v-show="!isCollapse">后台管理系统</h1>
        </div>
        <!-- 折叠按钮 -->
        <div class="collapse-btn" @click="toggleCollapse">
          <el-icon>
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="menu"
          :router="true"
          :collapse="isCollapse"
          background-color="#ffffff"
          text-color="#606266"
          active-text-color="#67c23a"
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
          <div class="breadcrumb">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item v-if="route.meta.title">{{ route.meta.title }}</el-breadcrumb-item>
            </el-breadcrumb>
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
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Grid, Setting, User, Menu, Fold, Expand } from '@element-plus/icons-vue'
import '@/assets/admin.css'

const route = useRoute()
const isCollapse = ref(false)

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 组件挂载时的操作
// 使用onMounted之前确保正确导入
document.body.className = 'admin-page'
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
  background-color: #ffffff;
  color: #606266;
  overflow: hidden;
  transition: width 0.3s;
  box-shadow: 2px 0 6px rgba(0, 0, 0, 0.05);
  position: relative;
}

.aside .logo {
  display: flex;
  align-items: center;
  padding: 16px;
  color: #67c23a;
  transition: all 0.3s;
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
  color: #67c23a;
  transition: opacity 0.3s;
}

.collapse-btn {
  padding: 8px;
  width: 100%;
  text-align: center;
  cursor: pointer;
  color: #909399;
  font-size: 16px;
  margin-bottom: 10px;
  transition: all 0.3s;
}

.collapse-btn:hover {
  color: #67c23a;
  background-color: #f0f9eb;
}

.aside .menu {
  border-right: none;
  transition: width 0.3s;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  background-color: #fff;
}

.main {
  background-color: #f8f9fa;
  padding: 20px;
  overflow-y: auto;
}
</style>