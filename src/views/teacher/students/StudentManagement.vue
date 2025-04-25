<template>
  <div class="students-container">
    <!-- 页面标题和操作按钮 -->
    <div class="header-container">
      <div class="title-section">
        <h1 class="main-title">学生管理</h1>
        <p class="title-desc">管理所有课程的学生</p>
      </div>
      <div class="action-buttons">
        <el-button plain class="export-btn">
          <download class="icon" />
          导出学生数据
        </el-button>
        <el-button type="primary" class="invite-btn">
          <plus class="icon" />
          邀请学生
        </el-button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-filter-container">
      <div class="search-container">
        <el-input
          v-model="searchQuery"
          placeholder="搜索学生..."
          class="search-input"
          :prefix-icon="Search"
          clearable
        />
      </div>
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

    <!-- 学生列表卡片 -->
    <el-card class="students-card">
      <template #header>
        <div class="card-header">
          <div class="card-title-section">
            <h2 class="card-title">学生列表</h2>
            <p class="card-desc">共 {{ filteredStudents.length }} 名学生</p>
          </div>
          <div class="card-actions">
            <el-button plain size="small">
              <arrow-up-down class="icon" />
              排序
            </el-button>
            <el-button plain size="small">
              <users class="icon" />
              批量操作
            </el-button>
          </div>
        </div>
      </template>

      <div class="students-table">
        <!-- 表格头部 -->
        <div class="table-header">
          <div class="header-cell student-cell">学生</div>
          <div class="header-cell courses-cell">课程</div>
          <div class="header-cell date-cell">加入日期</div>
          <div class="header-cell progress-cell">学习进度</div>
          <div class="header-cell actions-cell">操作</div>
        </div>

        <!-- 表格内容 -->
        <div
          v-for="student in filteredStudents"
          :key="student.id"
          class="table-row"
        >
          <div class="table-cell student-cell">
            <el-avatar :size="40" :src="student.avatar">
              {{ student.name[0] }}
            </el-avatar>
            <div class="student-info">
              <div class="student-name">{{ student.name }}</div>
              <div class="student-email">{{ student.email }}</div>
            </div>
          </div>

          <div class="table-cell courses-cell">
            <div class="course-tags">
              <el-tag
                v-for="(course, index) in student.courses"
                :key="index"
                size="small"
                effect="plain"
                class="course-tag"
              >
                {{ course }}
              </el-tag>
            </div>
          </div>

          <div class="table-cell date-cell">
            <span class="join-date">{{ student.joinDate }}</span>
          </div>

          <div class="table-cell progress-cell">
            <div class="progress-container">
              <el-progress
                :percentage="student.progress"
                :stroke-width="6"
                :color="getProgressColor(student.progress)"
                :show-text="false"
              />
              <span class="progress-text">{{ student.progress }}%</span>
            </div>
          </div>

          <div class="table-cell actions-cell">
            <div class="student-actions">
              <el-button
                circle
                text
                :icon="MessageSquare"
                @click="sendMessage(student.id)"
              />
              <el-dropdown trigger="click">
                <el-button circle text>
                  <more-horizontal />
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>
                      <user class="dropdown-icon" />
                      查看详情
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <book-open class="dropdown-icon" />
                      课程进度
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <file-text class="dropdown-icon" />
                      查看作业
                    </el-dropdown-item>
                    <el-dropdown-item divided class="danger-item">
                      <users class="dropdown-icon" />
                      移除学生
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ArrowUpDown,
  BookOpen,
  Download,
  FileText,
  Filter as FilterIcon,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  User,
  Users
} from 'lucide-vue-next'

