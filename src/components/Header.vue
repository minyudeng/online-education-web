<template>
  <div class="header">
    <div class="header-content">
      <!-- Logo区域 -->
      <div class="logo" @click="goToHome">
        <img src="/src/assets/imgs/logo.png" alt="在线教育平台">
        <span>在线教育平台</span>
      </div>

      <!-- 搜索框 -->
      <div class="search">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索课程、讲师"
          class="search-input"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 用户相关操作 -->
      <div class="user-actions">
        <template v-if="userStore.isLoggedIn">
          <!-- 用户已登录 -->
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :src="userInfo.avatar" :size="40" />
              <span class="username">{{ userInfo.name }}</span>
              <!-- 消息图标 - 添加在用户名后面 -->
              <div class="message-icon-container" @click.stop="goToMessage">
                <el-badge :value="unreadMessageCount || ''" :max="99" :hidden="!unreadMessageCount">
                  <el-icon size="22"><Bell /></el-icon>
                </el-badge>
              </div>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">
                  <el-icon><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item @click="goToSettings">
                  <el-icon><Setting /></el-icon> 账户设置
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.roles.includes('ADMIN')" @click="goToAdmin">
                  <el-icon><Operation /></el-icon> 后台管理
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.roles.includes('TEACHER')" @click="goToTeacher">
                  <el-icon><Operation /></el-icon> 教师后台
                </el-dropdown-item>
                <el-dropdown-item divided @click="logout">
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <!-- 用户未登录 -->
          <div class="auth-buttons">
            <el-button type="primary" @click="showLogin">登录</el-button>
            <el-button @click="showRegister">注册</el-button>
          </div>
          
          <!-- 访客头像下拉菜单 -->
          <el-dropdown trigger="hover" class="guest-avatar-dropdown">
            <el-avatar icon="el-icon-user-solid" :size="40"></el-avatar>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="showLogin">
                  <el-icon><Key /></el-icon> 登录
                </el-dropdown-item>
                <el-dropdown-item @click="showRegister">
                  <el-icon><Plus /></el-icon> 注册
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </div>
    </div>

    <!-- 登录/注册对话框 -->
    <AuthDialog ref="authDialogRef" @login-success="handleLoginSuccess" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElLoading } from 'element-plus'
import { 
  Search, 
  User,
  Setting, 
  SwitchButton,
  Key,
  Plus,
  Operation,
  Bell
} from '@element-plus/icons-vue'
import AuthDialog from "@/components/AuthDialog.vue"
import useUserStore from '@/stores/user'
import { logout as apiLogout } from '@/api/auth/auth'
import messageService from '@/services/messageService'

// 定义AuthDialog实例类型
interface AuthDialogInstance {
  openLoginDialog: () => void;
  openRegisterDialog: () => void;
}

// 定义用户数据类型
interface UserData {
  userName: string;
  avatar: string;
}

// 获取用户store
const userStore = useUserStore()
const router = useRouter()

// 搜索关键词
const searchKeyword = ref('')

// 登录/注册组件引用
const authDialogRef = ref<AuthDialogInstance | null>(null)

// 用户信息
const userInfo = ref({
  name: '',
  avatar: ''
})

// 未读消息数量
const unreadMessageCount = ref(0)

// 在组件挂载时更新用户信息显示和获取未读消息数量
onMounted(() => {
  console.log(1)
  // 如果正在处理登录重定向，清除标记并继续
  if (localStorage.getItem('loginRedirect') || sessionStorage.getItem('loginRedirect')) {
    localStorage.removeItem('loginRedirect')
    sessionStorage.removeItem('loginRedirect')
    console.log('已清除loginRedirect标记')
  }
  
  console.log(2)
  console.log(userStore)
  // 从userStore获取用户信息
  if (userStore.isLoggedIn) {
    updateUserInfoDisplay()
    fetchUnreadMessageCount() // 获取未读消息数量
  }
})

// 更新用户信息显示
const updateUserInfoDisplay = () => {
  console.log(userStore.userInfo)
  userInfo.value = {
    name: userStore.userInfo.nickName || userStore.userInfo.userName || '用户',
    avatar: userStore.userInfo.avatar || '/src/assets/default-avatar.png'
  }
}

