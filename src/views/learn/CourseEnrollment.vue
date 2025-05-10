<template>
  <div class="enrollment-container">
    <div class="enrollment-card">
      <div class="enrollment-icon">
        <el-icon><Lock /></el-icon>
      </div>
      <h2>您尚未选修此课程</h2>
      <p>请先选课后再进入学习页面</p>
      <div class="enrollment-actions">
        <el-button @click="goToCourseDetail">查看课程详情</el-button>
        <el-button @click="goBack">返回首页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import useUserStore from '@/stores/user'

const route = useRoute()
const router = useRouter()
const courseId = route.params.courseId as string
const userStore = useUserStore()

const goToCourseDetail = () => {
  router.push(`/course/${courseId}`)
}

const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.enrollment-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 20px;
}

.enrollment-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  text-align: center;
  max-width: 500px;
  width: 100%;
}

.enrollment-icon {
  font-size: 60px;
  color: var(--el-color-warning);
  margin-bottom: 20px;
}

h2 {
  font-size: 24px;
  margin-bottom: 16px;
  color: var(--el-text-color-primary);
}

p {
  font-size: 16px;
  color: var(--el-text-color-secondary);
  margin-bottom: 30px;
}

.enrollment-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}

@media (max-width: 640px) {
  .enrollment-actions {
    flex-direction: column;
  }
}
</style> 