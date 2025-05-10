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
                <!-- 内容部分 -->
                <div class="course-content">
                  <h3 class="course-title" :title="item.courseName">{{ item.courseName }}</h3>
                  <p class="course-desc" :title="item.description">{{ item.description }}</p>
                  
                  <!-- 学习进度信息 -->
                  <div class="learning-meta">
                    <div class="meta-item">
                      <span class="label">教师:</span>
                      <span class="value" :title="item.teacherName">{{ item.teacherName }}</span>
                    </div>
                    
                    <div class="meta-item">
                      <span class="label">{{ item.lastLearnProgress === '未开始学习' ? '选课时间:' : '上次学习:' }}</span>
                      <span class="value" :title="item.lastLearn">{{ item.lastLearn }}</span>
                    </div>
                    
                    <div class="meta-item">
                      <span class="label">学习进度:</span>
                      <span class="value" :title="item.lastLearnProgress" :class="{'highlight': item.lastLearnProgress !== '未开始学习', 'not-started': item.lastLearnProgress === '未开始学习'}">
                        {{ item.lastLearnProgress }}
                      </span>
                    </div>
                  </div>
                </div>
                
                <!-- 按钮容器 -->
                <div class="button-container">
                  <el-button 
                    type="primary" 
                    class="continue-btn"
                    @click.stop="continueLearning(item.courseId)">
                    {{ item.lastLearnProgress === '未开始学习' ? '开始学习' : '继续学习' }}
                  </el-button>
                </div>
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
                <div class="course-content">
                  <h3 class="course-title" :title="course.name">{{ course.name }}</h3>
                  <p class="course-desc" :title="course.description">{{ course.description }}</p>
                  
                  <div class="course-meta">
                    <div class="meta-item">
                      <span class="label">教师:</span>
                      <span class="value" :title="course.teacherName">{{ course.teacherName }}</span>
                    </div>
                    
                    <div class="meta-item">
                      <span class="label">难度:</span>
                      <span class="value" :title="course.level">{{ course.level }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="button-container">
                  <el-button type="primary" class="view-btn">
                    查看详情
                  </el-button>
                </div>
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
  justify-content: flex-start; /* 从左到右排列 */
  margin: 0 -12px; /* 负边距，避免左右对齐时的边缘问题 */
}

.learning-card, .course-card {
  border-radius: 8px;
  transition: transform 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 300px;
  height: 420px; /* 略微减小卡片高度 */
  margin: 0 12px 24px; /* 添加外边距，保持卡片间距 */
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }
  
  /* 禁止卡片内文本被选中，避免影响点击事件 */
  user-select: none;
}

.course-cover {
  width: 100%;
  height: 160px; /* 略微减小封面高度 */
  overflow: hidden;
  position: relative;
  flex-shrink: 0; /* 防止封面被压缩 */
  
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
    z-index: 1;
  }
}

.course-info {
  display: flex;
  flex-direction: column;
  height: calc(100% - 160px); /* 卡片高度减去封面高度 */
  padding: 12px; /* 减小内边距 */
}

.course-content {
  flex: 1;
  min-height: 0; /* 确保内容区域可以收缩 */
  overflow: hidden;
  margin-bottom: 12px;
}

.button-container {
  height: 40px; /* 固定按钮容器高度 */
  margin-top: auto; /* 将按钮推到底部 */
  flex-shrink: 0; /* 禁止按钮容器被压缩 */
}

.course-title {
  font-size: 16px; /* 减小字体大小 */
  font-weight: 600;
  margin: 0 0 8px 0;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.course-desc {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  max-height: 2.8em;
}

.learning-meta, .course-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 12px;
  border-top: 1px solid var(--el-border-color-lighter);
  
  .meta-item {
    display: flex;
    align-items: center;
    font-size: 13px;
    
    .label {
      color: var(--el-text-color-secondary);
      font-weight: 500;
      min-width: 60px;
      flex-shrink: 0;
    }
    
    .value {
      color: var(--el-text-color-primary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: calc(100% - 65px);
      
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
  width: 100%;
  height: 36px; /* 固定按钮高度 */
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