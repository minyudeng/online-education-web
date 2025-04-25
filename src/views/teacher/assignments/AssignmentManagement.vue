<template>
  <div class="assignments-container">
    <!-- 页面标题和操作按钮 -->
    <div class="header-container">
      <div class="title-section">
        <h1 class="main-title">作业管理</h1>
        <p class="title-desc">创建和管理课程作业与习题</p>
      </div>
      <el-button type="primary" class="create-btn">
        <plus class="icon" />
        创建新作业
      </el-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter-container">
      <div class="search-container">
        <el-input
          v-model="searchQuery"
          placeholder="搜索作业或提交..."
          :prefix-icon="Search"
          clearable
          class="search-input"
        />
      </div>
      <el-select
        v-model="statusFilter"
        placeholder="筛选状态"
        class="status-filter"
      >
        <template #prefix>
          <filter-icon class="select-icon" />
        </template>
        <el-option label="所有状态" value="all" />
        <el-option label="进行中" value="active" />
        <el-option label="已结束" value="ended" />
        <el-option label="待批改" value="pending" />
        <el-option label="已批改" value="graded" />
      </el-select>
      <el-select
        v-model="courseFilter"
        placeholder="筛选课程"
        class="course-filter"
      >
        <template #prefix>
          <filter-icon class="select-icon" />
        </template>
        <el-option label="所有课程" value="all" />
        <el-option
          v-for="course in uniqueCourses"
          :key="course"
          :label="course"
          :value="course"
        />
      </el-select>
    </div>

    <!-- 选项卡 -->
    <el-tabs v-model="activeTab" class="main-tabs">
      <el-tab-pane name="assignments">
        <template #label>
          <div class="tab-label">
            <file-text class="tab-icon" />
            <span>作业</span>
          </div>
        </template>
        
        <!-- 作业列表 -->
        <div class="assignments-list">
          <el-card
            v-for="assignment in filteredAssignments"
            :key="assignment.id"
            class="assignment-card"
          >
            <div class="assignment-content">
              <div class="assignment-info">
                <div class="assignment-header">
                  <h3 class="assignment-title">{{ assignment.title }}</h3>
                  <el-tag :type="assignment.status === 'active' ? 'primary' : 'info'" size="small">
                    {{ assignment.status === 'active' ? '进行中' : '已结束' }}
                  </el-tag>
                </div>
                <p class="assignment-course">{{ assignment.course }}</p>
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
                <el-button plain size="small">
                  <eye class="icon" />
                  查看详情
                </el-button>
                <el-dropdown trigger="click">
                  <el-button circle text>
                    <more-horizontal />
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>
                        <file-text class="dropdown-icon" />
                        批改作业
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <arrow-up-down class="dropdown-icon" />
                        导出成绩
                      </el-dropdown-item>
                      <el-dropdown-item divided>
                        <chevron-down class="dropdown-icon" />
                        延长截止日期
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <el-tab-pane name="submissions">
        <template #label>
          <div class="tab-label">
            <clock class="tab-icon" />
            <span>提交记录</span>
          </div>
        </template>
        
        <!-- 提交记录表格 -->
        <el-card class="submissions-card">
          <template #header>
            <div class="card-header">
              <h3 class="card-title">学生提交记录</h3>
              <p class="card-desc">查看和批改学生提交的作业</p>
            </div>
          </template>
          
          <div class="submissions-table">
            <div class="table-header">
              <div class="header-cell student-col">学生</div>
              <div class="header-cell assignment-col">作业</div>
              <div class="header-cell time-col">提交时间</div>
              <div class="header-cell status-col">状态</div>
              <div class="header-cell actions-col">操作</div>
            </div>
            
            <div
              v-for="submission in filteredSubmissions"
              :key="submission.id"
              class="table-row"
            >
              <div class="table-cell student-col">
                <span class="student-name">{{ submission.student }}</span>
              </div>
              <div class="table-cell assignment-col">
                <div class="assignment-name">{{ submission.assignment }}</div>
                <div class="assignment-course">{{ submission.course }}</div>
              </div>
              <div class="table-cell time-col">
                <span class="submission-time">{{ submission.submittedAt }}</span>
              </div>
              <div class="table-cell status-col">
                <template v-if="submission.status === 'pending'">
                  <el-tag type="warning" effect="light" size="small">
                    待批改
                  </el-tag>
                </template>
                <template v-else>
                  <div class="status-with-score">
                    <el-tag type="success" effect="light" size="small">
                      已批改
                    </el-tag>
                    <span class="score">{{ submission.score }}分</span>
                  </div>
                </template>
              </div>
              <div class="table-cell actions-col">
                <div class="submission-actions">
                  <el-button text size="small">
                    <eye class="icon" />
                    查看
                  </el-button>
                  <el-button 
                    v-if="submission.status === 'pending'" 
                    plain 
                    size="small"
                  >
                    <file-text class="icon" />
                    批改
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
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

// 搜索和筛选状态
const searchQuery = ref('')
const statusFilter = ref('all')
const courseFilter = ref('all')
const activeTab = ref('assignments')

