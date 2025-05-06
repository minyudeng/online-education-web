<template>
  <div class="assignments-container">
    <h2>测试与作业</h2>
    <p class="section-description">完成课程作业和测试，巩固所学知识</p>
    
    <el-row :gutter="20" class="assignments-grid">
      <el-col v-for="assignment in assignments" :key="assignment.id" :xs="24" :sm="24" :md="12" :lg="12" :xl="8">
        <el-card class="assignment-card" :class="{ 'completed-card': assignment.status === 'completed' }">
          <div class="assignment-content">
            <div class="card-header">
              <h3 class="assignment-title">{{ assignment.title }}</h3>
              <el-tag :type="assignment.status === 'pending' ? 'warning' : 'success'" size="small">
                {{ assignment.status === 'pending' ? '待提交' : '已完成' }}
              </el-tag>
            </div>
            
            <p class="assignment-desc">{{ assignment.description }}</p>
            
            <div class="assignment-meta">
              <div class="meta-item">
                <Calendar class="icon-sm" />
                <span>截止日期: {{ assignment.dueDate }}</span>
              </div>
              <div v-if="assignment.grade" class="meta-item">
                <FileText class="icon-sm" />
                <span>成绩: {{ assignment.grade }}</span>
              </div>
            </div>
            
            <div v-if="assignment.feedback" class="feedback-box">
              <p class="feedback-title">教师反馈:</p>
              <p class="feedback-content">{{ assignment.feedback }}</p>
            </div>
            
            <div class="card-footer">
              <el-button type="primary" :class="{ 'success-button': assignment.status === 'completed' }">
                {{ assignment.status === 'pending' ? '提交作业' : '查看详情' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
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
  {
    id: 3,
    title: "数据可视化实战作业",
    dueDate: "2023-11-25",
    status: "pending",
    description: "利用Matplotlib和Seaborn创建至少3种不同类型的数据可视化图表，并进行解释。",
  },
  {
    id: 4,
    title: "Pandas数据分析项目",
    dueDate: "2023-11-10",
    status: "completed",
    grade: 92,
    feedback: "出色的数据分析项目！数据清洗和可视化做得非常好，报告结构清晰。",
  },
])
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
  padding-bottom: 24px;
}

.assignment-card {
  height: 100%;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.assignment-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.completed-card {
  border-left: 4px solid var(--el-color-success);
}

.assignment-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 6px 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.assignment-title {
  font-size: 18px;
  margin: 0;
  flex: 1;
  padding-right: 10px;
}

.assignment-desc {
  margin: 0 0 15px 0;
  color: var(--el-text-color-regular);
  line-height: 1.5;
  flex-grow: 1;
}

.assignment-meta {
  margin-bottom: 15px;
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
  padding: 12px;
  margin-bottom: 15px;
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

.card-footer {
  margin-top: auto;
  padding-top: 10px;
}

.success-button {
  background-color: var(--el-color-success);
  border-color: var(--el-color-success);
}
</style> 