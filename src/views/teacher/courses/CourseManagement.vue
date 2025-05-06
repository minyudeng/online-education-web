<template>
  <div class="course-management">
    <!-- 页面标题和创建按钮 -->
    <div class="header">
      <div class="title-container">
        <h1 class="title">课程管理</h1>
        <p class="subtitle">创建和管理您的所有课程</p>
      </div>
      <el-button type="primary" class="create-button" @click="showNewCourseModal">
        <plus class="icon" />
        创建新课程
      </el-button>
    </div>

    <!-- 搜索和筛选工具栏 -->
    <div class="toolbar">
      <div class="search-container">
        <search class="search-icon" />
        <el-input
          v-model="searchQuery"
          placeholder="搜索课程..."
          class="search-input"
          clearable
          @keyup.enter="handleSearch"
        />
      </div>
      <el-select 
        v-model="statusFilter" 
        class="filter-select" 
        placeholder="筛选状态"
        @change="handleSearch"
      >
        <template #prefix>
          <filter-icon class="filter-icon" />
        </template>
        <el-option value="all" label="所有状态" />
        <el-option value="0" label="草稿" />
        <el-option value="1" label="审核中" />
        <el-option value="2" label="已发布" />
        <el-option value="3" label="已下架" />
      </el-select>
      <el-button type="primary" @click="handleSearch" :disabled="loading">
        <search class="button-icon" />
        搜索
      </el-button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
    </div>

    <!-- 空状态 -->
    <div v-else-if="filteredCourses.length === 0" class="empty-state">
      <el-empty description="没有找到课程" />
    </div>

    <!-- 课程卡片网格 -->
    <el-row v-else :gutter="20" class="course-grid">
      <el-col v-for="course in filteredCourses" :key="course.id" :xs="24" :sm="12" :lg="8" class="course-col">
        <el-card class="course-card" :body-style="{ padding: '0px' }" @click="navigateToCourse(course.id)">
          <!-- 课程封面图 -->
          <div class="course-image">
            <img :src="course.coverImage" :alt="course.title" class="image" />
          </div>
          
          <!-- 课程标题和操作菜单 -->
          <div class="card-header">
            <h3 class="course-title">{{ course.title }}</h3>
            <el-dropdown trigger="click" @command="handleCommand($event, course.id)">
              <more-horizontal class="more-icon" @click.stop />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="view" class="dropdown-item">
                    <eye class="dropdown-icon" />
                    <span>查看课程</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="content" class="dropdown-item">
                    <book-open class="dropdown-icon" />
                    <span>课程内容</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="students" class="dropdown-item">
                    <users class="dropdown-icon" />
                    <span>学生管理</span>
                  </el-dropdown-item>
                  <el-dropdown-item command="edit" class="dropdown-item">
                    <edit class="dropdown-icon" />
                    <span>编辑课程</span>
                  </el-dropdown-item>
                  <el-dropdown-item divided command="delete" class="dropdown-item delete-item">
                    <trash class="dropdown-icon" />
                    <span>删除课程</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <!-- 课程描述 -->
          <div class="course-description">
            {{ course.description }}
          </div>
          
          <!-- 课程状态和更新时间 -->
          <div class="status-row">
            <el-tag :type="course.statusType" size="small">
              {{ course.statusText }}
            </el-tag>
            <div class="level-tag">
              <award class="level-icon" />
              <span>{{ getLevelText(course.level) }}</span>
            </div>
            <div class="update-time">
              <clock class="time-icon" />
              <span>{{ course.lastUpdated }}</span>
            </div>
          </div>
          
          <!-- 课程统计信息 -->
          <div class="stats-row">
            <div class="stat-item">
              <users class="stat-icon" />
              <span class="stat-value">{{ course.students }}</span>
              <span class="stat-label">学生</span>
            </div>
            <div class="stat-item">
              <book-open class="stat-icon" />
              <span class="stat-value">{{ course.chapters }}</span>
              <span class="stat-label">章节</span>
            </div>
            <div class="stat-item">
              <chevron-down class="stat-icon" />
              <span class="stat-value">{{ course.sections }}</span>
              <span class="stat-label">小节</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分页控件 -->
    <div class="pagination-container" v-if="coursesData.length > 0">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        :page-size="pagination.size"
        :current-page="pagination.current"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 新课程模态框 -->
    <new-course-modal 
      v-if="isNewCourseModalVisible" 
      @close="isNewCourseModalVisible = false"
      @course-created="handleCourseCreated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Award,
  BookOpen, 
  ChevronDown, 
  Clock, 
  Edit, 
  Eye, 
  Filter as FilterIcon, 
  MoreHorizontal, 
  Plus, 
  Search, 
  Trash, 
  Users 
} from 'lucide-vue-next'
import NewCourseModal from '@/components/teacher/NewCourseModal.vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getCourseList, deleteCourse as deleteCourseFn } from '@/api/course'
import type { CoursePageVO } from '@/types/course'