// 模拟学生数据
const studentsData = [
  {
    id: 1,
    name: "李明",
    email: "liming@example.com",
    courses: ["Python 数据分析入门", "Web 前端开发实战"],
    joinDate: "2023-09-15",
    lastActive: "2023-11-16",
    progress: 75,
    avatar: "/placeholder.svg",
  },
  {
    id: 2,
    name: "张华",
    email: "zhanghua@example.com",
    courses: ["Python 数据分析入门"],
    joinDate: "2023-09-20",
    lastActive: "2023-11-15",
    progress: 60,
    avatar: "/placeholder.svg",
  },
  {
    id: 3,
    name: "王芳",
    email: "wangfang@example.com",
    courses: ["Python 数据分析入门", "机器学习基础"],
    joinDate: "2023-09-10",
    lastActive: "2023-11-16",
    progress: 90,
    avatar: "/placeholder.svg",
  },
  {
    id: 4,
    name: "刘强",
    email: "liuqiang@example.com",
    courses: ["Web 前端开发实战"],
    joinDate: "2023-10-05",
    lastActive: "2023-11-14",
    progress: 40,
    avatar: "/placeholder.svg",
  },
  {
    id: 5,
    name: "赵敏",
    email: "zhaomin@example.com",
    courses: ["Python 数据分析入门", "Web 前端开发实战"],
    joinDate: "2023-09-18",
    lastActive: "2023-11-15",
    progress: 85,
    avatar: "/placeholder.svg",
  },
  {
    id: 6,
    name: "陈明",
    email: "chenming@example.com",
    courses: ["Python 数据分析入门"],
    joinDate: "2023-11-01",
    lastActive: "2023-11-16",
    progress: 25,
    avatar: "/placeholder.svg",
  },
  {
    id: 7,
    name: "林小红",
    email: "linxiaohong@example.com",
    courses: ["Web 前端开发实战", "机器学习基础"],
    joinDate: "2023-10-10",
    lastActive: "2023-11-13",
    progress: 55,
    avatar: "/placeholder.svg",
  },
  {
    id: 8,
    name: "黄伟",
    email: "huangwei@example.com",
    courses: ["机器学习基础"],
    joinDate: "2023-10-15",
    lastActive: "2023-11-12",
    progress: 30,
    avatar: "/placeholder.svg",
  },
]

// 状态
const searchQuery = ref('')
const courseFilter = ref('all')

// 获取所有唯一的课程用于筛选
const uniqueCourses = computed(() => {
  const allCourses = studentsData.flatMap(student => student.courses)
  return [...new Set(allCourses)]
})

// 根据搜索和筛选条件过滤学生
const filteredStudents = computed(() => {
  return studentsData.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    const matchesCourse = 
      courseFilter.value === 'all' || 
      student.courses.includes(courseFilter.value)
    
    return matchesSearch && matchesCourse
  })
})

// 根据进度获取颜色
const getProgressColor = (progress: number) => {
  if (progress >= 80) return '#67C23A' // 绿色
  if (progress >= 50) return '#E6A23C' // 橙色
  return '#F56C6C' // 红色
}

// 发送消息方法
const sendMessage = (studentId: number) => {
  console.log('发送消息给学生:', studentId)
  // 实际应用中可以打开聊天窗口或跳转到消息页面
}
</script>

<style scoped>
.students-container {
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

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.export-btn,
.invite-btn {
  width: 100%;
}

@media (min-width: 640px) {
  .export-btn,
  .invite-btn {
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
  }

  .search-container {
    flex: 1;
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

/* 卡片样式 */
.students-card {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (min-width: 768px) {
  .card-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.card-desc {
  color: #909399;
  margin: 0;
  font-size: 14px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

/* 表格样式 */
.students-table {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr;
  padding: 12px 16px;
  background-color: #f5f7fa;
  font-weight: 500;
  border-bottom: 1px solid #e4e7ed;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.table-row:last-child {
  border-bottom: none;
}

@media (min-width: 768px) {
  .table-header,
  .table-row {
    grid-template-columns: 2fr 2fr 1fr 1fr 1fr;
  }
}

.header-cell {
  font-weight: 500;
  color: #606266;
}

.table-cell {
  padding: 8px 0;
  display: flex;
  align-items: center;
}

.student-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.student-info {
  display: flex;
  flex-direction: column;
}

.student-name {
  font-weight: 500;
}

.student-email {
  color: #909399;
  font-size: 13px;
}

.courses-cell {
  display: none;
}

.date-cell {
  display: none;
}

.progress-cell {
  display: none;
}

.actions-cell {
  justify-content: flex-end;
}

@media (min-width: 768px) {
  .courses-cell,
  .date-cell,
  .progress-cell {
    display: flex;
  }

  .header-cell.actions-cell {
    justify-content: flex-end;
  }
}

.course-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.course-tag {
  margin-right: 0;
}

.join-date {
  color: #606266;
  font-size: 14px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.progress-text {
  font-size: 13px;
  color: #606266;
}

.student-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}

.dropdown-icon {
  width: 14px;
  height: 14px;
  margin-right: 8px;
}

.danger-item {
  color: #f56c6c;
}
</style>
