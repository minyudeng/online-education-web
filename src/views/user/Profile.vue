<template>
  <div class="profile-container">
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <h2>个人中心</h2>
        </div>
      </template>
      
      <div class="profile-content">
        <div class="user-avatar">
          <el-avatar :src="userInfo.avatar" :size="120" />
          <el-button type="primary" size="small" class="upload-btn" @click="handleAvatarClick">
            更换头像
          </el-button>
          <input
            type="file"
            ref="fileInput"
            style="display: none"
            accept="image/*"
            @change="handleAvatarChange"
          />
        </div>
        
        <div class="user-info">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="用户名">{{ userInfo.userName }}</el-descriptions-item>
            <el-descriptions-item label="昵称">{{ userInfo.nickName }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ userInfo.email }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ userInfo.phone || '未设置' }}</el-descriptions-item>
            <el-descriptions-item label="注册时间">{{ formatDate(userInfo.createTime) }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      
      <div class="stats-section">
        <h3>学习统计</h3>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-statistic title="已学课程" :value="stats.coursesCount" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="学习时长" :value="stats.learnTime">
              <template #suffix>小时</template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="完成课程" :value="stats.completedCourses" />
          </el-col>
        </el-row>
      </div>
      
      <div class="recent-activity">
        <h3>最近活动</h3>
        <el-timeline>
          <el-timeline-item
            v-for="(activity, index) in activities"
            :key="index"
            :timestamp="activity.time"
            :type="activity.type"
          >
            {{ activity.content }}
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import useUserStore from '@/stores/user'
import { getUserProfile, updateUserAvatar } from '@/api/user/user'

const userStore = useUserStore()
const fileInput = ref<HTMLElement | null>(null)

// 用户信息
const userInfo = ref({
  userName: '',
  nickName: '',
  email: '',
  phone: '',
  avatar: '',
  createTime: ''
})

// 学习统计
const stats = ref({
  coursesCount: 0,
  learnTime: 0,
  completedCourses: 0
})

// 最近活动
const activities = ref([
  { content: '完成了《Vue3 入门到精通》第三章的学习', time: '2023-06-15', type: 'success' },
  { content: '参与了《Web前端开发实战》的直播课', time: '2023-06-10', type: 'info' },
  { content: '购买了《React 高级教程》课程', time: '2023-06-05', type: 'primary' }
])

// 获取用户信息
const getUserInfo = async () => {
  try {
    const res = await getUserProfile()
    userInfo.value = res.data
    
    // 获取学习统计数据 - 实际项目中应调用相应API
    stats.value = {
      coursesCount: 12,
      learnTime: 36.5,
      completedCourses: 8
    }
  } catch (error) {
    ElMessage.error('获取用户信息失败')
    console.error(error)
  }
}

// 点击更换头像按钮
const handleAvatarClick = () => {
  fileInput.value?.click()
}

// 处理头像上传
const handleAvatarChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) return
  
  // 验证文件类型和大小
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return
  }
  
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return
  }
  
  try {
    const formData = new FormData()
    formData.append('avatar', file)
    
    const res = await updateUserAvatar(formData)
    
    // 更新头像
    userInfo.value.avatar = res.data.avatarUrl
    
    // 更新用户存储中的头像
    if (userStore.userInfo) {
      userStore.userInfo.avatar = res.data.avatarUrl
      localStorage.setItem('userInfo', JSON.stringify(userStore.userInfo))
    }
    
    ElMessage.success('头像更新成功')
  } catch (error) {
    ElMessage.error('头像上传失败')
    console.error(error)
  }
}

// 格式化日期
const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '未知'
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

onMounted(() => {
  getUserInfo()
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.profile-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-content {
  display: flex;
  margin-bottom: 30px;
}

.user-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 40px;
}

.upload-btn {
  margin-top: 10px;
}

.user-info {
  flex: 1;
}

.stats-section {
  margin-bottom: 30px;
}

.recent-activity {
  margin-top: 20px;
}

h3 {
  margin-bottom: 15px;
  font-weight: 500;
  color: #333;
}
</style>