// 作业数据
const assignmentsData = [
  {
    id: 1,
    title: "Python 数据分析基础练习",
    course: "Python 数据分析入门",
    dueDate: "2023-11-20",
    status: "active",
    submissions: 32,
    pending: 12,
    graded: 20,
  },
  {
    id: 2,
    title: "NumPy 数组操作实践",
    course: "Python 数据分析入门",
    dueDate: "2023-11-15",
    status: "ended",
    submissions: 45,
    pending: 0,
    graded: 45,
  },
  {
    id: 3,
    title: "Pandas 数据处理项目",
    course: "Python 数据分析入门",
    dueDate: "2023-11-25",
    status: "active",
    submissions: 28,
    pending: 28,
    graded: 0,
  },
  {
    id: 4,
    title: "HTML & CSS 布局练习",
    course: "Web 前端开发实战",
    dueDate: "2023-11-18",
    status: "active",
    submissions: 38,
    pending: 15,
    graded: 23,
  },
  {
    id: 5,
    title: "JavaScript 基础编程题",
    course: "Web 前端开发实战",
    dueDate: "2023-11-10",
    status: "ended",
    submissions: 40,
    pending: 0,
    graded: 40,
  },
]

// 提交记录数据
const submissionsData = [
  {
    id: 1,
    student: "李明",
    assignment: "Python 数据分析基础练习",
    course: "Python 数据分析入门",
    submittedAt: "2023-11-15 14:30",
    status: "pending",
  },
  {
    id: 2,
    student: "张华",
    assignment: "Python 数据分析基础练习",
    course: "Python 数据分析入门",
    submittedAt: "2023-11-15 10:15",
    status: "graded",
    score: 85,
  },
  {
    id: 3,
    student: "王芳",
    assignment: "Python 数据分析基础练习",
    course: "Python 数据分析入门",
    submittedAt: "2023-11-14 16:45",
    status: "graded",
    score: 92,
  },
  {
    id: 4,
    student: "刘强",
    assignment: "HTML & CSS 布局练习",
    course: "Web 前端开发实战",
    submittedAt: "2023-11-16 09:20",
    status: "pending",
  },
  {
    id: 5,
    student: "赵敏",
    assignment: "HTML & CSS 布局练习",
    course: "Web 前端开发实战",
    submittedAt: "2023-11-15 11:30",
    status: "graded",
    score: 88,
  },
  {
    id: 6,
    student: "陈明",
    assignment: "Pandas 数据处理项目",
    course: "Python 数据分析入门",
    submittedAt: "2023-11-16 15:10",
    status: "pending",
  },
]

// 获取所有唯一的课程用于筛选
const uniqueCourses = computed(() => {
  return [...new Set(assignmentsData.map(assignment => assignment.course))]
})

// 根据搜索和筛选条件过滤作业
const filteredAssignments = computed(() => {
  return assignmentsData.filter((assignment) => {
    const matchesSearch =
      assignment.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      assignment.course.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesStatus = statusFilter.value === "all" || assignment.status === statusFilter.value
    const matchesCourse = courseFilter.value === "all" || assignment.course === courseFilter.value

    return matchesSearch && matchesStatus && matchesCourse
  })
})

// 根据搜索和筛选条件过滤提交记录
const filteredSubmissions = computed(() => {
  return submissionsData.filter((submission) => {
    const matchesSearch =
      submission.student.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      submission.assignment.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      submission.course.toLowerCase().includes(searchQuery.value.toLowerCase())

    const matchesStatus = statusFilter.value === "all" || submission.status === statusFilter.value
    const matchesCourse = courseFilter.value === "all" || submission.course === courseFilter.value

    return matchesSearch && matchesStatus && matchesCourse
  })
})

// 创建新作业方法
const createNewAssignment = () => {
  console.log('创建新作业')
  // 在实际应用中可以跳转到创建作业页面或打开创建作业对话框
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

/* 选项卡样式 */
.main-tabs {
  margin-top: 16px;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-icon {
  width: 16px;
  height: 16px;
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

/* 提交记录表格样式 */
.submissions-card {
  margin-top: 16px;
}

.card-header {
  margin-bottom: 0;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.card-desc {
  font-size: 14px;
  color: #909399;
  margin: 4px 0 0 0;
}

.submissions-table {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 2fr 1.5fr 1fr 1fr;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 500;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 2fr 1.5fr 1fr 1fr;
  border-bottom: 1px solid #e4e7ed;
}

.table-row:last-child {
  border-bottom: none;
}

.header-cell, .table-cell {
  padding: 12px 16px;
  display: flex;
  align-items: center;
}

.student-name {
  font-weight: 500;
}

.assignment-name {
  font-weight: normal;
}

.assignment-course {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.submission-time {
  color: #606266;
}

.status-with-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score {
  font-size: 14px;
  font-weight: 500;
}

.submission-actions {
  display: flex;
  gap: 8px;
}

/* 响应式调整 */
@media (max-width: 992px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 2fr 1fr 1fr;
  }
  
  .time-col {
    display: none;
  }
}

@media (max-width: 768px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 2fr 1fr;
  }
  
  .status-col {
    display: none;
  }
}

@media (max-width: 576px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 1fr;
  }
  
  .assignment-col {
    display: none;
  }
}
</style>
