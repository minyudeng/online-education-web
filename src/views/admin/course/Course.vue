<template>
  <div class="course-review-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>课程管理</h2>
          <div class="filter-box">
            <el-select v-model="selectedStatus" placeholder="课程状态" clearable @change="loadData">
              <el-option
                v-for="item in statusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-input
              v-model="searchKeyword"
              placeholder="搜索课程名称"
              clearable
              @keyup.enter="loadData"
            >
              <template #append>
                <el-button @click="loadData">
                  <el-icon><Search /></el-icon>
                </el-button>
              </template>
            </el-input>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="courseList"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="课程名称" min-width="150">
          <template #default="{ row }">
            <div class="course-info-cell">
              <el-image 
                :src="row.coverUrl" 
                fit="cover"
                style="width: 80px; height: 45px; margin-right: 10px"
                :preview-src-list="[row.coverUrl]"
              />
              <span>{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="teacherName" label="教师" width="120" />
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="price" label="价格" width="120">
          <template #default="{ row }">
            {{ row.price ? `¥${row.price.toFixed(2)}` : '免费' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ formatStatus(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="handlePreview(row)"
            >
              预览
            </el-button>
            <template v-if="row.status === courseStatusEnum.PENDING_REVIEW">
              <el-button 
                type="success" 
                size="small" 
                @click="handleApprove(row)"
              >
                通过
              </el-button>
              <el-button 
                type="danger" 
                size="small" 
                @click="handleReject(row)"
              >
                驳回
              </el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 预览课程详情弹窗 -->
    <el-dialog v-model="previewDialogVisible" title="课程详情预览" fullscreen>
      <div v-if="currentCourse" class="course-preview">
        <div class="course-header">
          <div class="course-header-main">
            <div class="course-cover">
              <el-image 
                :src="currentCourse.coverImage" 
                fit="cover"
                style="width: 240px; height: 135px; border-radius: 8px;"
                :preview-src-list="[currentCourse.coverImage]"
              />
            </div>
            <div class="course-info">
              <h1>{{ currentCourse.title }}</h1>
              <div class="course-meta">
                <div class="meta-item">
                  <el-icon><Calendar /></el-icon>
                  <span>最后更新: {{ formatDateTime(currentCourse.lastUpdated) }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>学习人数: {{ currentCourse.studentCount || 0 }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><PriceTag /></el-icon>
                  <span>价格: {{ currentCourse.price ? `¥${currentCourse.price.toFixed(2)}` : '免费' }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><Odometer /></el-icon>
                  <span>难度: {{ formatLevel(currentCourse.level) }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><VideoPlay /></el-icon>
                  <span>状态: {{ formatStatus(currentCourse.status) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <el-divider content-position="left">课程详情</el-divider>
        
        <div class="course-content">
          <div class="course-description">
            <h3>课程介绍</h3>
            <p>{{ currentCourse.description }}</p>
          </div>
          
          <div class="course-chapters" v-if="currentCourse.chapters && currentCourse.chapters.length > 0">
            <h3>课程大纲</h3>
            <el-collapse>
              <el-collapse-item 
                v-for="chapter in currentCourse.chapters" 
                :key="chapter.id"
                :title="`${chapter.title}`"
              >
                <div v-for="section in chapter.sections" :key="section.id" class="course-section">
                  <div class="section-title">
                    <div class="section-info">
                      <el-icon><Document /></el-icon>
                      <span>{{ section.title }}</span>
                    </div>
                    <div class="section-meta">
                      <span class="section-duration">{{ formatDuration(section.duration) }}</span>
                      <el-tag v-if="section.free" type="success" size="small">免费试看</el-tag>
                      <el-tag v-else type="info" size="small">
                        {{ formatResourceType(section.resourceType) }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="previewDialogVisible = false">关闭</el-button>
          <template v-if="currentCourse && currentCourse.status === courseStatusEnum.PENDING_REVIEW">
            <el-button type="success" @click="handlePreviewApprove">
              通过审核
            </el-button>
            <el-button type="danger" @click="handlePreviewReject">
              驳回课程
            </el-button>
          </template>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Calendar, User, PriceTag, Odometer, VideoPlay, Document } from '@element-plus/icons-vue'
import { getCourseData, getCourseList, updateCourse } from "@/api/course"
import { courseStatusEnum } from "@/types/course"

interface Course {
  id: number;
  title: string;
  coverUrl: string;
  teacherName: string;
  categoryName: string;
  price: number;
  description: string;
  createTime: string;
  status: number;
  chapters?: any[];
}

interface CourseChapter {
  id: number;
  title: string;
  sections: CourseSection[];
}

interface CourseSection {
  id: number;
  title: string;
  duration: number;
  resourceType: number;
  free: boolean;
}

interface ApiCourseDetails {
  id: number;
  title: string;
  description: string;
  status: number;
  studentCount: number;
  price: number;
  level: number;
  lastUpdated: string;
  coverImage: string;
  chapters: CourseChapter[];
}

// 数据定义
const loading = ref(false)
const courseList = ref<Course[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchKeyword = ref('')
const selectedStatus = ref<number | null>(null)

// 课程状态选项
const statusOptions = [
  { value: courseStatusEnum.DRAFT, label: '草稿' },
  { value: courseStatusEnum.PENDING_REVIEW, label: '待审核' },
  { value: courseStatusEnum.PUBLISHED, label: '已发布' },
  { value: courseStatusEnum.OFFLINE, label: '已下架' }
]

// 预览相关
const previewDialogVisible = ref(false)
const currentCourse = ref<ApiCourseDetails | null>(null)

// 初始化
onMounted(() => {
  loadData()
})

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await getCourseList({
      current: currentPage.value,
      size: pageSize.value,
      keyword: searchKeyword.value,
      status: selectedStatus.value,
    })

    courseList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('加载课程数据失败', error)
    ElMessage.error('加载数据失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 获取状态标签类型
const getStatusTagType = (status: number) => {
  const typeMap: Record<number, string> = {
    0: 'info',      // 草稿
    1: 'warning',   // 待审核
    2: 'success',   // 已发布
    3: 'danger'     // 已下架
  }
  return typeMap[status] || ''
}

// 预览课程
const handlePreview = async (course: Course) => {
  try {
    const res = await getCourseData(course.id)
    if (res) {
      currentCourse.value = res
      previewDialogVisible.value = true
    } else {
      ElMessage.error('获取课程详情失败')
    }
  } catch (error) {
    console.error('获取课程详情失败', error)
    ElMessage.error('获取课程详情失败，请稍后重试')
  }
}

// 审核通过
const handleApprove = (course: Course) => {
  ElMessageBox.confirm(
    `确定要通过"${course.title}"的审核吗？`,
    '审核确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success',
    }
  )
    .then(async () => {
      try {
        await updateCourse({
          id: course.id,
          status: courseStatusEnum.PUBLISHED
        })
        ElMessage.success('操作成功')
      } catch (error) {
        console.error('审核操作失败', error)
        ElMessage.error('操作失败，请稍后重试')
      }
    })
    .catch(() => {
      // 用户取消了操作
    }).finally(() => {
      loadData()
      if (previewDialogVisible.value) {
        previewDialogVisible.value = false
      }
    })
}

// 直接点击驳回按钮
const handleReject = (course: Course) => {
  ElMessageBox.confirm(
    `确定要驳回"${course.title}"的审核吗？`,
    '驳回确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(async () => {
      try {
        await updateCourse({
          id: course.id,
          status: courseStatusEnum.DRAFT
        })
        ElMessage.success('课程已驳回')
      } catch (error) {
        console.error('驳回操作失败', error)
        ElMessage.error('操作失败，请稍后重试')
      }
    })
    .catch(() => {
      // 用户取消了操作
    })
    .finally(() => {
      loadData()
      if (previewDialogVisible.value) {
        previewDialogVisible.value = false
      }
    })
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1 // 重置到第一页
  loadData()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadData()
}

// 格式化日期时间
const formatDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '-'
  return new Date(dateTimeStr).toLocaleString()
}

// 格式化持续时间
const formatDuration = (seconds: number) => {
  if (!seconds) return '0分钟'
  const minutes = Math.floor(seconds / 60)
  return `${minutes}分钟`
}

// 格式化难度级别
const formatLevel = (level: number) => {
  const levelMap: Record<number, string> = {
    1: '入门',
    2: '初级',
    3: '中级',
    4: '高级'
  }
  return levelMap[level] || '未知'
}

// 格式化课程状态
const formatStatus = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '草稿',
    1: '待审核',
    2: '已发布',
    3: '已下架'
  }
  return statusMap[status] || '未知'
}

// 格式化资源类型
const formatResourceType = (type: number) => {
  const typeMap: Record<number, string> = {
    1: '视频',
    2: '文档',
    3: '音频'
  }
  return typeMap[type] || '其他'
}

// 预览课程详情弹窗中的按钮处理
const handlePreviewApprove = () => {
  if (currentCourse.value && courseList.value.length > 0) {
    const course = courseList.value.find(c => c.id === currentCourse.value?.id)
    if (course) {
      handleApprove(course)
    }
  }
}

const handlePreviewReject = () => {
  if (currentCourse.value && courseList.value.length > 0) {
    const course = courseList.value.find(c => c.id === currentCourse.value?.id)
    if (course) {
      handleReject(course)
    }
  }
}
</script>

<style scoped>
.course-review-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-box {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-box {
  width: 300px;
}

.course-info-cell {
  display: flex;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.course-preview {
  padding: 20px;
}

.course-header {
  margin-bottom: 30px;
  border-bottom: 1px solid #eee;
  padding-bottom: 20px;
}

.course-header-main {
  display: flex;
  gap: 20px;
}

.course-info {
  flex: 1;
}

.course-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #666;
}

.course-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-top: 20px;
}

.course-description, .course-chapters {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.course-section {
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.section-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-duration {
  color: #666;
  font-size: 0.9em;
}

h1 {
  margin-top: 0;
  margin-bottom: 10px;
}

h3 {
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}
</style> 