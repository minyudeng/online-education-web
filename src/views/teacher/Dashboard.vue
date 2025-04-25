<template>
  <div class="dashboard-container">
    <div class="welcome-section">
      <h1 class="welcome-title">欢迎回来，王老师！</h1>
      <p class="welcome-subtitle">查看您的课程数据和最新动态。</p>
    </div>

    <div class="stats-grid">
      <el-card class="stat-card">
        <div class="card-header">
          <span class="card-title">总课程数</span>
          <BookOpen class="card-icon" />
        </div>
        <div class="card-content">
          <div class="stat-value">12</div>
          <p class="stat-description">8 个已发布，4 个草稿</p>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-header">
          <span class="card-title">总学生数</span>
          <Users class="card-icon" />
        </div>
        <div class="card-content">
          <div class="stat-value">2,350</div>
          <p class="stat-description">本周新增 +180</p>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-header">
          <span class="card-title">待批作业</span>
          <FileText class="card-icon" />
        </div>
        <div class="card-content">
          <div class="stat-value">24</div>
          <p class="stat-description">3 门课程的作业需要批改</p>
        </div>
      </el-card>

      <el-card class="stat-card">
        <div class="card-header">
          <span class="card-title">未读消息</span>
          <MessageSquare class="card-icon" />
        </div>
        <div class="card-content">
          <div class="stat-value">18</div>
          <p class="stat-description">来自 5 个不同的课程群</p>
        </div>
      </el-card>
    </div>

    <div class="content-grid">
      <el-card class="recent-courses-card">
        <template #header>
          <div class="card-header-large">
            <h3 class="large-card-title">最近的课程</h3>
            <p class="large-card-description">查看您最近更新的课程</p>
          </div>
        </template>
        <div class="course-list">
          <div v-for="course in recentCourses" :key="course.id" class="course-item">
            <div class="course-info">
              <p class="course-title">{{ course.title }}</p>
              <div class="course-meta">
                <span class="course-status" :class="course.status === 'published' ? 'status-published' : 'status-draft'">
                  {{ course.status === 'published' ? '已发布' : '草稿' }}
                </span>
                <span class="course-students" v-if="course.status === 'published'">
                  {{ course.students }} 名学生
                </span>
                <span class="course-students" v-else>未发布</span>
              </div>
            </div>
            <el-button text type="primary" size="small" @click="viewCourse(course.id)">查看</el-button>
          </div>
        </div>
      </el-card>

      <el-card class="messages-card">
        <template #header>
          <div class="card-header-large">
            <h3 class="large-card-title">最新消息</h3>
            <p class="large-card-description">学生的最新提问和讨论</p>
          </div>
        </template>
        <div class="message-list">
          <div v-for="message in recentMessages" :key="message.id" class="message-item">
            <div class="message-header">
              <p class="student-name">{{ message.student }}</p>
              <span class="message-time">{{ message.time }}</span>
            </div>
            <p class="message-course">{{ message.course }}</p>
            <p class="message-content">{{ message.message }}</p>
            <el-button size="small" class="reply-button">回复</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BookOpen, FileText, MessageSquare, Users } from 'lucide-vue-next'

// 最近的课程数据
const recentCourses = ref([
  { id: 1, title: "Python 数据分析入门", status: "published", students: 450, lastUpdated: "2023-11-15" },
  { id: 2, title: "Web 前端开发实战", status: "published", students: 380, lastUpdated: "2023-11-10" },
  { id: 3, title: "机器学习基础", status: "draft", students: 0, lastUpdated: "2023-11-05" }
])

// 最新消息数据
const recentMessages = ref([
  {
    id: 1,
    student: "李明",
    course: "Python 数据分析入门",
    message: "老师，我在第三章的练习中遇到了问题，能否帮我解答一下？",
    time: "10分钟前"
  },
  {
    id: 2,
    student: "张华",
    course: "Web 前端开发实战",
    message: "请问CSS Grid和Flexbox的主要区别是什么？",
    time: "30分钟前"
  },
  {
    id: 3,
    student: "王芳",
    course: "Python 数据分析入门",
    message: "老师，我已经完成了本周的作业，请查收。",
    time: "2小时前"
  }
])

// 查看课程详情
const viewCourse = (courseId: number) => {
  // 可以使用 router 进行导航
  console.log(`查看课程：${courseId}`)
}
</script>

<style scoped>
.dashboard-container {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  margin-bottom: 8px;
}

.welcome-title {
  font-size: 1.875rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  margin: 0;
}

.welcome-subtitle {
  color: #6c7280;
  margin-top: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 16px;
}

@media (min-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.stat-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
}

.card-title {
  font-size: 0.875rem;
  font-weight: 500;
}

.card-icon {
  height: 16px;
  width: 16px;
  color: #6c7280;
}

.card-content {
  padding-top: 8px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
}

.stat-description {
  font-size: 0.75rem;
  color: #6c7280;
  margin-top: 4px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 768px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .content-grid {
    grid-template-columns: 4fr 3fr;
  }
}

.recent-courses-card, .messages-card {
  height: 100%;
  border-radius: 8px;
}

.card-header-large {
  padding: 16px 20px;
}

.large-card-title {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.large-card-description {
  color: #6c7280;
  font-size: 0.875rem;
  margin-top: 4px;
}

.course-list, .message-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.course-item, .message-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.course-item:last-child, .message-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.course-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.course-title {
  font-weight: 500;
  margin: 0;
}

.course-meta {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: #6c7280;
}

.course-status {
  display: inline-flex;
  align-items: center;
  border-radius: 9999px;
  padding: 4px 8px;
  font-size: 0.75rem;
}

.status-published {
  background-color: #ecfdf5;
  color: #065f46;
}

.status-draft {
  background-color: #fffbeb;
  color: #92400e;
}

.course-students {
  margin-left: 8px;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.student-name {
  font-weight: 500;
  margin: 0;
}

.message-time {
  font-size: 0.75rem;
  color: #6c7280;
}

.message-course {
  font-size: 0.875rem;
  color: #6c7280;
  margin: 4px 0;
}

.message-content {
  font-size: 0.875rem;
  margin: 8px 0;
}

.reply-button {
  align-self: flex-end;
  margin-left: auto;
  margin-top: 8px;
}
</style>