<template>
  <div class="course-review-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>课程审核管理</h2>
          <div class="search-box">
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
        <el-table-column prop="title" label="课程名称" min-width="200">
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
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="180">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="handlePreview(row)"
            >
              预览
            </el-button>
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

    <!-- 驳回原因弹窗 -->
    <el-dialog v-model="rejectDialogVisible" title="驳回原因" width="500px">
      <el-form :model="rejectForm" label-width="80px">
        <el-form-item label="驳回原因">
          <el-input 
            v-model="rejectForm.reason" 
            type="textarea" 
            :rows="4"
            placeholder="请输入驳回原因，将通知教师进行修改"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rejectDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmReject">
            确认驳回
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 预览课程详情弹窗 -->
    <el-dialog v-model="previewDialogVisible" title="课程详情预览" fullscreen>
      <div v-if="currentCourse" class="course-preview">
        <div class="course-header">
          <h1>{{ currentCourse.title }}</h1>
          <div class="course-meta">
            <span>教师: {{ currentCourse.teacherName }}</span>
            <span>分类: {{ currentCourse.categoryName }}</span>
            <span>价格: {{ currentCourse.price ? `¥${currentCourse.price.toFixed(2)}` : '免费' }}</span>
          </div>
        </div>
        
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
                :title="`第${chapter.displayOrder}章: ${chapter.title}`"
              >
                <div v-for="section in chapter.sections" :key="section.id" class="course-section">
                  <div class="section-title">
                    <span>{{ section.title }}</span>
                    <span class="section-duration">{{ formatDuration(section.duration) }}</span>
                    <el-tag v-if="section.isFree" type="success" size="small">免费试看</el-tag>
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
          <el-button type="success" @click="handleApprove(currentCourse)">
            通过审核
          </el-button>
          <el-button type="danger" @click="openRejectDialog(currentCourse)">
            驳回课程
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

interface Course {
  id: number | string;
  title: string;
  coverUrl: string;
  teacherName: string;
  categoryName: string;
  price: number;
  description: string;
  createTime: string;
  chapters?: any[];
}

// 数据定义
const loading = ref(false)
const courseList = ref<Course[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchKeyword = ref('')

// 驳回相关
const rejectDialogVisible = ref(false)
const rejectForm = ref({
  courseId: null as number | string | null,
  reason: ''
})

// 预览相关
const previewDialogVisible = ref(false)
const currentCourse = ref<Course | null>(null)

// 初始化
onMounted(() => {
  loadData()
})

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await pagePendingReviewCourses({
      current: currentPage.value,
      size: pageSize.value,
      keyword: searchKeyword.value
    })
    
    if (res.code === 0) {
      courseList.value = res.data.records
      total.value = res.data.total
    } else {
      ElMessage.error(res.message || '获取数据失败')
    }
  } catch (error) {
    console.error('加载课程数据失败', error)
    ElMessage.error('加载数据失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 预览课程
const handlePreview = async (course: Course) => {
  try {
    const res = await getCourseDetail(course.id)
    if (res.code === 0) {
      currentCourse.value = res.data
      previewDialogVisible.value = true
    } else {
      ElMessage.error(res.message || '获取课程详情失败')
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
        const res = await reviewCourse({
          id: course.id,
          result: 1
        })
        
        if (res.code === 0) {
          ElMessage.success('审核通过成功')
          loadData()
          
          // 如果弹窗开着就关闭
          if (previewDialogVisible.value) {
            previewDialogVisible.value = false
          }
        } else {
          ElMessage.error(res.message || '操作失败')
        }
      } catch (error) {
        console.error('审核操作失败', error)
        ElMessage.error('操作失败，请稍后重试')
      }
    })
    .catch(() => {
      // 用户取消了操作
    })
}

// 打开驳回对话框
const openRejectDialog = (course: Course) => {
  rejectForm.value = {
    courseId: course.id,
    reason: ''
  }
  rejectDialogVisible.value = true
  
  // 如果预览窗口是打开的，就关闭它
  if (previewDialogVisible.value) {
    previewDialogVisible.value = false
  }
}

// 直接点击驳回按钮
const handleReject = (course: Course) => {
  openRejectDialog(course)
}

// 确认驳回
const confirmReject = async () => {
  if (!rejectForm.value.reason) {
    ElMessage.warning('请输入驳回原因')
    return
  }
  
  try {
    const res = await reviewCourse({
      id: rejectForm.value.courseId!,
      result: 2,
      comment: rejectForm.value.reason
    })
    
    if (res.code === 0) {
      ElMessage.success('课程已驳回')
      rejectDialogVisible.value = false
      loadData()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    console.error('驳回操作失败', error)
    ElMessage.error('操作失败，请稍后重试')
  }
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

.course-meta {
  display: flex;
  gap: 20px;
  color: #666;
  margin-top: 10px;
}

.course-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.course-description, .course-chapters {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 5px;
}

.course-section {
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.section-duration {
  color: #666;
  font-size: 0.9em;
}
</style> 