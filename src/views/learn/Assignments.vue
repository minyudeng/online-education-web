<template>
  <div class="assignments-container">
    <h2>测试与作业</h2>
    <p class="section-description">完成课程作业和测试，巩固所学知识</p>
    
    <div class="assignments-list">
      <el-card v-for="assignment in assignments" :key="assignment.id" class="assignment-card">
        <div class="assignment-content">
          <div class="assignment-info">
            <h3>{{ assignment.title }}</h3>
            <div class="assignment-meta">
              <div class="status-tag">
                <el-tag :type="assignment.status === 'pending' ? 'warning' : 'success'">
                  {{ assignment.status === 'pending' ? '待提交' : '已完成' }}
                </el-tag>
              </div>
              <div class="due-date">
                <Calendar class="icon-sm" />
                <span>截止日期: {{ assignment.dueDate }}</span>
              </div>
              <div v-if="assignment.grade" class="grade">
                <FileText class="icon-sm" />
                <span>成绩: {{ assignment.grade }}</span>
              </div>
            </div>
            <p class="assignment-desc">{{ assignment.description }}</p>
            
            <div v-if="assignment.feedback" class="feedback-box">
              <p class="feedback-title">教师反馈:</p>
              <p class="feedback-content">{{ assignment.feedback }}</p>
            </div>
          </div>
          
          <div class="assignment-action">
            <el-button type="primary">
              {{ assignment.status === 'pending' ? '提交作业' : '查看详情' }}
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Calendar, FileText } from 'lucide-vue-next'

// 模拟数据 - TODO: 替换为API调用
const assignments = ref([
  {
    id: 1,
    title: "Python 数据分析基础练习",
    dueDate: "2023-11-20",
    status: "pending",
    description: "完成Python数据分析的基础练习题，包括NumPy和Pandas的基本操作。",
  },
  {
    id: 2,
    title: "NumPy 数组操作实践",
    dueDate: "2023-11-15",
    status: "completed",
    grade: 85,
    feedback: "很好的完成了NumPy数组操作的练习，但在广播机制的理解上还有提升空间。",
  },
])
</script>

<style scoped>
.assignments-container {
  max-width: 800px;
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

.assignments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.assignment-card {
  border-radius: 8px;
}

.assignment-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}

.assignment-info {
  flex: 1;
}

.assignment-info h3 {
  font-size: 18px;
  margin: 0 0 10px 0;
}

.assignment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 10px;
}

.status-tag, .due-date, .grade {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.icon-sm {
  width: 14px;
  height: 14px;
}

.assignment-desc {
  margin: 10px 0;
  color: var(--el-text-color-regular);
}

.feedback-box {
  background-color: var(--el-fill-color-light);
  border-radius: 6px;
  padding: 12px;
  margin-top: 15px;
}

.feedback-title {
  font-weight: 600;
  margin: 0 0 5px 0;
  font-size: 14px;
}

.feedback-content {
  margin: 0;
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.assignment-action {
  flex-shrink: 0;
  padding-top: 10px;
}

@media (max-width: 768px) {
  .assignment-content {
    flex-direction: column;
  }
  
  .assignment-action {
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }
}
</style> 