// 获取未读消息数量
const fetchUnreadMessageCount = async () => {
  try {
    unreadMessageCount.value = await messageService.getUnreadCount()
  } catch (error) {
    console.error('获取未读消息数量失败:', error)
  }
}

// 显示登录弹窗
const showLogin = () => {
  authDialogRef.value?.openLoginDialog()
}

// 显示注册弹窗
const showRegister = () => {
  authDialogRef.value?.openRegisterDialog()
}

// 处理登录成功事件
const handleLoginSuccess = (userData: UserData) => {
  updateUserInfoDisplay()
  fetchUnreadMessageCount() // 登录成功后获取未读消息数量
}

// 退出登录
const logout = async () => {
  try {
    // 显示loading
    const loadingInstance = ElLoading.service({
      lock: true,
      text: '正在退出...',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    
    // 调用登出API
    await apiLogout()
    
    // 清除本地状态
    userStore.logout()
    userInfo.value = {
      name: '',
      avatar: ''
    }
    
    // 关闭loading
    loadingInstance.close()
    
    // 显示成功消息
    ElMessage.success('已成功退出登录')
    
    // 重定向到首页
    await router.push('/')
  } catch (error) {
    ElMessage.error('退出登录失败，请重试')
    console.error('Logout error:', error)
  }
}

const goToAdmin = () =>{
  router.push('/admin')
}

// 跳转到个人中心
const goToProfile = () => {
  router.push('/user/profile')
}

// 跳转到账户设置
const goToSettings = () => {
  router.push('/user/settings')
}

//跳转到教师后台
const goToTeacher = () => {
  router.push('/teacher')
}

// 跳转到首页
const goToHome = () => {
  router.push('/')
}

// 跳转到消息页面
const goToMessage = () => {
  router.push('/message')
}

// 处理搜索
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({
      path: '/category',
      query: { keyword: searchKeyword.value.trim() }
    })
  } else {
    ElMessage.info('请输入搜索关键词')
  }
}
</script>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  z-index: 1000;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 1200px;
  height: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.logo img {
  height: 40px;
  margin-right: 10px;
  transition: transform 0.3s;
}

.logo:hover img {
  transform: scale(1.05);
}

.logo span {
  font-size: 20px;
  font-weight: bold;
  background: linear-gradient(to right, var(--color-primary-dark), var(--color-primary));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.search {
  flex: 1;
  max-width: 500px;
  margin: 0 20px;
}

.search-input {
  width: 100%;
}

.search-input :deep(.el-input__inner) {
  border-radius: var(--border-radius-small) 0 0 var(--border-radius-small);
  border-color: #e8e8e8;
  transition: all 0.3s;
}

.search-input :deep(.el-input-group__append) {
  border-radius: 0 var(--border-radius-small) var(--border-radius-small) 0;
}

.search-input :deep(.el-input-group__append button) {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}

.search-input:hover :deep(.el-input__inner) {
  border-color: var(--color-primary-light);
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.auth-buttons {
  display: flex;
  gap: 10px;
}

.auth-buttons :deep(.el-button--primary) {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

.auth-buttons :deep(.el-button--primary:hover) {
  background-color: var(--color-primary-light);
  border-color: var(--color-primary-light);
}

.auth-buttons :deep(.el-button) {
  border-radius: var(--border-radius-small);
  padding: 8px 20px;
}

.guest-avatar-dropdown {
  cursor: pointer;
  margin-left: 5px;
}

.guest-avatar-dropdown :deep(.el-avatar) {
  background-color: var(--color-primary-bg);
  color: var(--color-primary);
  transition: all 0.3s;
}

.guest-avatar-dropdown:hover :deep(.el-avatar) {
  background-color: var(--color-primary-light);
  color: #fff;
  transform: scale(1.05);
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 2px 15px 2px 2px;
  border-radius: 30px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: var(--color-primary-bg);
}

.username {
  margin-left: 8px;
  font-size: 14px;
  color: #555;
}

.message-icon-container {
  cursor: pointer;
  margin-left: 10px;
  display: inline-flex;
  align-items: center;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .auth-buttons {
    display: none;
  }
  
  .header-content {
    width: 100%;
    padding: 0 15px;
  }
  
  .search {
    max-width: 300px;
  }
}
</style> 