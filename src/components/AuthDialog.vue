<template>
  <div class="auth-dialog">
    <!-- 登录对话框 -->
    <el-dialog
      v-model="loginDialogVisible"
      title="用户登录"
      width="400px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form 
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-width="80px"
        status-icon
      >
        <el-form-item label="用户名" prop="userName">
          <el-input v-model="loginForm.userName" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="请输入密码" 
            show-password
          />
        </el-form-item>
        <el-form-item>
          <div class="form-actions">
            <div class="remember-forgot">
              <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
              <el-button type="text" @click="forgotPassword">忘记密码？</el-button>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="loginDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleLogin" :loading="loading">登录</el-button>
        </span>
        <div class="switch-auth">
          <span>还没有账号？</span>
          <el-button type="text" @click="switchToRegister">立即注册</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 注册对话框 -->
    <el-dialog
      v-model="registerDialogVisible"
      title="用户注册"
      width="400px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form 
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        label-width="80px"
        status-icon
      >
        <el-form-item label="用户名" prop="userName">
          <el-input v-model="registerForm.userName" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickName">
          <el-input v-model="registerForm.nickName" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="registerForm.email" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input 
            v-model="registerForm.password" 
            type="password" 
            placeholder="请输入密码" 
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="registerForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入密码" 
            show-password
          />
        </el-form-item>
        <el-form-item label="验证码" prop="captcha" class="verify-code-item">
          <el-input v-model="registerForm.captcha" placeholder="请输入验证码" class="verify-input" />
          <el-button type="primary" :disabled="countDown > 0" @click="sendCaptcha">
            {{ countDown > 0 ? `${countDown}秒后重发` : '获取验证码' }}
          </el-button>
        </el-form-item>
        <el-form-item prop="agreement">
          <el-checkbox v-model="registerForm.agreement">
            我已阅读并同意
            <el-button type="text">《用户协议》</el-button>和
            <el-button type="text">《隐私政策》</el-button>
          </el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="registerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleRegister" :loading="loading">注册</el-button>
        </span>
        <div class="switch-auth">
          <span>已有账号？</span>
          <el-button type="text" @click="switchToLogin">立即登录</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'
import type { LoginForm, RegisterForm} from '@/types/user'
import { sendRegisterCaptcha } from '@/api/auth/auth'
import useUserStore from '@/stores/user'

// FormRules接口定义
interface FormRule {
  required?: boolean;
  message?: string;
  trigger?: string | string[];
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (rule: any, value: any, callback: (error?: Error) => void) => void;
}

interface FormRules {
  [key: string]: FormRule[];
}

// 对话框可见状态
const loginDialogVisible = ref(false)
const registerDialogVisible = ref(false)

// 加载状态
const loading = ref(false)

// 验证码倒计时
const countDown = ref(0)
let timer: number | null = null

// 表单引用
const loginFormRef = ref<FormInstance | null>(null)
const registerFormRef = ref<FormInstance | null>(null)

// 获取用户store
const userStore = useUserStore()

// 登录表单数据
const loginForm : LoginForm = reactive({
  userName: '',
  password: '',
  rememberMe: false
})

// 注册表单数据
const registerForm : RegisterForm = reactive({
  userName: '',
  nickName: '',
  password: '',
  confirmPassword: '',
  email: '',
  phone: '',
  captcha: ''
})

// 登录表单验证规则
const loginRules = reactive<FormRules>({
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符之间', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
  ]
})

// 注册表单验证规则
const registerRules = reactive<FormRules>({
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符之间', trigger: 'blur' }
  ],
  nickName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3到20个字符之间', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { pattern: /[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+/, message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' },
    {pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@#$%^&+=]{6,20}$/, message: '密码必须包含大小写字母和数字', trigger: 'blur'}
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { min: 6, max: 6, message: '验证码长度为6个数字', trigger: 'blur' }
  ],
  agreement: [
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请阅读并同意用户协议和隐私政策'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
})

// 打开登录对话框
const openLoginDialog = () => {
  loginDialogVisible.value = true
  registerDialogVisible.value = false
}

// 打开注册对话框
const openRegisterDialog = () => {
  registerDialogVisible.value = true
  loginDialogVisible.value = false
}

// 切换到注册
const switchToRegister = () => {
  loginDialogVisible.value = false
  registerDialogVisible.value = true
}

// 切换到登录
const switchToLogin = () => {
  registerDialogVisible.value = false
  loginDialogVisible.value = true
}

// 忘记密码
const forgotPassword = () => {
  ElMessage.info('忘记密码功能开发中...')
}

// 发送验证码
const sendCaptcha = () => {
  if (registerForm.email === '') {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  // 验证邮箱格式
  if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@#$%^&+=]{6,20}$/.test(registerForm.email ?? '')) {
    ElMessage.warning('请输入正确的邮箱格式')
    return
  }

  // 发送验证码
  sendRegisterCaptcha(registerForm.email)
  ElMessage.success(`验证码已发送到手机号：${registerForm.email}`)
  
  // 开始倒计时
  countDown.value = 60
  timer = window.setInterval(() => {
    countDown.value--
    if (countDown.value <= 0) {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
  }, 1000)
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      
      try {
        // 调用store中的登录方法
        const response = await userStore.login(loginForm)
        
        // 登录成功
        ElMessage.success('登录成功')
        
        // 关闭登录对话框
        loginDialogVisible.value = false
        
        // 发送登录成功事件，将用户信息传递给父组件
        emit('login-success', {
          userName: response.nickName || response.username || '用户',
          avatar: response.avatar || '/src/assets/default-avatar.png'
        })
        
        // 可以根据需要重定向到特定页面
        // router.push('/dashboard')
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : '登录失败，请重试'
        ElMessage.error(errorMsg)
      } finally {
        loading.value = false
      }
    } else {
      console.log('登录验证失败', fields)
    }
  })
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      
      try {
        // 调用注册API
        await userStore.register(registerForm)
        ElMessage.success('注册成功')
        registerDialogVisible.value = false
        
        // 自动填充登录表单并打开登录对话框
        loginForm.userName = registerForm.userName
        loginDialogVisible.value = true
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : '注册失败，请重试'
        ElMessage.error(errorMsg)
      } finally {
        loading.value = false
      }
    } else {
      console.log('注册验证失败', fields)
    }
  })
}

// 定义事件
const emit = defineEmits<{
  (e: 'login-success', userData: { userName: string, avatar: string }): void
}>()

// 对外暴露方法
defineExpose({
  openLoginDialog,
  openRegisterDialog
})
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}

.switch-auth {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 12px;
  color: #606266;
  font-size: 14px;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.verify-code-item :deep(.el-form-item__content) {
  display: flex;
  gap: 10px;
}

.verify-input {
  flex: 1;
}
</style> 