<template>
  <div class="profile-container">
    <div class="profile-header">
      <h2 class="title">个人中心</h2>
    </div>
    
    <div class="profile-content">
      <!-- 最近学习课程卡片 -->
      <el-card v-if="!loading && learningData.courseId" class="learning-card" shadow="hover">
        <!-- 课程封面 -->
        <div class="course-cover">
          <el-image 
            :src="learningData.courseCover || defaultCover" 
            fit="cover"
            :preview-src-list="learningData.courseCover ? [learningData.courseCover] : []"
            alt="课程封面">
            <template #error>
              <div class="image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
            </template>
          </el-image>
        </div>
        
        <!-- 课程信息 -->
        <div class="course-info">
          <h3 class="course-title">{{ learningData.courseName }}</h3>
          <p class="course-desc">{{ learningData.description }}</p>
          
          <!-- 学习进度信息 -->
          <div class="learning-meta">
            <div class="meta-item">
              <span class="label">教师:</span>
              <span class="value">{{ learningData.teacherName }}</span>
            </div>
            
            <div class="meta-item">
              <span class="label">上次学习:</span>
              <span class="value">{{ learningData.lastLearn }}</span>
            </div>
            
            <div class="meta-item">
              <span class="label">学习进度:</span>
              <span class="value highlight">{{ learningData.lastLearnProgress }}</span>
            </div>
          </div>
          
          <!-- 继续学习按钮 -->
          <el-button type="primary" class="continue-btn" @click="continueLearning">
            继续学习
          </el-button>
        </div>
      </el-card>
      
      <!-- 加载中 -->
      <el-card v-else-if="loading" class="learning-card" shadow="hover">
        <div class="loading-placeholder">
          <el-skeleton :rows="3" animated />
        </div>
      </el-card>
      
      <!-- 暂无学习记录 -->
      <el-card v-else class="learning-card" shadow="hover">
        <div class="no-data">
          <el-empty description="暂无学习记录" />
          <el-button type="primary" @click="goToCourses">浏览课程</el-button>
        </div>
      </el-card>
      
      <!-- 其他个人信息卡片可以在这里添加 -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { getLearningProgress } from '@/api/user'

// 路由
const router = useRouter()

// 默认封面图片
const defaultCover = '/images/default-course-cover.jpg'

// 学习数据
const learningData = ref({
  courseId: 0,
  courseName: '',
  description: '',
  courseCover: '',
  teacherName: '',
  lastLearn: '',
  lastLearnProgress: ''
})

// 加载状态
const loading = ref(true)

// 获取学习进度
const fetchLearningProgress = async () => {
  try {
    loading.value = true
    const res = await getLearningProgress()
    if (res) {
      learningData.value = res
    }
  } catch (error) {
    console.error('获取学习进度失败:', error)
    ElMessage.error('获取学习进度失败')
  } finally {
    loading.value = false
  }
}

// 继续学习
const continueLearning = () => {
  if (learningData.value.courseId) {
    router.push(`/learn/${learningData.value.courseId}`)
  }
}

// 浏览课程
const goToCourses = () => {
  router.push('/courses')
}

onMounted(() => {
  fetchLearningProgress()
})
</script>

<style scoped lang="scss">
.profile-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.profile-header {
  margin-bottom: 24px;
  
  .title {
    font-size: 24px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin: 0;
  }
}

.profile-content {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.learning-card {
  border-radius: 8px;
  transition: transform 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  
  &:hover {
    transform: translateY(-5px);
  }
}

.course-cover {
  width: 100%;
  height: 180px;
  overflow: hidden;
  
  .el-image {
    width: 100%;
    height: 100%;
    display: block;
  }
  
  .image-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--el-fill-color-light);
    color: var(--el-text-color-secondary);
    font-size: 24px;
  }
}

.course-info {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.course-title {
  font-size: 18px;
  margin-top: 0;
  margin-bottom: 8px;
  color: var(--el-text-color-primary);
}

.course-desc {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 16px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.learning-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
  
  .meta-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    
    .label {
      color: var(--el-text-color-secondary);
      font-weight: 500;
      min-width: 70px;
    }
    
    .value {
      color: var(--el-text-color-primary);
      
      &.highlight {
        color: var(--el-color-primary);
        font-weight: 500;
      }
    }
  }
}

.continue-btn {
  margin-top: auto;
  width: 100%;
}

.no-data, .loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px 0;
}
</style>