const router = useRouter()

// 控制新课程模态框显示
const isNewCourseModalVisible = ref(false)

// 搜索和筛选状态
const searchQuery = ref('')
const statusFilter = ref('all')

// 分页数据
const pagination = ref({
  current: 1,
  size: 10,
  total: 0
})

// 课程数据
const coursesData = ref<CoursePageVO[]>([])
const loading = ref(false)

// 获取课程列表
const fetchCourses = async () => {
  loading.value = true
  try {
    const response = await getCourseList({
      current: pagination.value.current,
      size: pagination.value.size,
      keyword: searchQuery.value || undefined,
      status: statusFilter.value === 'all' ? undefined : parseInt(statusFilter.value)
    })
    
    // 适配 PageHelper 返回的数据结构
    coursesData.value = response.list || []
    pagination.value.total = response.total || 0
  } catch (error) {
    ElMessage.error(typeof error === 'object' && error !== null && 'message' in error 
      ? error.message as string 
      : '获取课程列表失败')
  } finally {
    loading.value = false
  }
}

// 监听搜索和筛选条件变化
const handleSearch = () => {
  pagination.value.current = 1
  fetchCourses()
}
// 初始化页面时获取课程列表
onMounted(() => {
  fetchCourses()
})

// 显示新课程模态框
const showNewCourseModal = () => {
  isNewCourseModalVisible.value = true
}

// 处理课程创建成功
const handleCourseCreated = (newCourse: {
  id: number;
  title: string;
  description: string;
  coverUrl?: string;
}) => {
  // 重新加载课程列表
  fetchCourses()
}

// 获取难度级别文本
const getLevelText = (level: number | undefined) => {
  switch (level) {
    case 1: return '入门';
    case 2: return '初级';
    case 3: return '中级';
    case 4: return '高级';
    default: return '未知';
  }
}

// 获取状态文本和类型
const getStatusInfo = (status: number) => {
  switch (status) {
    case 0: 
      return { text: '草稿', type: 'info' };
    case 1: 
      return { text: '审核中', type: 'warning' };
    case 2: 
      return { text: '已发布', type: 'success' };
    case 3: 
      return { text: '已下架', type: 'danger' };
    default: 
      return { text: '未知', type: 'info' };
  }
}

// 根据搜索和筛选条件过滤课程
const filteredCourses = computed(() => {
  return coursesData.value.map(course => {
    const statusInfo = getStatusInfo(course.status);
    return {
      id: course.id,
      title: course.title,
      description: course.description,
      status: course.status,
      statusText: statusInfo.text,
      statusType: statusInfo.type,
      students: course.learningCount || 0,
      chapters: course.chapterCount || 0,
      sections: course.sectionCount || 0,
      lastUpdated: new Date(course.createTime).toLocaleDateString(),
      coverImage: course.coverUrl || "/placeholder.svg?height=100&width=180",
      level: course.level,
    }
  })
})

// 导航到课程详情页
const navigateToCourse = (courseId: number) => {
  router.push(`/teacher/courses/${courseId}?tab=overview`)
}

