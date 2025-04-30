<template>
  <div class="section-edit-page">
    <!-- 页面头部 - 标题和操作按钮 -->
    <div class="header">
      <div class="title-container">
        <el-button class="back-button" link @click="router.push(`/teacher/courses/${courseId}`)">
          <arrow-left class="icon" />
        </el-button>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="title">{{ isEditing ? '编辑小节' : sectionData.title }}</h1>
            <el-button v-if="!isEditing" text size="small" @click="isEditing = true">
              <pencil class="h-4 w-4" />
            </el-button>
          </div>
          <div class="breadcrumb">
            <el-link @click="router.push(`/teacher/courses/${courseId}`)" :underline="false">
              {{ sectionData.courseName }}
            </el-link>
            <span class="separator">/</span>
            <span class="chapter-name">{{ sectionData.chapterTitle }}</span>
          </div>
        </div>
      </div>
      <div class="action-buttons">
        <template v-if="isEditing">
          <el-button @click="isEditing = false">取消</el-button>
          <el-button type="primary" @click="saveChanges">
            <save class="icon" />
            保存更改
          </el-button>
        </template>
        <template v-else>
          <el-button>
            <eye class="icon" />
            预览
          </el-button>
          <el-dropdown trigger="click">
            <el-button>
              <more-horizontal class="icon" />
              更多操作
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="isEditing = true">
                  <edit class="dropdown-icon" />
                  编辑小节
                </el-dropdown-item>
                <el-dropdown-item @click="router.push(`/teacher/courses/${courseId}`)">
                  <layout-dashboard class="dropdown-icon" />
                  返回章节
                </el-dropdown-item>
                <el-dropdown-item divided class="danger-item" @click="confirmDelete">
                  <trash class="dropdown-icon" />
                  删除小节
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </div>
    </div>

    <!-- 编辑表单 -->
    <template v-if="isEditing">
      <el-card>
        <template #header>
          <div class="card-header">
            <div class="card-title">编辑小节信息</div>
            <div class="card-desc">修改小节的基本信息</div>
          </div>
        </template>
        <div class="card-content space-y-4">
          <el-form label-position="top">
            <el-form-item label="小节标题">
              <el-input v-model="editForm.title" placeholder="输入小节标题" />
            </el-form-item>
            <el-form-item label="小节描述">
              <el-input 
                v-model="editForm.description" 
                type="textarea" 
                :rows="4"
                placeholder="输入小节描述" 
              />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="时长（分:秒）">
                  <el-input v-model="editForm.duration" placeholder="例如: 10:30" />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
                <el-form-item label="访问权限">
                  <div class="flex items-center space-x-2">
                    <el-switch v-model="editForm.isFree" />
                    <span>{{ editForm.isFree ? '免费' : '付费' }}</span>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-card>
    </template>

    <!-- 内容标签页 -->
    <template v-else>
      <el-tabs v-model="activeTab" class="tabs">
        <el-tab-pane name="content" lazy>
          <template #label>
            <div class="tab-label">
              <video-icon class="tab-icon" />
              <span class="tab-text">内容</span>
            </div>
          </template>
          <el-card>
            <template #header>
              <div class="flex justify-between items-start">
                <div>
                  <div class="card-title">小节内容</div>
                  <div class="card-desc">管理小节的视频内容</div>
                </div>
                <el-tag :type="sectionData.isFree ? 'success' : 'info'">
                  {{ sectionData.isFree ? '免费' : '付费' }}
                </el-tag>
              </div>
            </template>
            <div class="card-content">
              <div class="space-y-4">
                <div class="flex justify-between">
                  <h3 class="text-lg font-medium">视频</h3>
                  <div class="flex items-center">
                    <clock class="h-4 w-4 mr-1" />
                    <span>{{ sectionData.duration }}</span>
                  </div>
                </div>
                
                <!-- 有视频时显示 -->
                <template v-if="sectionData.videoUrl">
                  <div class="video-container">
                    <div class="video-player">
                      <img 
                        :src="sectionData.videoThumbnail || '/placeholder.svg'" 
                        alt="视频缩略图" 
                        class="thumbnail"
                      />
                      <div class="play-button-container">
                        <el-button class="play-button" circle>
                          <play class="play-icon" />
                        </el-button>
                      </div>
                    </div>
                  </div>
                  <div class="video-actions">
                    <el-button @click="handleVideoUpload">
                      <upload class="icon" />
                      替换视频
                    </el-button>
                    <el-button>
                      <eye class="icon" />
                      预览
                    </el-button>
                    <el-button type="danger" plain @click="confirmDeleteVideo">
                      <trash class="icon" />
                      删除视频
                    </el-button>
                  </div>
                </template>
                
                <!-- 无视频时显示上传区域 -->
                <template v-else>
                  <div class="upload-container">
                    <div class="upload-icon-container">
                      <upload class="upload-icon" />
                    </div>
                    <h3 class="upload-title">上传视频</h3>
                    <p class="upload-desc">支持 MP4, MOV, AVI 格式，最大文件大小 500MB</p>
                    <el-button type="primary" @click="handleVideoUpload">选择文件</el-button>
                  </div>
                </template>
                
                <!-- 上传进度条 -->
                <div v-if="uploadingVideo" class="upload-progress">
                  <div class="progress-header">
                    <span>上传中...</span>
                    <span>{{ uploadProgress }}%</span>
                  </div>
                  <el-progress :percentage="uploadProgress" :stroke-width="6" />
                </div>
                
                <el-divider />
                
                <div class="space-y-2">
                  <h3 class="text-lg font-medium">小节描述</h3>
                  <p class="section-description">{{ sectionData.description }}</p>
                </div>
              </div>
            </div>
          </el-card>
        </el-tab-pane>
        
        <el-tab-pane name="attachments" lazy>
          <template #label>
            <div class="tab-label">
              <file-text class="tab-icon" />
              <span class="tab-text">附件</span>
            </div>
          </template>
          <el-card>
            <template #header>
              <div class="flex justify-between items-center">
                <div>
                  <div class="card-title">附件资料</div>
                  <div class="card-desc">管理小节的附件和教学资料</div>
                </div>
                <el-button type="primary" @click="handleAttachmentUpload">
                  <plus class="icon" />
                  添加附件
                </el-button>
              </div>
            </template>
            <div class="card-content">
              <!-- 上传中 -->
              <div v-if="uploadingAttachment" class="upload-progress mb-4">
                <div class="progress-header">
                  <div class="flex items-center">
                    <loader2 class="animate-spin mr-2 h-4 w-4" />
                    <span>正在上传文件...</span>
                  </div>
                  <span>{{ attachmentProgress }}%</span>
                </div>
                <el-progress :percentage="attachmentProgress" :stroke-width="6" />
              </div>
              
              <!-- 附件列表 -->
              <template v-if="sectionData.attachments && sectionData.attachments.length > 0">
                <div class="attachment-list">
                  <div v-for="attachment in sectionData.attachments" :key="attachment.id" class="attachment-item">
                    <div class="attachment-info">
                      <div class="file-icon-container">
                        <component :is="getFileIcon(attachment.name)" />
                      </div>
                      <div class="file-details">
                        <p class="file-name">{{ attachment.name }}</p>
                        <p class="file-size">{{ attachment.size }}</p>
                      </div>
                    </div>
                    <div class="attachment-actions">
                      <el-button text circle>
                        <eye class="action-icon" />
                      </el-button>
                      <el-button text circle>
                        <download class="action-icon" />
                      </el-button>
                      <el-button text circle type="danger" @click="handleDeleteAttachment(attachment.id)">
                        <trash class="action-icon" />
                      </el-button>
                    </div>
                  </div>
                </div>
              </template>
              
              <!-- 无附件显示 -->
              <template v-else>
                <div class="upload-container">
                  <div class="upload-icon-container">
                    <file-text class="upload-icon" />
                  </div>
                  <h3 class="upload-title">没有附件</h3>
                  <p class="upload-desc">上传PDF、Word、Excel或其他文件作为教学资料</p>
                  <el-button type="primary" @click="handleAttachmentUpload">上传附件</el-button>
                </div>
              </template>
            </div>
            <div class="card-footer">
              <p class="helper-text">
                支持的文件格式：PDF, DOCX, XLSX, PPTX, ZIP, JPG, PNG 等。单个文件最大 50MB。
              </p>
            </div>
          </el-card>
        </el-tab-pane>
        
        <el-tab-pane name="transcript" lazy>
          <template #label>
            <div class="tab-label">
              <file class="tab-icon" />
              <span class="tab-text">文字稿</span>
            </div>
          </template>
          <el-card>
            <template #header>
              <div class="flex justify-between items-center">
                <div>
                  <div class="card-title">文字稿</div>
                  <div class="card-desc">管理视频的文字稿内容</div>
                </div>
                <el-button>
                  <edit class="icon" />
                  编辑文字稿
                </el-button>
              </div>
            </template>
            <div class="card-content">
              <div class="transcript-scroll-area">
                <div v-if="sectionData.transcript" class="transcript-content">
                  <p v-for="(paragraph, index) in sectionData.transcript.split('\n\n')" :key="index" class="transcript-paragraph">
                    {{ paragraph }}
                  </p>
                </div>
                <div v-else class="empty-transcript">
                  <p>暂无文字稿内容</p>
                </div>
              </div>
            </div>
            <div class="card-footer">
              <div class="flex justify-between w-full">
                <el-button>
                  <upload class="icon" />
                  导入文字稿
                </el-button>
                <el-button>
                  <download class="icon" />
                  导出文字稿
                </el-button>
              </div>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </template>

    <!-- 删除附件对话框 -->
    <el-dialog
      v-model="deleteAttachmentDialogVisible"
      title="删除附件"
      width="400px"
    >
      <p>您确定要删除这个附件吗？此操作无法撤销。</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteAttachmentDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmDeleteAttachment">删除</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 删除视频对话框 -->
    <el-dialog
      v-model="deleteVideoDialogVisible"
      title="删除视频"
      width="400px"
    >
      <p>您确定要删除这个视频吗？此操作无法撤销。</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteVideoDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmDeleteVideo">删除</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 删除小节对话框 -->
    <el-dialog
      v-model="deleteSectionDialogVisible"
      title="删除小节"
      width="400px"
    >
      <p>您确定要删除此小节吗？删除后将无法恢复，包括其中的视频、附件和所有内容。</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteSectionDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmDeleteSection">删除</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ArrowLeft,
  Book,
  Clock,
  Download,
  Edit,
  Eye,
  File,
  FileText,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Save,
  Trash,
  Upload,
  Video as VideoIcon
} from 'lucide-vue-next'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getSectionDetail, 
  updateSection, 
  deleteSection, 
  uploadSectionVideo, 
  uploadSectionAttachment, 
  deleteSectionAttachment 
} from '@/api/teacher/course'

