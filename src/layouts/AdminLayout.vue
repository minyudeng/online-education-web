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
        >
          <!-- 没有子菜单的项目 -->
          <el-menu-item 
            v-for="item in singleMenuItems" 
            :key="item.index" 
            :index="item.index" 
            class="custom-menu-item"
          >
            <el-icon class="menu-icon" :class="{'active-icon': isActive(item.index)}">
              <component :is="item.icon" />
            </el-icon>
            <span class="menu-text">{{ item.title }}</span>
          </el-menu-item>
          
          <!-- 有子菜单的项目 -->
          <el-sub-menu 
            v-for="item in parentMenuItems" 
            :key="item.index" 
            :index="item.index" 
            class="custom-submenu"
          >
            <template #title>
              <el-icon class="menu-icon" :class="{'active-icon': isActive(item.index)}">
                <component :is="item.icon" />
              </el-icon>
              <span class="menu-text">{{ item.title }}</span>
            </template>
            <!-- 子菜单项 -->
            <el-menu-item 
              v-for="child in item.children" 
              :key="child.index" 
              :index="child.index" 
              class="custom-menu-item"
            >
              <el-icon class="menu-icon" :class="{'active-icon': isActive(child.index)}">
                <component :is="child.icon" />
              </el-icon>
              <span class="menu-text">{{ child.title }}</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
        
        <!-- 用户信息区域 -->
        <div class="user-profile" v-show="!isCollapse">
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar size="small">管</el-avatar>
              <div class="user-details">
                <span class="user-name">管理员</span>
                <span class="user-role">系统管理员</span>
              </div>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>账户设置</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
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
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Grid, Setting, User, Menu, Fold, Expand, ArrowDown } from '@element-plus/icons-vue'
import '@/assets/admin.css'

const route = useRoute()
const isCollapse = ref(false)

// 菜单配置
const menuItems = ref([
  { 
    title: '数据看板', 
    index: '/admin/dashboard', 
    icon: Grid 
  },
  { 
    title: '系统管理', 
    index: '/admin/system', 
    icon: Setting,
    children: [
      { 
        title: '用户管理', 
        index: '/admin/system/user', 
        icon: User 
      },
      { 
        title: '菜单管理', 
        index: '/admin/system/menu', 
        icon: Menu 
      },
      { 
        title: '角色菜单管理', 
        index: '/admin/system/role-menu', 
        icon: Menu 
      }
    ]
  },
  {
    title: '课程管理',
    index: '/admin/course',
    icon: Fold,
    children: [
      {
        title: '课程审核',
        index: '/admin/course/review',
        icon: Fold
      },
      {
        title: '课程分类',
        index: '/admin/course/category',
        icon: Menu
      },
      {
        title: '知识图谱',
        index: '/admin/course/knowledge-graph',
        icon: Menu
      }
    ]
  }
])

// 计算属性：没有子菜单的项目
const singleMenuItems = computed(() => {
  return menuItems.value.filter(item => !item.children)
})

// 计算属性：有子菜单的项目
const parentMenuItems = computed(() => {
  return menuItems.value.filter(item => item.children)
})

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

// 组件挂载时的操作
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

.custom-menu-item.is-active .menu-text,
.custom-submenu.is-active .menu-text {
  color: #606266 !important;
}

.menu-icon {
  color: #909399;
}

.active-icon,
.custom-menu-item.is-active .menu-icon,
.custom-menu-item:hover .menu-icon,
.custom-submenu.is-active > .el-sub-menu__title .menu-icon {
  color: #67c23a !important;
}

.custom-submenu .el-sub-menu__title:hover {
  background-color: #f0f9eb !important;
}

.custom-submenu .el-sub-menu__title:hover .menu-icon {
  color: #67c23a !important;
}

.header {

}

.main {
  background-color: #f8f9fa;
  padding: 20px;
  overflow-y: auto;
}

/* 用户信息区域样式 */
.user-profile {
  margin-top: auto;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-details {
  margin-left: 8px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

.user-role {
  font-size: 12px;
  color: #909399;
}

.dropdown-icon {
  margin-left: auto;
  color: #909399;
}
</style>