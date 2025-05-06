<template>
  <div class="create-assignment-container">
    <div class="header">
      <h1 class="title">创建新作业</h1>
      <p class="subtitle">为您的课程添加一个新的作业</p>
    </div>
    
    <el-form 
      ref="assignmentFormRef"
      :model="assignmentForm"
      :rules="rules"
      label-position="top"
      v-loading="loading"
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
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      
      <el-form-item label="截止日期" prop="deadline">
        <el-date-picker
          v-model="assignmentForm.deadline"
          type="datetime"
          placeholder="选择截止日期"
          class="full-width"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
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
      
      <div class="form-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button type="primary" @click="submitForm">创建作业</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { createAssignment } from '@/api/assignment'
import type { AssignmentDTO } from '@/types/assignment'
import { getCourseList } from '@/api/course'
import type { CoursePageVO } from '@/types/course'

const router = useRouter()
const assignmentForm = reactive<AssignmentDTO>({
  courseId: undefined as unknown as number,
  title: '',
  description: '',
  startTime: undefined,
  deadline: '',
  totalScore: 100
})

const loading = ref(false)
const coursesList = ref<CoursePageVO[]>([])
const assignmentFormRef = ref<FormInstance>()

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

// 加载教师课程列表
const loadCourses = async () => {
  loading.value = true
  try {
    const result = await getCourseList({
      current: 1,
      size: 100,
      teacherId: -1 // 使用-1表示当前登录的教师，后端会处理
    })
    
    if (result && result.list) {
      coursesList.value = result.list
    }
  } catch (error) {
    console.error('获取课程列表失败:', error)
    ElMessage.error('获取课程列表失败')
  } finally {
    loading.value = false
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 提交表单
const submitForm = async () => {
  if (!assignmentFormRef.value) return
  
  await assignmentFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await createAssignment(assignmentForm)
        ElMessage.success('作业创建成功')
        router.push('/teacher/assignments')
      } catch (error) {
        console.error('作业创建失败:', error)
        ElMessage.error('作业创建失败')
      } finally {
        loading.value = false
      }
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

// 初始化
onMounted(() => {
  loadCourses()
})
</script>

<style scoped>
.create-assignment-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.header {
  margin-bottom: 24px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.subtitle {
  color: #909399;
  margin: 0;
}

.full-width {
  width: 100%;
}

.score-input {
  width: 180px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .create-assignment-container {
    padding: 16px;
  }
}
</style> 