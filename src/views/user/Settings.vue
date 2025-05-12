<template>
  <div class="settings-container">
    <el-card class="settings-card">
      <el-tabs v-model="activeTab" class="settings-tabs">
        <el-tab-pane label="资料设置" name="profile">
          <div class="profile-form">
            <div class="avatar-section">
              <div class="avatar-label">头像</div>
              <el-avatar :size="100" :src="userProfile.avatar || defaultAvatar" class="user-avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <div class="avatar-actions">
                <el-upload
                  class="avatar-uploader"
                  :show-file-list="false"
                  :before-upload="beforeAvatarUpload"
                  :http-request="handleAvatarUpload"
                >
                  <el-button type="primary">编辑头像</el-button>
                </el-upload>
              </div>
            </div>

            <el-form 
              :model="userProfile" 
              :rules="profileRules"
              ref="profileFormRef"
              label-width="100px"
              class="settings-form"
            >
              <el-form-item label="昵称" prop="nickName">
                <el-input v-model="userProfile.nickName" maxlength="30" show-word-limit />
              </el-form-item>

              <el-form-item label="常用邮箱" prop="email">
                <div class="email-row">
                  <el-input v-model="userProfile.email" disabled readonly class="email-input" />
                  <el-button type="primary" text class="verify-btn">修改绑定</el-button>
                </div>
              </el-form-item>

              <el-form-item label="手机号码" prop="phone">
                <div class="phone-row">
                  <el-input v-model="userProfile.phonenumber" disabled maxlength="11" class="phone-input" />
                  <el-tag v-if="isPhoneVerified" type="success" size="small">已验证</el-tag>
                </div>
                <div class="input-tips">用于接收通知消息及课程提醒，该信息不会对外公开</div>
              </el-form-item>

              <el-form-item label="真实姓名" prop="realName">
                <el-input v-model="userProfile.realName" />
                <div class="input-tips">用于获取证书上的名称，如不填写，则取自昵称</div>
              </el-form-item>

              <el-form-item label="性别" prop="gender">
                <el-radio-group v-model="userProfile.gender">
                  <el-radio label="M">男</el-radio>
                  <el-radio label="F">女</el-radio>
                  <el-radio label="">其他</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="生日" prop="birthday">
                <el-date-picker 
                  v-model="userProfile.birthday" 
                  type="date" 
                  placeholder="请输入" 
                  style="width: 100%;"
                  @change="handleDateChange"
                />
              </el-form-item>

              <el-form-item label="最高学历" prop="education">
                <el-radio-group v-model="userProfile.education">
                  <el-radio label="博士">博士</el-radio>
                  <el-radio label="研究生">研究生</el-radio>
                  <el-radio label="本科">本科</el-radio>
                  <el-radio label="专科">专科</el-radio>
                  <el-radio-group class="secondary-radio-group">
                    <el-radio label="高中">高中</el-radio>
                    <el-radio label="初中">初中</el-radio>
                    <el-radio label="小学">小学</el-radio>
                    <el-radio label="其他">其他</el-radio>
                  </el-radio-group>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="个人简介">
                <el-input
                  v-model="userProfile.introduction"
                  type="textarea"
                  :rows="4"
                  maxlength="500"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="submitProfileForm">保存修改</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <el-tab-pane label="账号设置" name="account">
          <el-form
            :model="accountForm"
            :rules="accountRules"
            ref="accountFormRef"
            label-width="100px"
            class="settings-form"
          >
            <el-form-item label="账号ID" prop="userId">
              <el-input v-model="accountForm.userId" disabled readonly />
            </el-form-item>

            <!-- 身份选择区域 - 仅游客可见 -->
            <el-form-item v-if="isGuest" label="身份选择" prop="roleId">
              <div class="role-selection">
                <el-radio-group v-model="accountForm.roleId">
                  <el-radio :label="2">教师</el-radio>
                  <el-radio :label="3">学生</el-radio>
                </el-radio-group>
                <div class="input-tips">选择身份后需要重新登录</div>
                <el-button type="primary" @click="updateRole" :disabled="!accountForm.roleId">确认修改身份</el-button>
              </div>
            </el-form-item>

            <!-- 身份显示区域 - 非游客可见 -->
            <el-form-item v-else label="当前身份" prop="role">
              <el-tag :type="roleTagType">{{ roleName }}</el-tag>
              <div class="input-tips">身份一旦确定，无法修改</div>
            </el-form-item>

            <el-form-item label="修改密码" class="password-section">
              <el-button type="primary" @click="showPasswordDialog = true">修改密码</el-button>
            </el-form-item>

            <el-form-item label="账号注销" class="delete-section">
              <el-button type="danger" @click="showDeleteDialog = true">注销账号</el-button>
              <div class="input-tips danger-tip">注意：账号注销后，所有数据将无法恢复</div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 密码修改对话框 -->
    <el-dialog
      v-model="showPasswordDialog"
      title="修改密码"
      width="500px"
    >
      <el-form
        :model="passwordForm"
        :rules="passwordRules"
        ref="passwordFormRef"
        label-width="100px"
      >
        <el-form-item label="当前密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            show-password
            placeholder="请输入当前密码"
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            show-password
            placeholder="请输入新密码"
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            show-password
            placeholder="请再次输入新密码"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPasswordDialog = false">取消</el-button>
          <el-button type="primary" @click="changePassword">确认修改</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 账号注销确认对话框 -->
    <el-dialog
      v-model="showDeleteDialog"
      title="确认注销账号"
      width="500px"
    >
      <div class="delete-warning">
        <el-alert
          title="注销账号将删除您的所有数据，包括学习记录、购买的课程等，且无法恢复。"
          type="error"
          :closable="false"
          show-icon
        />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showDeleteDialog = false">取消</el-button>
          <el-button type="danger" @click="deleteAccount">确认注销</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UserFilled } from '@element-plus/icons-vue'
