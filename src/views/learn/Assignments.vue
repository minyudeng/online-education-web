<template>
  <div class="assignments-container">
    <h2>测试与作业</h2>
    <p class="section-description">完成课程作业和测试，巩固所学知识</p>
    
    <el-row :gutter="20" class="assignments-grid">
      <el-col v-for="assignment in assignments" :key="assignment.assignmentId" :xs="24" :sm="24" :md="12" :lg="8" :xl="6">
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
              <el-button type="primary" :class="{ 'success-button': assignment.status === 'graded' }" @click="handleButtonClick(assignment)">
                {{ assignment.status === 'not_submitted' ? '提交作业' : '查看详情' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 查看作业详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="作业详情"
      width="600px"
      destroy-on-close
    >
      <div v-if="currentAssignment" class="assignment-detail">
        <div class="detail-header">
          <h3>{{ currentAssignment.title }}</h3>
          <el-tag :type="getTagType(currentAssignment.status)" size="small">
            {{ getStatusText(currentAssignment.status) }}
          </el-tag>
        </div>
        
        <div class="detail-section">
          <h4>作业说明</h4>
          <p>{{ currentAssignment.description }}</p>
        </div>
        
        <div class="detail-section">
          <h4>截止日期</h4>
          <p>{{ currentAssignment.deadline }}</p>
        </div>
        
        <div v-if="currentAssignment.submissionId" class="detail-section">
          <h4>提交信息</h4>
          <p v-if="submissionDetail.content" class="submission-content">{{ submissionDetail.content }}</p>
          
          <div v-if="submissionDetail.attachmentIds" class="attachment-list">
            <h5>提交的附件</h5>
            <div class="attachments">
              <div v-for="(attachment, index) in parseAttachments(submissionDetail.attachmentIds)" :key="index" class="attachment-item">
                <Paperclip class="icon-sm" />
                <a :href="attachment" target="_blank">附件{{ index + 1 }}</a>
              </div>
            </div>
          </div>
          
          <div v-if="currentAssignment.score !== undefined" class="score-section">
            <h5>成绩: {{ currentAssignment.score }}</h5>
          </div>
          
          <div v-if="currentAssignment.feedback" class="feedback-section">
            <h5>教师反馈:</h5>
            <p>{{ currentAssignment.feedback }}</p>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 提交作业弹窗 -->
    <el-dialog
      v-model="submitDialogVisible"
      title="提交作业"
      width="600px"
      destroy-on-close
    >
      <div v-if="currentAssignment" class="submit-form">
        <div class="assignment-info">
          <h3>{{ currentAssignment.title }}</h3>
          <el-tag :type="getTagType(currentAssignment.status)" size="small" class="status-tag">
            {{ getStatusText(currentAssignment.status) }}
          </el-tag>
        </div>
        
        <div class="detail-section">
          <h4>作业说明</h4>
          <div class="assignment-description">
            {{ currentAssignment.description }}
          </div>
        </div>
        
        <div class="detail-section">
          <h4>截止日期</h4>
          <p class="deadline-info">
            <Calendar class="icon-sm" />
            <span>{{ currentAssignment.deadline }}</span>
          </p>
        </div>
        
        <el-divider content-position="left">提交你的作业</el-divider>
        
        <el-form :model="submitForm" label-position="top">
          <el-form-item label="作业内容">
            <el-input
              v-model="submitForm.content"
              type="textarea"
              :rows="6"
              placeholder="请输入你的作业内容..."
            />
          </el-form-item>
          
          <el-form-item label="添加附件">
            <el-upload
              v-model:file-list="fileList"
              :http-request="handleCustomUpload"
              :on-remove="handleFileRemove"
              :before-upload="beforeFileUpload"
              multiple
            >
              <el-button type="primary">
                <Upload class="icon-sm" /> 上传附件
              </el-button>
              <template #tip>
                <div class="upload-tip">
                  支持上传文档、图片等多种格式的文件，单个文件不超过10MB
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
        
        <div class="dialog-footer">
          <el-button @click="submitDialogVisible = false">取消</el-button>
          <el-button 
            type="primary" 
            :loading="submitting" 
            @click="handleSubmitAssignment"
          >
            提交作业
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue'
import { Calendar, FileText, Paperclip, Upload } from 'lucide-vue-next'
import type { AssignmentForStudentVO } from '@/types/assignment'
import { getStudentAssignment, getSubmissionDetail, submitAssignment as submitAssignmentApi, type SubmitAssignmentDTO } from "@/api/assignment"
import { uploadFile, FileBizType } from "@/api/upload"
import useUserStore from "@/stores/user"
import {useRoute} from "vue-router"
import type { SubmissionVO } from '@/types/assignment'
import type { UploadFile, UploadUserFile, UploadRequestOptions } from 'element-plus'
import { ElMessage } from 'element-plus'

const route = useRoute()
const userStore = useUserStore()
const courseId = computed(() => route.params.courseId)
const assignments = ref<AssignmentForStudentVO[]>([])

// 弹窗控制
const detailDialogVisible = ref(false)
const submitDialogVisible = ref(false)
const currentAssignment = ref<AssignmentForStudentVO | null>(null)
const submissionDetail = ref<SubmissionVO>({} as SubmissionVO)

// 提交作业表单
const submitForm = ref<{
  content: string
  attachmentIds: string[]
  files: { file: File, url: string | null }[]
}>({
  content: '',
  attachmentIds: [],
  files: []
})
const fileList = ref<UploadUserFile[]>([])
const submitting = ref(false)
const uploadingFile = ref(false)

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

// 处理按钮点击
const handleButtonClick = async (assignment: AssignmentForStudentVO) => {
  currentAssignment.value = assignment
  
  if (assignment.status === 'not_submitted') {
    // 打开提交作业弹窗
    submitDialogVisible.value = true
    resetSubmitForm()
  } else {
    // 打开查看详情弹窗
    detailDialogVisible.value = true
    
    // 如果有提交记录，获取提交详情
    if (assignment.submissionId) {
      try {
        const res = await getSubmissionDetail(assignment.submissionId)
        submissionDetail.value = res
      } catch (error) {
        console.error('获取提交详情失败:', error)
      }
    }
  }
}

// 解析附件字符串
const parseAttachments = (attachmentIds?: string) => {
  if (!attachmentIds) return []
  return attachmentIds.split(',')
}

// 重置提交表单
const resetSubmitForm = () => {
  submitForm.value = {
    content: '',
    attachmentIds: [],
    files: []
  }
  fileList.value = []
}

// 文件上传前验证
const beforeFileUpload = (file: File) => {
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  return true
}

// 自定义上传处理函数
const handleCustomUpload = async (options: UploadRequestOptions) => {
  const { file } = options
  if (!(file instanceof File)) {
    console.error('不是有效的文件')
    ElMessage.error('不是有效的文件')
    return
  }
  
  // 添加到待上传文件列表中
  submitForm.value.files.push({ file, url: null })
  
  // 注意：这里只是保存文件，稍后在提交时统一上传
  options.onSuccess && options.onSuccess({})
}

// 移除文件回调
const handleFileRemove = (file: UploadFile) => {
  const index = fileList.value.findIndex(item => item.uid === file.uid)
  if (index !== -1) {
    fileList.value.splice(index, 1)
    
    // 同时从文件列表中移除
    if (submitForm.value.files.length > index) {
      submitForm.value.files.splice(index, 1)
      
      // 如果已经有上传完成的文件，同时从attachmentIds中移除
      if (submitForm.value.attachmentIds.length > index) {
        submitForm.value.attachmentIds.splice(index, 1)
      }
    }
  }
}

// 处理作业提交
const handleSubmitAssignment = async () => {
  if (!currentAssignment.value) return
  
  // 验证表单
  if (!submitForm.value.content && submitForm.value.files.length === 0) {
    ElMessage.warning('请输入作业内容或上传附件')
    return
  }
  
  submitting.value = true
  uploadingFile.value = true
  
  try {
    // 1. 先上传所有附件
    let attachmentUrls: string[] = []
    
    if (submitForm.value.files.length > 0) {
      const uploadPromises = submitForm.value.files.map(async (fileItem) => {
        if (!fileItem.url) { // 只上传未上传过的文件
          try {
            // 使用FileBizType.ASSIGNED_ATTACHMENT类型上传
            const response = await uploadFile(fileItem.file, FileBizType.ASSIGNED_ATTACHMENT)
            fileItem.url = response.url
            return response.url
          } catch (error) {
            console.error('文件上传失败', error)
            throw new Error(`文件 ${fileItem.file.name} 上传失败`)
          }
        }
        return fileItem.url
      })
      
      try {
        const results = await Promise.all(uploadPromises)
        attachmentUrls = results.filter(url => url !== null) as string[]
      } catch (error) {
        ElMessage.error('部分文件上传失败，请重试')
        submitting.value = false
        uploadingFile.value = false
        return
      }
    }
    
    uploadingFile.value = false
    
    // 2. 提交作业
    const data: SubmitAssignmentDTO = {
      assignmentId: currentAssignment.value.assignmentId,
      userId: Number(userStore.userInfo.id),
      content: submitForm.value.content,
      attachmentIds: attachmentUrls.join(',')
    }
    
    await submitAssignmentApi(data)
    ElMessage.success('作业提交成功')
    submitDialogVisible.value = false
    
    // 3. 重新获取作业列表
    await fetchAssignments()
  } catch (error) {
    console.error('提交作业失败:', error)
    ElMessage.error('提交作业失败，请重试')
  } finally {
    submitting.value = false
    uploadingFile.value = false
  }
}

onMounted(() => {
  fetchAssignments()
})
</script>

<style scoped>
.assignments-container {
  max-width: 1600px;
  min-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
  height: auto;
  overflow: visible;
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
  height: auto;
}

.el-col {
  padding-bottom: 25px;
  height: auto;
  display: flex;
}

.assignment-card {
  width: 100%;
  min-width: auto;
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

/* 弹窗样式 */
.assignment-detail, .submit-form {
  padding: 10px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.detail-header h3 {
  margin: 0;
  font-size: 18px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: var(--el-text-color-regular);
}

.detail-section h5 {
  margin: 10px 0 8px 0;
  font-size: 14px;
}

.attachment-list {
  margin-top: 10px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 5px;
}

.score-section, .feedback-section {
  margin-top: 15px;
}

.assignment-info {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.assignment-info h3 {
  margin: 0;
  font-size: 18px;
}

.assignment-description {
  background-color: var(--el-fill-color-light);
  border-radius: 6px;
  padding: 16px;
  font-size: 15px;
  line-height: 1.5;
  white-space: pre-line;
  margin-bottom: 10px;
}

.deadline-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--el-text-color-primary);
}

.status-tag {
  margin-left: 10px;
}

.dialog-footer {
  margin-top: 20px;
  text-align: right;
}

.upload-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 5px;
}

/* 提交内容样式 */
.submission-content {
  white-space: pre-line;
  background-color: var(--el-fill-color-light);
  padding: 10px;
  border-radius: 4px;
}

@media (max-width: 1200px) {
  .assignments-container {
    min-width: auto;
    width: 100%;
  }
}
</style> 