<template>
  <div class="assignments-container">
    <!-- 页面标题和操作按钮 -->
    <div class="header-container">
      <div class="title-section">
        <h1 class="main-title">作业管理</h1>
        <p class="title-desc">创建和管理课程作业与习题</p>
      </div>
      <el-button type="primary" class="create-btn" @click="showCreateDialog">
        <plus class="icon" />
        创建新作业
      </el-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter-container">
      <div class="search-container">
        <el-input
          v-model="searchQuery"
          placeholder="搜索作业..."
          :prefix-icon="Search"
          clearable
          class="search-input"
          @input="watchFilters"
        />
      </div>
      <el-select
        v-model="statusFilter"
        placeholder="筛选状态"
        class="status-filter"
        @change="watchFilters"
      >
        <template #prefix>
          <filter-icon class="select-icon" />
        </template>
        <el-option label="所有状态" value="all" />
        <el-option label="进行中" value="active" />
        <el-option label="已结束" value="ended" />
      </el-select>
      <el-select
        v-model="courseFilter"
        placeholder="筛选课程"
        class="course-filter"
        @change="watchFilters"
      >
        <template #prefix>
          <filter-icon class="select-icon" />
        </template>
        <el-option label="所有课程" value="all" />
        <el-option
          v-for="course in uniqueCourses"
          :key="course.value"
          :label="course.label"
          :value="course.value"
        />
      </el-select>
    </div>

    <!-- 作业列表 -->
    <div v-loading="loading" class="assignments-list">
      <el-empty v-if="filteredAssignments.length === 0" description="暂无作业数据" />
      <el-card
        v-for="assignment in filteredAssignments"
        :key="assignment.id"
        class="assignment-card"
      >
        <div class="assignment-content">
          <div class="assignment-info">
            <div class="assignment-header">
              <h3 class="assignment-title">{{ assignment.title }}</h3>
              <el-tag :type="assignment.status === 1 ? 'primary' : 'info'" size="small">
                {{ assignment.statusText }}
              </el-tag>
            </div>
            <p class="assignment-course">{{ assignment.courseName }}</p>
            <div class="assignment-meta">
              <div class="meta-item">
                <clock class="meta-icon" />
                <span>截止日期: {{ assignment.dueDate }}</span>
              </div>
              <div class="meta-item">
                <file-text class="meta-icon" />
                <span>提交: {{ assignment.submissions }}</span>
              </div>
              <div class="meta-item">
                <x-icon class="meta-icon pending-icon" />
                <span>待批: {{ assignment.pending }}</span>
              </div>
              <div class="meta-item">
                <check class="meta-icon graded-icon" />
                <span>已批: {{ assignment.graded }}</span>
              </div>
            </div>
          </div>
          <div class="assignment-actions">
            <el-button plain size="small" @click="viewAssignmentDetails(assignment.id)">
              <eye class="icon" />
              查看详情
            </el-button>
            <el-dropdown trigger="click">
              <el-button circle text>
                <more-horizontal />
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="viewAssignmentDetails(assignment.id)">
                    <file-text class="dropdown-icon" />
                    批改作业
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <arrow-up-down class="dropdown-icon" />
                    导出成绩
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="confirmDeleteAssignment(assignment.id)">
                    <x-icon class="dropdown-icon" style="color: #F56C6C;" />
                    删除作业
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 创建作业弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建新作业"
      width="50%"
      :close-on-click-modal="false"
      :before-close="handleDialogClose"
    >
      <el-form 
        ref="assignmentFormRef"
        :model="assignmentForm"
        :rules="rules"
        label-position="top"
        v-loading="formLoading"
      >
        <el-form-item label="选择课程" prop="courseId">
          <el-select 
            v-model="assignmentForm.courseId" 
            placeholder="请选择课程"
            class="full-width"
            filterable
          >
            <el-option
              v-for="course in coursesList"
              :key="course.id"
              :label="course.title"
              :value="course.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="作业标题" prop="title">
          <el-input v-model="assignmentForm.title" placeholder="输入作业标题" />
        </el-form-item>
        
        <el-form-item label="作业描述" prop="description">
          <el-input
            v-model="assignmentForm.description"
            type="textarea"
            :rows="5"
            placeholder="输入作业描述和要求..."
          />
        </el-form-item>
        
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="assignmentForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            class="full-width"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="截止日期" prop="deadline">
          <el-date-picker
            v-model="assignmentForm.deadline"
            type="datetime"
            placeholder="选择截止日期"
            class="full-width"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="总分" prop="totalScore">
          <el-input-number 
            v-model="assignmentForm.totalScore" 
            :min="1" 
            :max="100" 
            :step="5"
            class="score-input"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取消</el-button>
          <el-button type="primary" @click="submitForm">创建作业</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock,
  Eye,
  FileText,
  Filter as FilterIcon,
  MoreHorizontal,
  Plus,
  Search,
  X as XIcon
} from 'lucide-vue-next'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTeacherAssignments, deleteAssignment, createAssignment } from '@/api/assignment'
import type { AssignmentVO, AssignmentDTO } from '@/types/assignment'
import { getCourseList } from '@/api/course'
import type { CoursePageVO } from '@/types/course'
import { useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import useUserStore from "@/stores/user.ts";

// 路由
const router = useRouter()
const userStore = useUserStore()


// 搜索和筛选状态
const searchQuery = ref('')
const statusFilter = ref('all')
const courseFilter = ref('all')
const loading = ref(false)

// 作业数据
const assignmentsData = ref<AssignmentVO[]>([])

// 创建作业表单
const createDialogVisible = ref(false)
const formLoading = ref(false)
const coursesList = ref<CoursePageVO[]>([])
const assignmentFormRef = ref<FormInstance>()
const assignmentForm = reactive<AssignmentDTO>({
  courseId: undefined as unknown as number,
  title: '',
  description: '',
  startTime: undefined,
  deadline: '',
  totalScore: 100
})

// 表单验证规则
const rules = reactive<FormRules>({
  courseId: [
    { required: true, message: '请选择课程', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入作业标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度在2到50个字符之间', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入作业描述', trigger: 'blur' }
  ],
  deadline: [
    { required: true, message: '请选择截止日期', trigger: 'change' }
  ],
  totalScore: [
    { required: true, message: '请设置总分', trigger: 'change' }
  ]
})

// 初始化数据
onMounted(async () => {
  await fetchAssignments()
})

// 获取作业列表
const fetchAssignments = async () => {
  loading.value = true
  try {
    const status = statusFilter.value === 'active' ? 1 : 
               statusFilter.value === 'ended' ? 2 : undefined
    
    const courseId = courseFilter.value === 'all' ? undefined : 
                   parseInt(courseFilter.value)
    
    const response = await getTeacherAssignments({
      status,
      courseId,
      keyword: searchQuery.value || undefined
    })
    
    assignmentsData.value = response
  } catch (error) {
    console.error('获取作业失败:', error)
    ElMessage.error('获取作业列表失败')
  } finally {
    loading.value = false
  }
}

// 筛选变化时重新加载数据
const handleFilterChange = async () => {
  await fetchAssignments()
}

// 监听筛选条件变化
const watchFilters = () => {
  handleFilterChange()
}

// 获取所有唯一的课程用于筛选
const uniqueCourses = computed(() => {
  const courses = assignmentsData.value.map(assignment => ({
    value: assignment.courseId.toString(),
    label: assignment.courseName
  }))
  
  // 去重
  return Array.from(new Map(courses.map(item => [item.value, item])).values())
})

// 根据搜索和筛选条件过滤作业
const filteredAssignments = computed(() => {
  return assignmentsData.value
})

// 加载教师课程列表
const loadCourses = async () => {
  formLoading.value = true
  try {
    const result = await getCourseList({
      current: 1,
      size: 100,
      teacherId: userStore.userInfo.id
    })
    
    if (result && result.list) {
      coursesList.value = result.list
    }
  } catch (error) {
    console.error('获取课程列表失败:', error)
    ElMessage.error('获取课程列表失败')
  } finally {
    formLoading.value = false
  }
}

// 显示创建对话框
const showCreateDialog = async () => {
  createDialogVisible.value = true
  // 重置表单
  resetForm()
  // 加载课程列表
  await loadCourses()
}

// 重置表单
const resetForm = () => {
  Object.assign(assignmentForm, {
    courseId: undefined as unknown as number,
    title: '',
    description: '',
    startTime: undefined,
    deadline: '',
    totalScore: 100
  })
  if (assignmentFormRef.value) {
    assignmentFormRef.value.resetFields()
  }
}

// 关闭对话框
const handleDialogClose = () => {
  createDialogVisible.value = false
  resetForm()
}

// 提交表单
const submitForm = async () => {
  if (!assignmentFormRef.value) return
  
  await assignmentFormRef.value.validate(async (valid) => {
    if (valid) {
      formLoading.value = true
      try {
        await createAssignment(assignmentForm)
        ElMessage.success('作业创建成功')
        createDialogVisible.value = false
        resetForm()
        // 刷新作业列表
        await fetchAssignments()
      } catch (error) {
        console.error('作业创建失败:', error)
        ElMessage.error('作业创建失败')
      } finally {
        formLoading.value = false
      }
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

// 查看作业详情
const viewAssignmentDetails = (assignmentId: number) => {
  router.push(`/teacher/assignments/${assignmentId}`)
}

// 删除作业
const confirmDeleteAssignment = (assignmentId: number) => {
  ElMessageBox.confirm('确定要删除这个作业吗？删除后将无法恢复。', '删除作业', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await deleteAssignment(assignmentId)
      ElMessage.success('删除成功')
      fetchAssignments()
    } catch (error) {
      console.error('删除作业失败:', error)
      ElMessage.error('删除作业失败')
    }
  }).catch(() => {
    // 用户取消操作
  })
}
</script>

<style scoped>
.assignments-container {
  padding: 24px;
}

/* 头部样式 */
.header-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

@media (min-width: 768px) {
  .header-container {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }
}

.title-section {
  margin-bottom: 8px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.title-desc {
  color: #909399;
  margin: 0;
}

.create-btn {
  width: 100%;
}

@media (min-width: 768px) {
  .create-btn {
    width: auto;
  }
}

/* 搜索和筛选样式 */
.search-filter-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

@media (min-width: 768px) {
  .search-filter-container {
    flex-direction: row;
    align-items: center;
  }

  .search-container {
    flex: 1;
  }

  .status-filter {
    width: 180px;
  }

  .course-filter {
    width: 220px;
  }
}

.icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.select-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

/* 作业列表样式 */
.assignments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.assignment-card {
  margin-bottom: 0;
}

.assignment-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (min-width: 768px) {
  .assignment-content {
    flex-direction: row;
    align-items: center;
  }
}

.assignment-info {
  flex: 1;
}

.assignment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.assignment-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.assignment-course {
  font-size: 14px;
  color: #909399;
  margin: 4px 0 8px 0;
}

.assignment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.meta-icon {
  width: 16px;
  height: 16px;
  color: #909399;
}

.pending-icon {
  color: #e6a23c;
}

.graded-icon {
  color: #67c23a;
}

.assignment-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

/* 创建作业弹窗样式 */
.full-width {
  width: 100%;
}

.score-input {
  width: 180px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