import useUserStore from '@/stores/user'
import { getUserProfile, updateUserProfile, updateUserAvatar, updateUserPassword, updateUserRole } from '@/api/user/user'
import type { UserProfileUpdateParams } from '@/api/user/user'
import type { UserProfile } from '@/types/user'
import router from "@/router";

const userStore = useUserStore()
const activeTab = ref('profile')
const profileFormRef = ref()
const accountFormRef = ref()
const passwordFormRef = ref()
const defaultAvatar = ref('/src/assets/default-avatar.png')
const isPhoneVerified = ref(false)
const showPasswordDialog = ref(false)
const showDeleteDialog = ref(false)

// 判断是否为游客
const isGuest = computed(() => {
  return userStore.roles.includes('GUEST')
})

// 角色名称和标签类型
const roleName = computed(() => {
  if (userStore.roles.includes('ADMIN')) return '管理员'
  if (userStore.roles.includes('TEACHER')) return '教师'
  if (userStore.roles.includes('STUDENT')) return '学生'
  return '游客'
})

const roleTagType = computed(() => {
  if (userStore.roles.includes('ADMIN')) return 'danger'
  if (userStore.roles.includes('TEACHER')) return 'warning'
  if (userStore.roles.includes('STUDENT')) return 'success'
  return 'info'
})

// 用户资料表单
const userProfile = reactive<UserProfile>({
  userId: userStore.userInfo?.id || '',
  nickName: userStore.userInfo?.nickName || '',
  realName: '',
  gender: '',
  birthday: '',
  email: userStore.userInfo?.email || '',
  phonenumber: userStore.userInfo?.phonenumber || '',
  avatar: userStore.userInfo?.avatar || '',
  education: '本科',
  introduction: ''
})

// 账号设置表单
const accountForm = reactive({
  userId: userStore.userInfo?.id || '',
  roleId: null as number | null, // 选择的角色ID
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 表单验证规则
const profileRules = {
  nickName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 30, message: '长度在2到30个字符之间', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phonenumber: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
}

const accountRules = {}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, message: '密码长度不能少于8个字符', trigger: 'blur' },
    {
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
      message: '密码必须包含大小写字母和数字',
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 头像上传前校验
const beforeAvatarUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg'
  const isPNG = file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG && !isPNG) {
    ElMessage.error('头像只能是JPG或PNG格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像大小不能超过2MB!')
    return false
  }
  return true
}

// 自定义上传头像
const handleAvatarUpload = async (options) => {
  const formData = new FormData()
  formData.append('avatar', options.file)

  try {
    const res = await updateUserAvatar(formData)
    userProfile.avatar = res.url
    ElMessage.success('头像上传成功')
    // 更新Pinia
    await userStore.updateUser()
  } catch (error) {
    console.log(error)
    ElMessage.error('头像上传失败')
  }
}

// 自定义校验规则
const validatePhone = (rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入手机号码'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入有效的手机号码'))
  } else {
    callback()
  }
}

// Element Plus日期选择器change事件
const handleDateChange = (options: any) => {
  userProfile.birthday = options
}