// 页面路由参数
const router = useRouter()
const route = useRoute()
const courseId = route.params.courseId
const sectionId = route.params.sectionId

// 页面状态控制
const isEditing = ref(false)
const activeTab = ref('content')
const uploadingVideo = ref(false)
const uploadProgress = ref(0)
const uploadingAttachment = ref(false)
const attachmentProgress = ref(0)
const deleteAttachmentDialogVisible = ref(false)
const deleteVideoDialogVisible = ref(false)
const deleteSectionDialogVisible = ref(false)
const attachmentToDelete = ref(null)

// 小节数据
const sectionData = ref({
  id: sectionId,
  courseId: courseId,
  title: '',
  description: '',
  chapterId: 0,
  chapterTitle: '',
  courseName: '',
  duration: '',
  isFree: false,
  resourceType: 1,
  videoUrl: '',
  videoThumbnail: '',
  attachments: [],
  transcript: '',
  lastUpdated: ''
})

// 编辑表单
const editForm = ref({
  id: sectionId,
  courseId: courseId,
  title: '',
  description: '',
  chapterId: 0,
  duration: '',
  isFree: false,
  resourceType: 1
})

// 初始化获取小节数据
onMounted(async () => {
  await fetchSectionDetail()
})

// 获取小节详情
const fetchSectionDetail = async () => {
  try {
    // 实际项目中应该从API获取数据
    // const data = await getSectionDetail(sectionId)
    // sectionData.value = data
    
    // 模拟数据
    sectionData.value = {
      id: sectionId,
      courseId: courseId,
      title: 'Python 语法入门',
      description: '本节将介绍Python的基本语法，包括变量、数据类型、运算符和表达式等内容。适合零基础学习者。',
      chapterId: 1,
      chapterTitle: 'Python 基础',
      courseName: 'Python 数据分析入门',
      duration: '20:10',
      isFree: false,
      resourceType: 1,
      videoUrl: '/placeholder.svg',
      videoThumbnail: '/placeholder.svg?height=200&width=350',
      attachments: [
        { id: 1, name: 'Python基础语法.pdf', fileType: 'pdf', size: '2.4 MB', url: '#' },
        { id: 2, name: '练习题.docx', fileType: 'docx', size: '1.1 MB', url: '#' },
        { id: 3, name: '示例代码.zip', fileType: 'zip', size: '3.7 MB', url: '#' },
        { id: 4, name: '课程幻灯片.pptx', fileType: 'pptx', size: '5.2 MB', url: '#' },
      ],
      transcript: `在这节课中，我们将学习Python的基本语法。\n\nPython是一种高级编程语言，它的设计强调代码的可读性。Python的语法允许程序员用更少的代码行数表达概念，这使得Python成为初学者学习编程的理想选择。\n\n首先，我们来看看Python中的变量。在Python中，你不需要声明变量的类型，只需要给它赋值即可。例如：\n\nx = 5\ny = "Hello, World!"\n\n这里，x是一个整数，y是一个字符串。Python会自动识别变量的类型。`,
      lastUpdated: '2023-11-15'
    }
    
    // 填充编辑表单
    editForm.value = {
      id: sectionData.value.id,
      courseId: sectionData.value.courseId,
      title: sectionData.value.title,
      description: sectionData.value.description,
      chapterId: sectionData.value.chapterId,
      duration: sectionData.value.duration,
      isFree: sectionData.value.isFree,
      resourceType: sectionData.value.resourceType
    }
  } catch (error) {
    console.error('获取小节详情失败:', error)
    ElMessage.error('获取小节详情失败')
  }
}

