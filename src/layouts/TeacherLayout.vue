<template>
  <div class="teacher-layout">
    <el-container class="container">
      <!-- 侧边栏 -->
      <el-aside :width="isCollapse ? '64px' : '220px'" class="aside">
        <div class="logo">
          <img src="@/assets/logo.png" alt="Logo" />
          <h1 v-show="!isCollapse">教师后台</h1>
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
        >
          <el-menu-item
              v-for="item in menuItems"
              :key="item.key"
              :index="'/teacher/' + item.key"
              class="custom-menu-item"
          >
            <el-icon class="menu-icon" :class="{'active-icon': isActive('/teacher/' + item.key)}">
              <component :is="item.icon" />
            </el-icon>
            <span class="menu-text">{{ item.label }}</span>
          </el-menu-item>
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
import { useRoute } from 'vue-router';
import {
  Expand, 
  Fold
} from "@element-plus/icons-vue";
import {computed, ref} from "vue";

import {
  Book as BookIcon,
  Users as UsersIcon,
  Clipboard as ClipboardIcon,
  MessageCircle as MessageCircleIcon,
  Home,
  Settings
} from 'lucide-vue-next';

// 菜单项
const menuItems = ref([
  { key: "dashboard", label: "仪表盘", icon: Home },
  { key: 'courses', label: '课程管理', icon: BookIcon },
  { key: 'assignments', label: '作业管理', icon: ClipboardIcon },
]);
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

// 检查路径是否激活
const isActive = (path: string) => {
  return route.path.startsWith(path)
}

</script>

<style scoped>
.teacher-layout {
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
  height: 100%;
  display: flex;
  flex-direction: column;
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
  flex: 1;
}

.custom-menu-item {
  margin-bottom: 4px;
}

.custom-menu-item:hover,
.custom-menu-item.is-active {
  background-color: #f0f9eb !important;
}

.custom-menu-item.is-active .menu-text {
  color: #606266 !important;
}

.custom-menu-item .menu-icon {
  color: #909399;
}

.custom-menu-item.is-active .menu-icon,
.custom-menu-item:hover .menu-icon,
.active-icon {
  color: #67c23a !important;
}

.main {
  background-color: #f8f9fa;
  padding: 20px;
  overflow-y: auto;
}
</style>