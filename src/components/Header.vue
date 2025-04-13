<template>
  <div class="header">
    <div class="header-content">
      <!-- Logo区域 -->
      <div class="logo">
        <img src="/src/assets/logo.png" alt="在线教育平台">
        <span>在线教育平台</span>
      </div>

      <!-- 搜索框 -->
      <div class="search">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索课程、讲师"
          class="search-input"
        >
          <template #append>
            <el-button>
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 用户相关操作 -->
      <div class="user-actions">
        <template v-if="isLoggedIn">
          <!-- 用户已登录 -->
          <el-dropdown trigger="click">
            <div class="user-info">
              <el-avatar :src="userInfo.avatar" :size="40" />
              <span class="username">{{ userInfo.name }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToProfile">
                  <el-icon><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-icon><ShoppingCart /></el-icon> 我的课程
                </el-dropdown-item>
                <el-dropdown-item @click="goToSettings">
                  <el-icon><Setting /></el-icon> 账户设置
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.roles.includes('admin')" @click="goToAdmin">
                  <el-icon><Operation /></el-icon> 后台管理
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
                <el-dropdown-item>
                  <el-icon><QuestionFilled /></el-icon> 帮助中心
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-icon><Message /></el-icon> 联系我们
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElLoading } from 'element-plus'
import { 
  Search, 
  User, 
  ShoppingCart, 
  Setting, 
  SwitchButton,
  Key,
  Plus,
  QuestionFilled,
  Message,
  Operation
} from '@element-plus/icons-vue'
import AuthDialog from "@/components/AuthDialog.vue"
import useUserStore from '@/stores/user'
import { logout as apiLogout } from '@/api/auth/auth'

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

// 用户登录状态
const isLoggedIn = ref(false)

// 登录/注册组件引用
const authDialogRef = ref<AuthDialogInstance | null>(null)

// 用户信息
const userInfo = ref({
  name: '',
  avatar: ''
})

// 在组件挂载时检查是否已登录
onMounted(() => {
  // 从localStorage获取用户信息
  const storedUserInfo = localStorage.getItem('userInfo')
  if (storedUserInfo && userStore.token) {
    // 用户已登录
    isLoggedIn.value = true
    const parsedUserInfo = JSON.parse(storedUserInfo)
    userInfo.value = {
      name: parsedUserInfo.nickname || parsedUserInfo.userName || '用户',
      avatar: parsedUserInfo.avatar || '/src/assets/default-avatar.png'
    }
  }
})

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
  isLoggedIn.value = true
  userInfo.value = {
    name: userData.userName,
    avatar: userData.avatar
  }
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
    isLoggedIn.value = false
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

// 跳转到个人中心
const goToProfile = () => {
  router.push('/user/profile')
}

// 跳转到账户设置
const goToSettings = () => {
  router.push('/user/settings')
}

// 跳转到后台管理
const goToAdmin = () => {
  router.push('/admin/dashboard')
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
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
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
  color: #409EFF;
  background: linear-gradient(to right, #409EFF, #66b1ff);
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
  border-radius: 20px 0 0 20px;
  transition: all 0.3s;
}

.search-input :deep(.el-input-group__append) {
  border-radius: 0 20px 20px 0;
}

.search-input:hover :deep(.el-input__inner) {
  border-color: #409EFF;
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

.guest-avatar-dropdown {
  cursor: pointer;
  margin-left: 5px;
}

.guest-avatar-dropdown :deep(.el-avatar) {
  background-color: #f0f2f5;
  color: #909399;
  transition: all 0.3s;
}

.guest-avatar-dropdown:hover :deep(.el-avatar) {
  background-color: #e6f1fc;
  color: #409EFF;
  transform: scale(1.05);
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 2px 10px 2px 2px;
  border-radius: 20px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f0f2f5;
}

.username {
  margin-left: 8px;
  font-size: 14px;
  color: #333;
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