// 模拟视频上传
const handleVideoUpload = () => {
  uploadingVideo.value = true
  uploadProgress.value = 0
  
  const interval = setInterval(() => {
    uploadProgress.value += 5
    if (uploadProgress.value >= 100) {
      clearInterval(interval)
      uploadingVideo.value = false
      sectionData.value.videoUrl = '/placeholder.svg'
      sectionData.value.videoThumbnail = '/placeholder.svg?height=200&width=350'
      ElMessage.success('视频上传成功')
    }
  }, 200)
}

// 模拟附件上传
const handleAttachmentUpload = () => {
  uploadingAttachment.value = true
  attachmentProgress.value = 0
  
  const interval = setInterval(() => {
    attachmentProgress.value += 10
    if (attachmentProgress.value >= 100) {
      clearInterval(interval)
      uploadingAttachment.value = false
      
      // 添加一个新附件
      const newId = Math.max(...sectionData.value.attachments.map(a => a.id), 0) + 1
      sectionData.value.attachments.push({
        id: newId,
        name: '新文件.pdf',
        fileType: 'pdf',
        size: '1.5 MB',
        url: '#'
      })
      
      ElMessage.success('附件上传成功')
    }
  }, 100)
}

// 准备删除附件
const handleDeleteAttachment = (id) => {
  attachmentToDelete.value = id
  deleteAttachmentDialogVisible.value = true
}

