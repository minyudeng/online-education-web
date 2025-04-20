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
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Grid, Setting, User, Menu } from '@element-plus/icons-vue'
import '@/assets/admin.css'

const route = useRoute()


// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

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

.main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>