// 提交个人资料表单
const submitProfileForm = async () => {
  if (!profileFormRef.value) return

  await profileFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        // 格式化日期
        let formattedBirthday: string | undefined = undefined
        if (userProfile.birthday) {
          if (typeof userProfile.birthday === 'string') {
            formattedBirthday = userProfile.birthday
          } else {
            // 格式化日期为YYYY-MM-DD字符串
            const birthdayDate = new Date(userProfile.birthday as any)
            formattedBirthday = birthdayDate.toISOString().split('T')[0]
          }
        }

        const profileData: UserProfileUpdateParams = {
          userId: userProfile.userId,
          nickName: userProfile.nickName,
          realName: userProfile.realName,
          gender: userProfile.gender,
          birthday: formattedBirthday,
          education: userProfile.education,
          introduction: userProfile.introduction,
        }

        await updateUserProfile(profileData)
        ElMessage.success('个人资料更新成功')
        // 更新Pinia
        await userStore.updateUser()
      } catch (error: any) {
        if (error.response && error.response.data) {
          ElMessage.error(error.response.data.message || '个人资料更新失败')
        } else {
          ElMessage.error('个人资料更新失败')
        }
      }
    }
  })
}

// 修改密码
const changePassword = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        await updateUserPassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        ElMessage.success('密码修改成功，请重新登录')
        showPasswordDialog.value = false
        
        // 清空表单
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        
        // 提示用户重新登录
        setTimeout(() => {
          userStore.logout()
          router.push('/')
        }, 1500)
      } catch (error) {
        ElMessage.error('密码修改失败，请确认当前密码是否正确')
      }
    }
  })
}

// 注销账号
const deleteAccount = async () => {
  try {
    await ElMessageBox.confirm(
      '此操作将永久删除您的账号，是否继续?',
      '警告',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    // TODO 这里应该调用接口实现账号注销
    ElMessage.success('账号已注销')
    userStore.logout()
    window.location.href = '/'
  } catch {
    // 用户取消了操作
  }
}

// 更新用户角色
const updateRole = async () => {
  if (!accountForm.roleId) {
    ElMessage.warning('请选择身份')
    return
  }

  try {
    await ElMessageBox.confirm(
      '修改身份后需要重新登录，是否继续?',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    await updateUserRole(accountForm.userId, accountForm.roleId)
    ElMessage.success('身份修改成功，请重新登录')
    
    // 退出登录并跳转到登录页
    setTimeout(() => {
      userStore.logout()
      router.push('/login')
    }, 1500)
  } catch (error) {
    // 用户取消了操作或发生错误
    if (error !== 'cancel') {
      ElMessage.error('身份修改失败')
    }
  }
}

// 获取用户资料
const fetchUserProfile = async () => {
  try {
    const response = await getUserProfile()
    const profile = response
    // 更新表单数据
    userProfile.nickName = profile.nickName || userProfile.nickName
    userProfile.realName = profile.realName || ''
    userProfile.gender = profile.gender || '男'
    userProfile.birthday = profile.birthday || ''
    userProfile.email = profile.email || userProfile.email
    userProfile.phonenumber = profile.phonenumber || ''
    userProfile.avatar = profile.avatar || userProfile.avatar
    userProfile.education = profile.education || '本科'
    userProfile.introduction = profile.introduction || ''
    // 检查手机是否已验证
    isPhoneVerified.value = !!profile.phoneVerified
  } catch (error) {
    ElMessage.error('获取个人资料失败')
  }
}

onMounted(() => {
  fetchUserProfile()
  
  // 获取用户角色信息
  if (!userStore.roles || userStore.roles.length === 0) {
    userStore.roles = JSON.parse(localStorage.getItem('roles') || '[]')
  }
})
</script>

<style scoped>
.settings-container {
  width: 60%;
  min-height: 800px;
  margin: 0 auto;
  padding: 20px;
}

.settings-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.settings-tabs {
  width: 100%;
}

.settings-form {
  max-width: 650px;
  margin-top: 20px;
}

.avatar-section {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
}

.avatar-label {
  width: 100px;
  text-align: right;
  padding-right: 12px;
  font-weight: 500;
}

.user-avatar {
  margin: 0 20px;
}

.email-row, .phone-row {
  display: flex;
  align-items: center;
}

.email-input, .phone-input {
  flex: 1;
}

.verify-btn {
  margin-left: 10px;
}

.input-tips {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.danger-tip {
  color: #f56c6c;
}

.secondary-radio-group {
  margin-top: 10px;
}

.password-section, .delete-section {
  margin-top: 20px;
}

.checkbox-item {
  margin-bottom: 15px;
}

.checkbox-desc {
  font-size: 12px;
  color: #909399;
  margin-left: 25px;
  margin-top: 4px;
}

.delete-warning {
  margin-bottom: 20px;
}

/* 确保所有标签页表单高度一致 */
.el-tab-pane {
  min-height: 650px;
}

.role-selection {
  margin-top: 10px;
}

.role-selection .el-button {
  margin-top: 15px;
}
</style>