// 确认删除附件
const confirmDeleteAttachment = async () => {
  try {
    // 实际应调用API
    // await deleteSectionAttachment(attachmentToDelete.value)
    
    // 模拟删除
    sectionData.value.attachments = sectionData.value.attachments.filter(
      a => a.id !== attachmentToDelete.value
    )
    
    ElMessage.success('附件已删除')
    deleteAttachmentDialogVisible.value = false
    attachmentToDelete.value = null
  } catch (error) {
    console.error('删除附件失败:', error)
    ElMessage.error('删除附件失败')
  }
}

// 准备删除视频
const confirmDeleteVideo = () => {
  deleteVideoDialogVisible.value = false
  sectionData.value.videoUrl = ''
  sectionData.value.videoThumbnail = ''
  ElMessage.success('视频已删除')
}

// 准备删除小节
const confirmDelete = () => {
  deleteSectionDialogVisible.value = true
}

// 确认删除小节
const confirmDeleteSection = async () => {
  try {
    // 实际应调用API
    // await deleteSection(sectionId)
    
    ElMessage.success('小节已删除')
    deleteSectionDialogVisible.value = false
    
    // 返回课程详情页
    router.push(`/teacher/courses/${courseId}`)
  } catch (error) {
    console.error('删除小节失败:', error)
    ElMessage.error('删除小节失败')
  }
}

