<template>
  <div class="profile-container">
    <div class="profile-header">
      <h2 class="title">个人中心</h2>
    </div>
    
    <div class="profile-tabs">
      <el-tabs v-model="activeTab" class="profile-tabs">
        <el-tab-pane label="我的课程" name="myCourses">
          <!-- 最近学习课程卡片列表 -->
          <div v-if="!loading && learningList.length > 0" class="course-list">
            <el-card v-for="item in learningList" :key="item.id" class="learning-card" shadow="hover">
              <!-- 课程封面 -->
              <div class="course-cover">
                <el-image 
                  :src="item.courseCover || defaultCover" 
                  fit="cover"
                  :preview-src-list="item.courseCover ? [item.courseCover] : []"
                  alt="课程封面">
                  <template #error>
                    <div class="image-placeholder">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
                
                <!-- 未开始学习标记 -->
                <div v-if="item.lastLearnProgress === '未开始学习'" class="not-started-badge">
                  未开始
                </div>
              </div>
              
              <!-- 课程信息 -->
              <div class="course-info">
                <h3 class="course-title">{{ item.courseName }}</h3>
                <p class="course-desc">{{ item.description }}</p>
                
                <!-- 学习进度信息 -->
                <div class="learning-meta">
                  <div class="meta-item">
                    <span class="label">教师:</span>
                    <span class="value">{{ item.teacherName }}</span>
                  </div>
                  
                  <div class="meta-item">
                    <span class="label">{{ item.lastLearnProgress === '未开始学习' ? '选课时间:' : '上次学习:' }}</span>
                    <span class="value">{{ item.lastLearn }}</span>
                  </div>
                  
                  <div class="meta-item">
                    <span class="label">学习进度:</span>
                    <span class="value" :class="{'highlight': item.lastLearnProgress !== '未开始学习', 'not-started': item.lastLearnProgress === '未开始学习'}">
                      {{ item.lastLearnProgress }}
                    </span>
                  </div>
                </div>
                
                <!-- 按钮 -->
                <el-button 
                  type="primary" 
                  class="continue-btn"
                  @click="continueLearning(item.courseId)">
                  {{ item.lastLearnProgress === '未开始学习' ? '开始学习' : '继续学习' }}
                </el-button>
              </div>
            </el-card>
          </div>
          
          <!-- 分页组件 -->
          <div class="pagination-container" v-if="!loading && learningList.length > 0">
            <el-pagination
              v-model:currentPage="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
          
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
        </el-tab-pane>
        
        <el-tab-pane label="推荐课程" name="recommendedCourses">
          <!-- 推荐课程内容 -->
          <div v-if="!recommendLoading && recommendedCourses.length > 0" class="recommended-courses">
            <el-card 
              v-for="course in recommendedCourses" 
              :key="course.id" 
              class="course-card" 
              shadow="hover"
              @click="viewCourseDetail(course.id)">
              <div class="course-cover">
                <el-image 
                  :src="course.cover || defaultCover" 
                  fit="cover" 
                  alt="课程封面">
                  <template #error>
                    <div class="image-placeholder">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
              </div>
              
              <div class="course-info">
                <h3 class="course-title">{{ course.name }}</h3>
                <p class="course-desc">{{ course.description }}</p>
                
                <div class="course-meta">
                  <div class="meta-item">
                    <span class="label">教师:</span>
                    <span class="value">{{ course.teacherName }}</span>
                  </div>
                  
                  <div class="meta-item">
                    <span class="label">难度:</span>
                    <span class="value">{{ course.level }}</span>
                  </div>
                </div>
                
                <el-button type="primary" class="view-btn">
                  查看详情
                </el-button>
              </div>
            </el-card>
          </div>
          
          <!-- 加载中 -->
          <div v-else-if="recommendLoading" class="loading-placeholder">
            <el-skeleton :rows="3" animated />
          </div>
          
          <!-- 暂无推荐课程 -->
          <div v-else class="no-data">
            <el-empty description="暂无推荐课程" />
            <el-button type="primary" @click="goToCourses">浏览全部课程</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { getLearningProgressList } from '@/api/user'

// 路由
const router = useRouter()

// 当前激活的选项卡
const activeTab = ref('myCourses')

// 默认封面图片
const defaultCover = '/images/default-course-cover.jpg'

// 学习数据列表
const learningList = ref<any[]>([])

// 分页数据
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 推荐课程数据
const recommendedCourses = ref<any[]>([])

// 加载状态
const loading = ref(true)
const recommendLoading = ref(true)

// 获取学习进度列表
const fetchLearningProgressList = async () => {
  try {
    loading.value = true
    const res = await getLearningProgressList(currentPage.value, pageSize.value)
    if (res && res.list) {
      learningList.value = res.list
      total.value = res.total
    }
  } catch (error) {
    console.error('获取学习进度失败:', error)
    ElMessage.error('获取学习进度失败')
  } finally {
    loading.value = false
  }
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  fetchLearningProgressList()
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchLearningProgressList()
}

// 获取推荐课程
// const fetchRecommendedCourses = async () => {
//   try {
//     recommendLoading.value = true
//     const res = await getRecommendCourses()
//     if (res) {
//       recommendedCourses.value = res
//     }
//   } catch (error) {
//     console.error('获取推荐课程失败:', error)
//     ElMessage.error('获取推荐课程失败')
//   } finally {
//     recommendLoading.value = false
//   }
// }

// 继续学习
const continueLearning = (courseId: number) => {
  if (courseId) {
    router.push(`/learn/${courseId}`)
  }
}

// 浏览课程
const goToCourses = () => {
  router.push('/category')
}

// 查看课程详情
const viewCourseDetail = (courseId: number) => {
  router.push(`/course/${courseId}`)
}

onMounted(() => {
  fetchLearningProgressList()
  // fetchRecommendedCourses()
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

.profile-tabs {
  width: 100%;
}

.profile-content, .recommended-courses, .course-list {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
}

.learning-card, .course-card {
  border-radius: 8px;
  transition: transform 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 320px;
  height: 450px;
  
  &:hover {
    transform: translateY(-5px);
    cursor: pointer;
  }
}

.course-cover {
  width: 100%;
  height: 180px;
  overflow: hidden;
  position: relative;
  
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
  
  .not-started-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background-color: #67c23a;
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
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

.learning-meta, .course-meta {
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
      
      &.not-started {
        color: #67c23a;
        font-weight: 500;
      }
    }
  }
}

.continue-btn, .view-btn {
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

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
</style>