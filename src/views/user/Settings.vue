<template>
  <div class="settings-container">
    <el-card class="settings-card">
      <template #header>
        <div class="card-header">
          <h2>账户设置</h2>
        </div>
      </template>
      
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="basic">
          <el-form 
            ref="basicFormRef"
            :model="basicForm"
            :rules="basicRules"
            label-width="120px"
            class="settings-form"
          >
            <el-form-item label="用户名" prop="userName">
              <el-input v-model="basicForm.userName" disabled></el-input>
              <div class="form-tip">用户名创建后不可修改</div>
            </el-form-item>
            
            <el-form-item label="昵称" prop="nickName">
              <el-input v-model="basicForm.nickName"></el-input>
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="basicForm.email"></el-input>
            </el-form-item>
            
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="basicForm.phone"></el-input>
            </el-form-item>
            
            <el-form-item label="个人简介" prop="introduction">
              <el-input 
                v-model="basicForm.introduction"
                type="textarea"
                :rows="4"
                placeholder="请输入个人简介"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="submitBasicForm">保存修改</el-button>
              <el-button @click="resetBasicForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="安全设置" name="security">
          <el-form 
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="120px"
            class="settings-form"
          >
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword"
                type="password"
                show-password
                placeholder="请输入当前密码"
              ></el-input>
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword"
                type="password"
                show-password
                placeholder="请输入新密码"
              ></el-input>
              <div class="form-tip">密码长度8-20位，必须包含字母和数字</div>
            </el-form-item>
            
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword"
                type="password"
                show-password
                placeholder="请再次输入新密码"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="submitPasswordForm">修改密码</el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="通知设置" name="notification">
          <div class="notification-settings">
            <el-divider content-position="left">邮件通知</el-divider>
            <el-space direction="vertical" alignment="flex-start" :size="20" fill style="width: 100%">
              <el-switch
                v-model="notificationSettings.emailCourseUpdates"
                active-text="课程更新通知"
              />
              <el-switch
                v-model="notificationSettings.emailPromotions"
                active-text="促销活动通知"
              />
              <el-switch
                v-model="notificationSettings.emailNewsletter"
                active-text="每周学习动态"
              />
            </el-space>
            
            <el-divider content-position="left">站内通知</el-divider>
            <el-space direction="vertical" alignment="flex-start" :size="20" fill style="width: 100%">
              <el-switch
                v-model="notificationSettings.systemComments"
                active-text="评论与回复通知"
              />
              <el-switch
                v-model="notificationSettings.systemMessages"
                active-text="站内消息通知"
              />
            </el-space>
            
            <div class="notification-actions">
              <el-button type="primary" @click="saveNotificationSettings">保存设置</el-button>
              <el-button @click="resetNotificationSettings">重置</el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { getUserProfile, updateUserProfile, updateUserPassword, updateNotificationSettings } from '@/api/user/user'

// 当前激活的标签页
const activeTab = ref('basic')

// 表单引用
const basicFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

// 基本信息表单
const basicForm = reactive({
  userName: '',
  nickName: '',
  email: '',
  phone: '',
  introduction: ''
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 通知设置
const notificationSettings = reactive({
  emailCourseUpdates: true,
  emailPromotions: false,
  emailNewsletter: true,
  systemComments: true,
  systemMessages: true
})

// 原始通知设置（用于重置）
const originalNotificationSettings = ref({})

// 基本信息表单验证规则
const basicRules = reactive<FormRules>({
  nickName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
})

// 密码表单验证规则
const passwordRules = reactive<FormRules>({
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, max: 20, message: '密码长度在 8 到 20 个字符', trigger: 'blur' },
    { 
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,20}$/, 
      message: '密码必须包含字母和数字', 
      trigger: 'blur' 
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 获取用户信息
const getUserInfo = async () => {
  try {
    const res = await getUserProfile()
    const userInfo = res.data
    
    // 填充基本信息表单
    basicForm.userName = userInfo.userName
    basicForm.nickName = userInfo.nickName
    basicForm.email = userInfo.email
    basicForm.phone = userInfo.phone || ''
    basicForm.introduction = userInfo.introduction || ''
    
    // 获取通知设置 - 实际项目中应调用相应API
    // 这里模拟数据
    notificationSettings.emailCourseUpdates = true
    notificationSettings.emailPromotions = false
    notificationSettings.emailNewsletter = true
    notificationSettings.systemComments = true
    notificationSettings.systemMessages = true
    
    // 保存原始设置用于重置
    originalNotificationSettings.value = { ...notificationSettings }
  } catch (error) {
    ElMessage.error('获取用户信息失败')
    console.error(error)
  }
}

// 提交基本信息表单
const submitBasicForm = async () => {
  if (!basicFormRef.value) return
  
  await basicFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await updateUserProfile({
          nickName: basicForm.nickName,
          email: basicForm.email,
          phone: basicForm.phone,
          introduction: basicForm.introduction
        })
        ElMessage.success('个人信息更新成功')
      } catch (error) {
        ElMessage.error('更新失败')
        console.error(error)
      }
    }
  })
}

// 重置基本信息表单
const resetBasicForm = () => {
  basicFormRef.value?.resetFields()
  getUserInfo()
}

// 提交密码表单
const submitPasswordForm = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await updateUserPassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        ElMessage.success('密码修改成功')
        resetPasswordForm()
      } catch (error) {
        ElMessage.error('密码修改失败')
        console.error(error)
      }
    }
  })
}

// 重置密码表单
const resetPasswordForm = () => {
  passwordFormRef.value?.resetFields()
}

// 保存通知设置
const saveNotificationSettings = async () => {
  try {
    await updateNotificationSettings(notificationSettings)
    ElMessage.success('通知设置已保存')
    originalNotificationSettings.value = { ...notificationSettings }
  } catch (error) {
    ElMessage.error('保存设置失败')
    console.error(error)
  }
}

// 重置通知设置
const resetNotificationSettings = () => {
  Object.assign(notificationSettings, originalNotificationSettings.value)
}

onMounted(() => {
  getUserInfo()
})
</script>

<style scoped>
.settings-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.settings-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.settings-form {
  margin-top: 20px;
  max-width: 600px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.notification-settings {
  padding: 20px 0;
}

.notification-actions {
  margin-top: 30px;
}
</style>