// 保存修改
const saveChanges = async () => {
  try {
    // 实际应调用API
    // await updateSection(editForm.value)
    
    // 更新本地数据
    sectionData.value = {
      ...sectionData.value,
      title: editForm.value.title,
      description: editForm.value.description,
      duration: editForm.value.duration,
      isFree: editForm.value.isFree
    }
    
    ElMessage.success('修改已保存')
    isEditing.value = false
  } catch (error) {
    console.error('保存修改失败:', error)
    ElMessage.error('保存修改失败')
  }
}

// 获取文件图标
const getFileIcon = (fileName) => {
  const extension = fileName.split('.').pop()?.toLowerCase()
  
  switch (extension) {
    case 'pdf':
      return FileText
    case 'doc':
    case 'docx':
      return FileText
    case 'ppt':
    case 'pptx':
      return FileText
    case 'xls':
    case 'xlsx':
      return FileText
    case 'zip':
      return File
    case 'jpg':
    case 'jpeg':
    case 'png':
      return ImageIcon
    case 'mp4':
    case 'mov':
    case 'avi':
      return VideoIcon
    default:
      return File
  }
}

// Play 图标组件
const play = {
  template: `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
    </svg>
  `
}
</script>

<style lang="scss" scoped>
.section-edit-page {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 头部样式 */
.header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 8px;
}

@media (min-width: 768px) {
  .header {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }
}

.title-container {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.back-button {
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  line-height: 1.2;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.separator {
  color: #909399;
}

.chapter-name {
  color: #606266;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 图标样式 */
.icon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

.danger-item {
  color: #f56c6c;
}

/* 标签页样式 */
.tabs {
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

/* 卡片样式 */
.card-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.card-desc {
  font-size: 14px;
  color: #909399;
}

.card-content {
  padding: 16px 0;
}

.card-footer {
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

/* 视频区域样式 */
.video-container {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
}

.video-player {
  position: relative;
  aspect-ratio: 16 / 9;
  background-color: #000;
}

.thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.play-button-container {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-button {
  width: 64px;
  height: 64px;
  background-color: rgba(255, 255, 255, 0.8);
  border: none;
}

.play-icon {
  width: 24px;
  height: 24px;
  color: #409eff;
}

.video-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 上传区域样式 */
.upload-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  text-align: center;
}

.upload-icon-container {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #f2f6fc;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.upload-icon {
  width: 24px;
  height: 24px;
  color: #909399;
}

.upload-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.upload-desc {
  color: #909399;
  margin: 0 0 16px 0;
  font-size: 14px;
}

/* 上传进度条样式 */
.upload-progress {
  margin: 16px 0;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 附件列表样式 */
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

.file-size {
  font-size: 12px;
  color: #909399;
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

/* 文字稿样式 */
.transcript-scroll-area {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
}

.transcript-content {
  white-space: pre-line;
}

.transcript-paragraph {
  margin-bottom: 16px;
  line-height: 1.6;
}

.empty-transcript {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

.helper-text {
  font-size: 12px;
  color: #909399;
}

/* 工具类 */
.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.justify-between {
  justify-content: space-between;
}

.space-x-2 {
  column-gap: 8px;
}

.space-y-4 {
  row-gap: 16px;
  display: flex;
  flex-direction: column;
}

.mb-4 {
  margin-bottom: 16px;
}

.mr-1 {
  margin-right: 4px;
}

.mr-2 {
  margin-right: 8px;
}

.h-4 {
  height: 16px;
}

.w-4 {
  width: 16px;
}

.text-lg {
  font-size: 18px;
}

.font-medium {
  font-weight: 500;
}

.section-description {
  color: #606266;
  line-height: 1.6;
}
</style>