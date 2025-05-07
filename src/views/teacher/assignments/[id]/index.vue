<template>
  <div class="assignment-detail-container">
    <!-- 页面标题和操作按钮 -->
    <div class="header-container">
      <div class="title-section">
        <h1 class="main-title">{{ assignment.title }}</h1>
        <p class="title-desc">
          <el-tag :type="getStatusType(assignment.status)" size="small">
            {{ assignment.statusText }}
          </el-tag>
          <span class="course-name">{{ assignment.courseName }}</span>
        </p>
      </div>
      <div class="action-buttons">
        <el-button @click="goBack">
          <arrow-left class="icon" />
          返回列表
        </el-button>
      </div>
    </div>

    <!-- 作业信息卡片 -->
    <el-card class="assignment-info-card">
      <template #header>
        <div class="card-header">
          <h3 class="card-title">作业详情</h3>
        </div>
      </template>
      
      <div class="assignment-info">
        <div class="info-row">
          <div class="info-item">
            <span class="info-label">开始时间:</span>
            <span class="info-value">{{ assignment.startTime }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">截止时间:</span>
            <span class="info-value">{{ assignment.dueDate }}</span>
          </div>
        </div>
        <div class="info-row">
          <div class="info-item">
            <span class="info-label">总分:</span>
            <span class="info-value">{{ assignment.totalScore }}分</span>
          </div>
          <div class="info-item">
            <span class="info-label">提交情况:</span>
            <span class="info-value">
              总提交 {{ assignment.submissions }} | 
              待批改 {{ assignment.pending }} |
              已批改 {{ assignment.graded }}
            </span>
          </div>
        </div>
        <div class="info-row description">
          <span class="info-label">作业描述:</span>
          <div class="info-value description-content">
            {{ assignment.description }}
          </div>
        </div>
      </div>
    </el-card>

    <!-- 学生提交表格 -->
    <el-card class="submissions-card">
      <template #header>
        <div class="card-header">
          <h3 class="card-title">学生提交</h3>
          <div class="filter-section">
            <el-select v-model="statusFilter" placeholder="筛选状态" @change="loadSubmissions">
              <el-option label="全部" value="all" />
              <el-option label="待批改" value="pending" />
              <el-option label="已批改" value="graded" />
            </el-select>
          </div>
        </div>
      </template>
      
      <div class="submissions-table" v-loading="loading">
        <el-empty v-if="submissions.length === 0" description="暂无提交记录" />
        <el-table v-else :data="submissions" border>
          <el-table-column prop="student" label="学生" width="120" />
          <el-table-column prop="submittedAt" label="提交时间" width="160" />
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="row.status === 'pending' ? 'warning' : 'success'" effect="light">
                {{ row.status === 'pending' ? '待批改' : '已批改' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="得分" width="100">
            <template #default="{ row }">
              <span v-if="row.status === 'graded'">{{ row.score }}分</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button text @click="viewSubmission(row)">
                <eye class="icon" />
                查看
              </el-button>
              <el-button 
                v-if="row.status === 'pending'" 
                type="primary" 
                size="small"
                @click="openGradeDialog(row)"
              >
                批改
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 批改作业弹窗 -->
    <el-dialog
      v-model="gradeDialogVisible"
      title="批改作业"
      width="50%"
      :close-on-click-modal="false"
    >
      <div v-if="currentSubmission" class="grade-dialog">
        <div class="submission-preview">
          <div class="submission-header">
            <h4>{{ currentSubmission.student }} 的提交</h4>
            <p class="submission-time">提交时间: {{ currentSubmission.submittedAt }}</p>
          </div>
          
          <div class="submission-content">
            <div class="content-label">提交内容:</div>
            <div class="content-text">{{ currentSubmission.content || '无内容' }}</div>
          </div>
          
          <div v-if="currentSubmission.attachmentIds" class="submission-attachments">
            <div class="attachments-label">附件:</div>
            <div class="attachment-list">
              <div v-for="(url, index) in parseAttachments(currentSubmission.attachmentIds)" :key="index" class="attachment-item">
                <div class="attachment-info">
                  <div class="file-icon-container">
                    <component :is="getFileIcon(`附件${index+1}`)" />
                  </div>
                  <div class="file-details">
                    <p class="file-name">附件 {{ index + 1 }}</p>
                  </div>
                </div>
                <div class="attachment-actions">
                  <el-button text circle @click="openAttachment(url)">
                    <eye class="action-icon" />
                  </el-button>
                  <el-button text circle @click="downloadAttachment(url, `附件${index+1}`)">
                    <download class="action-icon" />
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <el-form :model="gradeForm" label-position="top">
          <el-form-item label="分数" required>
            <el-input-number 
              v-model="gradeForm.score" 
              :min="0" 
              :max="assignment.totalScore" 
              :step="1" 
              controls-position="right"
            />
            <span class="score-total">/ {{ assignment.totalScore }}</span>
          </el-form-item>
          
          <el-form-item label="反馈">
            <el-input
              v-model="gradeForm.feedback"
              type="textarea"
              :rows="4"
              placeholder="请输入反馈意见..."
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="gradeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitGrade" :loading="submitting">提交批改</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看提交弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="提交详情"
      width="50%"
    >
      <div v-if="currentSubmission" class="view-dialog">
        <div class="submission-preview">
          <div class="submission-header">
            <h4>{{ currentSubmission.student }} 的提交</h4>
            <p class="submission-time">提交时间: {{ currentSubmission.submittedAt }}</p>
          </div>
          
          <div class="submission-content">
            <div class="content-label">提交内容:</div>
            <div class="content-text">{{ currentSubmission.content || '无内容' }}</div>
          </div>
          
          <div v-if="currentSubmission.attachmentIds" class="submission-attachments">
            <div class="attachments-label">附件:</div>
            <div class="attachment-list">
              <div v-for="(url, index) in parseAttachments(currentSubmission.attachmentIds)" :key="index" class="attachment-item">
                <div class="attachment-info">
                  <div class="file-icon-container">
                    <component :is="getFileIcon(`附件${index+1}`)" />
                  </div>
                  <div class="file-details">
                    <p class="file-name">附件 {{ index + 1 }}</p>
                  </div>
                </div>
                <div class="attachment-actions">
                  <el-button text circle @click="openAttachment(url)">
                    <eye class="action-icon" />
                  </el-button>
                  <el-button text circle @click="downloadAttachment(url, `附件${index+1}`)">
                    <download class="action-icon" />
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div v-if="currentSubmission.status === 'graded'" class="grade-info">
          <div class="grade-header">
            <h4>批改信息</h4>
            <p class="grade-time" v-if="currentSubmission.gradedAt">
              批改时间: {{ currentSubmission.gradedAt }}
            </p>
          </div>
          
          <div class="grade-content">
            <div class="grade-score">
              <span class="score-label">分数:</span>
              <span class="score-value">{{ currentSubmission.score }}</span>
              <span class="score-total">/ {{ assignment.totalScore }}</span>
            </div>
            
            <div class="grade-feedback">
              <div class="feedback-label">反馈:</div>
              <div class="feedback-text">{{ currentSubmission.feedback || '无反馈' }}</div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, h } from 'vue'
import { ArrowLeft, Eye, FileText, Download, File, ImageIcon, FileCode, Table, Package, Video } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getAssignmentDetail } from '@/api/assignment'
import { getSubmissionsByAssignment, getSubmissionDetail, gradeSubmission } from '@/api/assignment'
import type { AssignmentVO, SubmissionVO } from '@/types/assignment'
import type { GradeSubmissionDTO } from '@/api/assignment'

const route = useRoute()
const router = useRouter()
const assignmentId = ref<number>(Number(route.params.id))

// 页面状态
const loading = ref(true)
const submitting = ref(false)

// 作业和提交数据
const assignment = ref<AssignmentVO>({} as AssignmentVO)
const submissions = ref<SubmissionVO[]>([])
const statusFilter = ref('all')

// 当前查看的提交
const currentSubmission = ref<SubmissionVO | null>(null)
const viewDialogVisible = ref(false)
const gradeDialogVisible = ref(false)

// 批改表单
const gradeForm = reactive<GradeSubmissionDTO>({
  id: 0,
  score: 0,
  feedback: ''
})

// 初始化数据
onMounted(async () => {
  await loadAssignmentDetail()
  await loadSubmissions()
})

// 获取作业详情
const loadAssignmentDetail = async () => {
  loading.value = true
  try {
    assignment.value = await getAssignmentDetail(assignmentId.value)
  } catch (error) {
    console.error('获取作业详情失败:', error)
    ElMessage.error('获取作业详情失败')
  } finally {
    loading.value = false
  }
}

// 获取提交列表
const loadSubmissions = async () => {
  loading.value = true
  try {
    submissions.value = await getSubmissionsByAssignment(
      assignmentId.value, 
      statusFilter.value
    )
  } catch (error) {
    console.error('获取提交列表失败:', error)
    ElMessage.error('获取提交列表失败')
  } finally {
    loading.value = false
  }
}

// 返回作业列表
const goBack = () => {
  router.push('/teacher/assignments')
}

// 获取状态对应的类型
const getStatusType = (status: number) => {
  switch (status) {
    case 0: return 'info'
    case 1: return 'primary'
    case 2: return 'danger'
    default: return 'info'
  }
}

// 解析附件字符串
const parseAttachments = (attachmentIds?: string) => {
  if (!attachmentIds) return []
  return attachmentIds.split(',')
}

// 获取文件图标
const getFileIcon = (fileName: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase()
  
  switch (extension) {
    case 'pdf':
      return h(FileText, { color: '#E74C3C', size: 28 })
    case 'doc':
    case 'docx':
      return h(FileText, { color: '#3498DB', size: 28 })
    case 'ppt':
    case 'pptx':
      return h(File, { color: '#E67E22', size: 28 })
    case 'xls':
    case 'xlsx':
      return h(Table, { color: '#27AE60', size: 28 })
    case 'zip':
    case 'rar':
      return h(Package, { color: '#9B59B6', size: 28 })
    case 'jpg':
    case 'jpeg':
    case 'png':
      return h(ImageIcon, { color: '#1ABC9C', size: 28 })
    case 'mp4':
    case 'mov':
    case 'avi':
      return h(Video, { color: '#F39C12', size: 28 })
    default:
      return h(FileCode, { color: '#95A5A6', size: 28 })
  }
}

// 下载附件
const downloadAttachment = (url: string, fileName: string) => {
  try {
    // 创建下载链接
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.target = '_blank' // 在新标签页打开，避免跨域问题
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    
    // 提示用户
    ElMessage.success(`正在下载: ${fileName}`)
  } catch (error) {
    console.error('下载文件失败:', error)
    ElMessage.error('下载文件失败')
  }
}

// 打开附件
const openAttachment = (url: string) => {
  window.open(url, '_blank')
}

// 查看提交详情
const viewSubmission = async (submission: SubmissionVO) => {
  try {
    // 获取完整的提交详情
    const detail = await getSubmissionDetail(submission.id)
    currentSubmission.value = detail
    viewDialogVisible.value = true
  } catch (error) {
    console.error('获取提交详情失败:', error)
    ElMessage.error('获取提交详情失败')
  }
}

// 打开批改弹窗
const openGradeDialog = async (submission: SubmissionVO) => {
  try {
    // 获取完整的提交详情
    const detail = await getSubmissionDetail(submission.id)
    currentSubmission.value = detail
    
    // 初始化表单
    gradeForm.id = detail.id
    gradeForm.score = detail.score || 0
    gradeForm.feedback = detail.feedback || ''
    
    gradeDialogVisible.value = true
  } catch (error) {
    console.error('获取提交详情失败:', error)
    ElMessage.error('获取提交详情失败')
  }
}

// 提交批改
const submitGrade = async () => {
  if (!gradeForm.score && gradeForm.score !== 0) {
    return ElMessage.warning('请输入分数')
  }
  
  submitting.value = true
  try {
    const success = await gradeSubmission(gradeForm)
    if (success) {
      ElMessage.success('批改成功')
      gradeDialogVisible.value = false
      
      // 重新加载数据
      await loadAssignmentDetail()
      await loadSubmissions()
    } else {
      ElMessage.error('批改失败')
    }
  } catch (error) {
    console.error('批改失败:', error)
    ElMessage.error('批改失败')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.assignment-detail-container {
  padding: 24px;
}

/* 头部样式 */
.header-container {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.title-desc {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}

.course-name {
  color: #606266;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

/* 卡片样式 */
.assignment-info-card, .submissions-card {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.filter-section {
  display: flex;
  gap: 12px;
}

/* 作业信息样式 */
.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  gap: 24px;
}

.info-item {
  display: flex;
  gap: 8px;
}

.info-label {
  font-weight: 500;
  color: #606266;
}

.description {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.description-content {
  white-space: pre-wrap;
  line-height: 1.6;
}

/* 表格样式 */
.submissions-table {
  margin-top: 16px;
}

/* 弹窗样式 */
.grade-dialog, .view-dialog {
  padding: 0 16px;
}

.submission-preview, .grade-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submission-header, .grade-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.submission-header h4, .grade-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.submission-time, .grade-time {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.submission-content, .submission-attachments, .grade-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.content-label, .attachments-label, .feedback-label {
  font-weight: 500;
  color: #606266;
}

.content-text, .feedback-text {
  white-space: pre-wrap;
  line-height: 1.6;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  min-height: 60px;
}

/* 附件相关样式 */
.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-icon-container {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.file-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-name {
  font-weight: 500;
  margin: 0;
}

.attachment-actions {
  display: flex;
  gap: 4px;
}

.action-icon {
  width: 16px;
  height: 16px;
}

.grade-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-label {
  font-weight: 500;
  color: #606266;
}

.score-value {
  font-size: 18px;
  font-weight: 600;
  color: #409EFF;
}

.score-total {
  color: #909399;
  margin-left: 4px;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>