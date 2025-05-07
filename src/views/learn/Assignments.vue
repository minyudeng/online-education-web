<template>
  <div class="assignments-container">
    <h2>测试与作业</h2>
    <p class="section-description">完成课程作业和测试，巩固所学知识</p>
    
    <el-row :gutter="20" class="assignments-grid">
      <el-col v-for="assignment in assignments" :key="assignment.assignmentId" :xs="12" :sm="12" :md="12" :lg="8" :xl="6">
        <el-card class="assignment-card" :class="{ 'completed-card': assignment.status === 'graded' }">
          <div class="card-content">
            <div class="info-section">
              <div class="card-header">
                <h3 class="assignment-title">{{ assignment.title }}</h3>
                <el-tag :type="getTagType(assignment.status)" size="small">
                  {{ getStatusText(assignment.status) }}
                </el-tag>
              </div>
              
              <p class="assignment-desc">{{ assignment.description }}</p>
              
              <div class="assignment-meta">
                <div class="meta-item">
                  <Calendar class="icon-sm" />
                  <span>截止日期: {{ assignment.deadline }}</span>
                </div>
                <div v-if="assignment.score !== undefined" class="meta-item">
                  <FileText class="icon-sm" />
                  <span>成绩: {{ assignment.score }}</span>
                </div>
              </div>
              
              <div v-if="assignment.feedback" class="feedback-box">
                <span class="feedback-title">教师反馈:</span>
                <span class="feedback-content">{{ assignment.feedback }}</span>
              </div>
            </div>
            
            <div class="card-footer">
              <el-button type="primary" :class="{ 'success-button': assignment.status === 'graded' }">
                {{ assignment.status === 'not_submitted' ? '提交作业' : '查看详情' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import { Calendar, FileText } from 'lucide-vue-next'
import type { AssignmentForStudentVO } from '@/types/assignment'
import {getStudentAssignment} from "@/api/assignment.ts";
import useUserStore from "@/stores/user.ts";
import {useRoute} from "vue-router";

const route = useRoute()

const userStore = useUserStore()
const courseId = computed(() => route.params.courseId)
const assignments = ref<AssignmentForStudentVO[]>([])

// 状态文本转换函数
const getStatusText = (status: string) => {
  switch (status) {
    case 'graded':
      return '已批改'
    case 'pending':
      return '待批改'
    case 'expired':
      return '已截止'
    case 'not_started':
      return '未开始'
    case 'not_submitted':
      return '待提交'
    default:
      return '未知状态'
  }
}

// 获取状态对应的标签类型
const getTagType = (status: string) => {
  switch (status) {
    case 'graded':
      return 'success'
    case 'pending':
      return 'warning'
    case 'expired':
      return 'danger'
    case 'not_started':
      return 'info'
    case 'not_submitted':
      return 'warning'
    default:
      return 'info'
  }
}

const fetchAssignments = async () => {
  try {
    const res = await getStudentAssignment(Number(courseId.value), Number(userStore.userInfo.id))
    assignments.value = res
  } catch (error) {
    console.error('获取作业列表失败:', error)
  }
}

onMounted(() => {
  fetchAssignments()
})
</script>

<style scoped>
.assignments-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
}

h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.section-description {
  color: var(--el-text-color-secondary);
  margin-bottom: 30px;
}

.assignments-grid {
  margin-bottom: 30px;
}

.el-col {
  padding-bottom: 25px;
  height: 300px;
  display: flex;
}

.assignment-card {
  width: 100%;
  min-width: 460px;
  height: 100%;
  border-radius: 8px;
  transition: all 0.3s ease;
  flex: 1;
}

:deep(.el-card__body) {
  height: 100%;
  padding: 15px 20px;
  display: flex;
  flex-direction: column;
}

.card-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
}

.info-section {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.assignment-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.completed-card {
  border-left: 4px solid var(--el-color-success);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.assignment-title {
  font-size: 18px;
  margin: 0;
  flex: 1;
  padding-right: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.assignment-desc {
  margin: 0 0 12px 0;
  color: var(--el-text-color-regular);
  line-height: 1.5;
  height: 48px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 15px;
}

.assignment-meta {
  margin-bottom: 10px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin-bottom: 5px;
}

.icon-sm {
  width: 14px;
  height: 14px;
}

.feedback-box {
  background-color: var(--el-fill-color-light);
  border-radius: 6px;
  padding: 10px;
  margin-bottom: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feedback-title {
  font-weight: 600;
  font-size: 14px;
  margin-right: 5px;
}

.feedback-content {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.card-footer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.success-button {
  background-color: var(--el-color-success);
  border-color: var(--el-color-success);
}
</style> 