// 处理下拉菜单命令
const handleCommand = (command: string, courseId: number) => {
  switch (command) {
    case 'view':
      navigateToCourse(courseId)
      break
    case 'edit':
      router.push(`/teacher/courses/${courseId}?tab=settings`)
      break
    case 'delete':
      confirmDeleteCourse(courseId)
      break
    case 'content':
      router.push(`/teacher/courses/${courseId}?tab=content`)
      break
    case 'students':
      router.push(`/teacher/courses/${courseId}?tab=students`)
      break
  }
}

// 确认删除课程
const confirmDeleteCourse = (courseId: number) => {
  ElMessageBox.confirm(
    '确定要删除这个课程吗？此操作不可恢复。',
    '删除课程',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      deleteCourse(courseId)
    })
    .catch(() => {
      // 用户取消删除，不做任何操作
    })
}

// 删除课程
const deleteCourse = async (courseId: number) => {
  try {
    await deleteCourseFn(courseId)
    ElMessage.success('课程已成功删除')
    // 重新加载课程列表
    fetchCourses()
  } catch (error) {
    console.error('删除课程失败:', error)
    ElMessage.error(typeof error === 'string' ? error : '删除课程失败，请重试')
  }
}

// 分页相关方法
const handleSizeChange = (size: number) => {
  pagination.value.size = size
  pagination.value.current = 1
  fetchCourses()
}

const handleCurrentChange = (current: number) => {
  pagination.value.current = current
  fetchCourses()
}
</script>

<style scoped>
.course-management {
  padding: 24px;
}

/* 头部样式 */
.header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

@media (min-width: 768px) {
  .header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.title {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  line-height: 1.2;
}

.subtitle {
  color: #909399;
  margin: 8px 0 0 0;
}

.create-button {
  width: 100%;
}

@media (min-width: 768px) {
  .create-button {
    width: auto;
  }
}

.icon {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}

/* 搜索和筛选工具栏 */
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

@media (min-width: 768px) {
  .toolbar {
    flex-direction: row;
  }
}

.search-container {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #909399;
  z-index: 1;
}

.search-input {
  width: 100%;
}

.search-input :deep(input) {
  padding-left: 32px;
}

.filter-select {
  width: 100%;
}

@media (min-width: 768px) {
  .filter-select {
    width: 180px;
  }
}

.filter-icon {
  margin-right: 4px;
  width: 16px;
  height: 16px;
  color: #909399;
}

/* 课程卡片样式 */
.course-grid {
  margin-top: 20px;
}

.course-col {
  margin-bottom: 20px;
}

.course-card {
  height: 100%;
  overflow: hidden;
  transition: box-shadow 0.3s;
  cursor: pointer;
}

.course-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.course-image {
  height: 180px;
  overflow: hidden;
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.course-card:hover .image {
  transform: scale(1.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 16px 8px;
}

.course-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
  width: calc(100% - 30px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #303133;
}

.more-icon {
  width: 16px;
  height: 16px;
  color: #909399;
  cursor: pointer;
}

.dropdown-item {
  display: flex;
  align-items: center;
}

.dropdown-icon {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}

.delete-item {
  color: #f56c6c;
}

.course-description {
  padding: 0 16px 16px;
  color: #606266;
  font-size: 14px;
  height: 40px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px 16px;
}

.level-tag {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.level-icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.update-time {
  display: flex;
  align-items: center;
  color: #909399;
  font-size: 12px;
}

.time-icon {
  width: 12px;
  height: 12px;
  margin-right: 4px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 0 16px 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.stat-icon {
  width: 16px;
  height: 16px;
  color: #909399;
}

.stat-value {
  margin-top: 4px;
  font-weight: 700;
  font-size: 16px;
  color: #303133;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.loading-container {
  margin-top: 20px;
}

.empty-state {
  margin-top: 40px;
  text-align: center;
}

.button-icon {
  margin-right: 5px;
  width: 14px;
  height: 14px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 40px;
  margin-bottom: 20px;
}
</style>
