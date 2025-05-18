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
                    <el-switch v-model="editForm.isFree" :active-value="0" :inactive-value="1" />
                    <span>{{ editForm.isFree === 1 ? '免费' : '付费' }}</span>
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
                      <video 
                        ref="videoPlayer"
                        :src="sectionData.videoUrl" 
                        :poster="sectionData.videoThumbnail" 
                        class="video-element"
                        controls
                        preload="metadata"
                      ></video>
                    </div>
                  </div>
                  <div class="video-actions">
                    <el-button @click="handleVideoUpload">
                      <upload class="icon" />
                      替换视频
                    </el-button>
                    <el-button @click="openVideoPreview">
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
                        <component :is="getFileIcon(attachment.fileName || '')" />
                      </div>
                      <div class="file-details">
                        <p class="file-name">{{ attachment.fileName }}</p>
                        <p class="file-size">{{ formatFileSize(attachment.fileSize) }}</p>
                      </div>
                    </div>
                    <div class="attachment-actions">
                      <el-button text circle @click="downloadAttachment(attachment.fileUrl, attachment.fileName)">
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
                    <file-text class="upload-icon" style="color: #409EFF;" />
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
                <el-button @click="toggleTranscriptEdit">
                  <edit class="icon" />
                  {{ isTranscriptEditing ? '保存文字稿' : '编辑文字稿' }}
                </el-button>
              </div>
            </template>
            <div class="card-content">
              <!-- 阅读模式 -->
              <div v-if="!isTranscriptEditing" class="transcript-scroll-area">
                <div v-if="sectionData.transcript" class="transcript-content" v-html="sectionData.transcript"></div>
                <div v-else class="empty-transcript">
                  <p>暂无文字稿内容</p>
                </div>
              </div>
              
              <!-- 编辑模式 - 使用wangeditor -->
              <div v-else class="editor-container">
                <div style="border: 1px solid #ccc; z-index: 100">
                  <Toolbar
                    style="border-bottom: 1px solid #ccc"
                    :editor="editorRef"
                    :defaultConfig="toolbarConfig"
                    :mode="mode"
                  />
                  <Editor
                    style="height: 400px; overflow-y: hidden;"
                    v-model="editorContent"
                    :defaultConfig="editorConfig"
                    :mode="mode"
                    @onCreated="handleCreated"
                  />
                </div>
              </div>
            </div>
            <div class="card-footer">
              <div class="flex justify-between w-full">
                <el-button @click="importTranscript">
                  <upload class="icon" />
                  导入文字稿
                </el-button>
                <el-dropdown @command="handleExportCommand">
                  <el-button>
                    <download class="icon" />
                    导出文字稿
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="word">导出为Word(.doc)</el-dropdown-item>
                      <el-dropdown-item command="html">导出为HTML</el-dropdown-item>
                      <el-dropdown-item command="text">导出为纯文本(.txt)</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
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
          <el-button type="danger" @click="confirmDeleteVideoAction">删除</el-button>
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

    <!-- 文件上传input -->
    <input
      type="file"
      ref="videoFileInput"
      style="display: none"
      @change="handleVideoFileChange"
      accept="video/mp4,video/avi,video/mov,video/quicktime"
    />
    <input
      type="file"
      ref="attachmentFileInput"
      style="display: none"
      @change="handleAttachmentFileChange"
      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.jpg,.jpeg,.png"
    />

    <!-- 视频预览对话框 -->
    <el-dialog
      v-model="videoPreviewVisible"
      title="视频预览"
      width="800px"
      destroy-on-close
    >
      <div class="video-preview-container">
        <video 
          :src="sectionData.videoUrl"
          class="video-preview"
          controls
          autoplay
        ></video>
      </div>
    </el-dialog>

    <!-- 导入文件的隐藏input -->
    <input
      type="file"
      ref="transcriptFileInput"
      style="display: none"
      @change="handleTranscriptFileChange"
      accept=".txt,.doc,.docx,.html"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, h, shallowRef, onBeforeUnmount } from 'vue'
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
  Video as VideoIcon,
  FileCog,
  Table,
  FileCode,
  Package,
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import {
  getSectionDetail,
  updateSection,
  removeSection,
  updateSectionUrl,
  createSectionAttachment,
  deleteSectionAttachment, deleteSectionVideo,
  // updateSectionTranscript
} from '@/api/course.ts'
import { 
  uploadSectionVideo, 
  uploadSectionAttachment,
} from '@/api/upload'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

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
const videoPreviewVisible = ref(false)
const isTranscriptEditing = ref(false)
const editorRef = shallowRef()
const editorContent = ref('')
const mode = ref('default')
const toolbarConfig = {
  excludeKeys: []
}
const editorConfig = {
  placeholder: '请输入内容...',
  MENU_CONF: {}
}

// 文件上传相关
const videoFileInput = ref(null)
const attachmentFileInput = ref(null)
const transcriptFileInput = ref(null)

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
  isFree: 0,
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
  isFree: 0,
  resourceType: 1
})

// 初始化获取小节数据
onMounted(async () => {
  await fetchSectionDetail()
})

// 组件销毁前，销毁编辑器实例
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

// 获取小节详情
const fetchSectionDetail = async () => {
  try {
    const data = await getSectionDetail(Number(sectionId))
    
    // 确保videoUrl字段存在
    if (data.url && !data.videoUrl) {
      data.videoUrl = data.url
    }
    
    // 如果有视频URL但没有缩略图，则自动生成缩略图URL
    if (data.videoUrl && !data.videoThumbnail) {
      data.videoThumbnail = data.videoUrl + '?x-oss-process=video/snapshot,t_1,f_jpg,w_800,h_450'
    }
    
    sectionData.value = data
    
    // 将文字稿内容设置到编辑器中
    editorContent.value = data.transcript || ''
    
    // 填充编辑表单
    editForm.value = {
      id: sectionData.value.id,
      courseId: sectionData.value.courseId,
      title: sectionData.value.title,
      description: sectionData.value.description || '',
      chapterId: sectionData.value.chapterId,
      duration: sectionData.value.duration || '',
      isFree: sectionData.value.isFree,
      resourceType: sectionData.value.resourceType || 1
    }
  } catch (error) {
    console.error('获取小节详情失败:', error)
    ElMessage.error('获取小节详情失败')
  }
}

// 处理视频上传按钮点击
const handleVideoUpload = () => {
  videoFileInput.value.click()
}

// 处理视频文件选择
const handleVideoFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 检查文件类型
  const validTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/quicktime']
  if (!validTypes.includes(file.type)) {
    ElMessage.error('请上传MP4、AVI或MOV格式的视频文件')
    event.target.value = ''
    return
  }
  
  // 检查文件大小 (500MB = 500 * 1024 * 1024)
  const maxSize = 500 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('视频文件不能超过500MB')
    event.target.value = ''
    return
  }
  
  uploadingVideo.value = true
  uploadProgress.value = 0
  
  try {
    const video = await uploadSectionVideo(
      file, 
      (percentage) => {
        uploadProgress.value = percentage
      }
    )
    const url = video.url
    console.log(url)

    // 更新section的url
    try {
      const sectionUpdateData = {
        id: Number(sectionId),
        url: url
      }
      await updateSectionUrl(sectionUpdateData)
    } catch (error) {
      console.error('更新视频URL失败:', error)
      ElMessage.warning('视频已上传，但更新视频URL失败')
    }
    
    ElMessage.success('视频上传成功')
    
    // 刷新小节数据
    await fetchSectionDetail()
  } catch (error) {
    console.error('视频上传失败:', error)
    ElMessage.error('视频上传失败: ' + (error.message || '未知错误'))
  } finally {
    uploadingVideo.value = false
    // 清空文件输入框，允许再次选择相同文件
    event.target.value = ''
  }
}

// 处理附件上传按钮点击
const handleAttachmentUpload = () => {
  attachmentFileInput.value.click()
}

// 处理附件文件选择
const handleAttachmentFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 检查文件类型
  const validExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.rar', '.jpg', '.jpeg', '.png']
  const fileExtension = '.' + file.name.split('.').pop().toLowerCase()
  if (!validExtensions.some(ext => fileExtension === ext)) {
    ElMessage.error('请上传允许的文件格式')
    event.target.value = ''
    return
  }
  
  // 检查文件大小 (50MB = 50 * 1024 * 1024)
  const maxSize = 50 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('附件文件不能超过50MB')
    event.target.value = ''
    return
  }
  
  uploadingAttachment.value = true
  attachmentProgress.value = 0
  
  try {
    // 使用upload.ts中的方法上传附件文件
    const uploadResult = await uploadSectionAttachment(
      file, 
      (percentage) => {
        attachmentProgress.value = percentage
      }
    )
    
    // 创建附件记录
    const attachmentData = {
      courseId: Number(courseId),
      sectionId: Number(sectionId),
      fileId: Number(uploadResult.id),
      fileName: uploadResult.fileName,
      fileUrl: uploadResult.url,
      fileSize: uploadResult.fileSize,
      fileType: fileExtension.substring(1), // 移除 . 符号
    }
    
    // 调用API保存附件记录
    await createSectionAttachment(attachmentData)
    
    // 刷新小节数据
    await fetchSectionDetail()
    ElMessage.success('附件上传成功')
  } catch (error) {
    console.error('附件上传失败:', error)
    ElMessage.error('附件上传失败: ' + (error.message || '未知错误'))
  } finally {
    uploadingAttachment.value = false
    // 清空文件输入框，允许再次选择相同文件
    event.target.value = ''
  }
}

// 准备删除附件
const handleDeleteAttachment = (id) => {
  attachmentToDelete.value = id
  deleteAttachmentDialogVisible.value = true
}

// 确认删除附件
const confirmDeleteAttachment = async () => {
  try {
    await deleteSectionAttachment(attachmentToDelete.value)
    
    ElMessage.success('附件已删除')
    deleteAttachmentDialogVisible.value = false
    attachmentToDelete.value = null
    // 刷新小节数据
    await fetchSectionDetail()
  } catch (error) {
    console.error('删除附件失败:', error)
    ElMessage.error('删除附件失败: ' + (error.message || '未知错误'))
  }
}

// 准备删除视频
const confirmDeleteVideo = () => {
  deleteVideoDialogVisible.value = true
}

// 确认删除视频操作
const confirmDeleteVideoAction = async () => {
  try {
    // 使用upload.ts中的方法删除视频
    await deleteSectionVideo(Number(sectionId))
    
    // 清空视频相关数据
    sectionData.value.videoUrl = ''
    sectionData.value.videoThumbnail = ''
    
    ElMessage.success('视频已删除')
    deleteVideoDialogVisible.value = false
    
    // 刷新小节数据
    await fetchSectionDetail()
  } catch (error) {
    console.error('删除视频失败:', error)
    ElMessage.error('删除视频失败: ' + (error.message || '未知错误'))
  }
}

// 准备删除小节
const confirmDelete = () => {
  deleteSectionDialogVisible.value = true
}

// 确认删除小节
const confirmDeleteSection = async () => {
  try {
    await removeSection(Number(sectionId))
    
    ElMessage.success('小节已删除')
    deleteSectionDialogVisible.value = false
    
    // 返回课程详情页
    router.push(`/teacher/courses/${courseId}`)
  } catch (error) {
    console.error('删除小节失败:', error)
    ElMessage.error('删除小节失败: ' + (error.message || '未知错误'))
  }
}

// 保存修改
const saveChanges = async () => {
  try {
    // 验证表单数据
    if (!editForm.value.title) {
      ElMessage.warning('小节标题不能为空')
      return
    }
    
    // 转换时长为数字
    // 准备API所需数据格式
    const sectionData = {
      id: Number(editForm.value.id),
      courseId: Number(editForm.value.courseId),
      chapterId: Number(editForm.value.chapterId),
      title: editForm.value.title,
      description: editForm.value.description,
      duration: editForm.value.duration,
      isFree: editForm.value.isFree,
      resourceType: editForm.value.resourceType,
    }
    
    // 调用更新API
    await updateSection(sectionData)
    
    // 更新本地数据
    await fetchSectionDetail()
    
    ElMessage.success('修改已保存')
    isEditing.value = false
  } catch (error) {
    console.error('保存修改失败:', error)
    ElMessage.error('保存修改失败: ' + (error.message || '未知错误'))
  }
}

// 获取文件图标
const getFileIcon = (fileName) => {
  const extension = fileName.split('.').pop()?.toLowerCase()
  
  switch (extension) {
    case 'pdf':
      return h(FileText, { color: '#E74C3C', size: 28 })
    case 'doc':
    case 'docx':
      return h(FileText, { color: '#3498DB', size: 28 })
    case 'ppt':
    case 'pptx':
      return h(FileCog, { color: '#E67E22', size: 28 })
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
      return h(VideoIcon, { color: '#F39C12', size: 28 })
    default:
      return h(FileCode, { color: '#95A5A6', size: 28 })
  }
}

// 打开视频预览
const openVideoPreview = () => {
  videoPreviewVisible.value = true
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 下载附件
const downloadAttachment = (url, originalFileName) => {
  try {
    // 创建下载链接
    const a = document.createElement('a')
    a.href = url
    // 使用原始文件名而不是存储的文件名
    a.download = originalFileName
    a.target = '_blank' // 在新标签页打开，避免跨域问题
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    
    // 提示用户
    ElMessage.success(`正在下载: ${originalFileName}`)
  } catch (error) {
    console.error('下载文件失败:', error)
    ElMessage.error('下载文件失败')
  }
}

// 处理文字稿编辑器创建
const handleCreated = (editor) => {
  editorRef.value = editor
  // 填充已有的文字稿内容
  editor.setHtml(sectionData.value.transcript || '')
}

// 处理文字稿编辑切换
const toggleTranscriptEdit = async () => {
  if (isTranscriptEditing.value) {
    // 如果当前是编辑状态，则保存文字稿
    try {
      // 从编辑器获取HTML内容
      const html = editorRef.value.getHtml()
      
      // 更新本地数据
      sectionData.value.transcript = html

      try {
        // 构建包含transcript的更新数据
        const sectionUpdateData = {
          id: Number(sectionId),
          transcript: html
        }
        // 使用updateSection API更新文字稿
        await updateSection(sectionUpdateData)
        ElMessage.success('文字稿已保存')
      } catch (error) {
        console.error('保存文字稿失败:', error)
        ElMessage.error('保存文字稿失败: ' + (error.message || '未知错误'))
      }
      
      isTranscriptEditing.value = false
    } catch (error) {
      console.error('保存文字稿失败:', error)
      ElMessage.error('保存文字稿失败: ' + (error.message || '未知错误'))
    }
  } else {
    // 如果当前是查看状态，则切换到编辑状态
    isTranscriptEditing.value = true
  }
}

// 处理文字稿导入
const importTranscript = () => {
  transcriptFileInput.value.click()
}

// 处理文字稿文件选择
const handleTranscriptFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 检查文件类型
  const validExtensions = ['.txt', '.doc', '.docx', '.html']
  const fileExtension = '.' + file.name.split('.').pop().toLowerCase()
  if (!validExtensions.some(ext => fileExtension === ext)) {
    ElMessage.error('请上传TXT、DOC、DOCX或HTML格式的文件')
    event.target.value = ''
    return
  }
  
  try {
    // 创建FileReader读取文件内容
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      let content = e.target.result
      
      // 根据文件类型处理内容
      if (fileExtension === '.txt') {
        // 将纯文本中的换行符转换为<br>标签
        content = cleanWordContent(content)
      }
      else if (fileExtension === '.html') {
        // 对HTML内容进行清理
        const tempDiv = document.createElement('div')
        tempDiv.innerHTML = content
        
        // 提取body内容
        const body = tempDiv.querySelector('body')
        content = body ? body.innerHTML : content
        
        // 清理HTML内容
        content = cleanHtmlContent(content)
      }
      else if (['.doc', '.docx'].includes(fileExtension)) {
        // 提示用户Word格式可能会丢失部分格式
        ElMessage.warning('导入Word文件可能会丢失部分格式')
        
        // 清理文本内容，处理多余的换行和空格
        content = cleanWordContent(content)
      }
      
      // 设置到编辑器中
      if (editorRef.value) {
        editorRef.value.setHtml(content)
      }
      
      // 自动切换到编辑模式
      isTranscriptEditing.value = true
      
      ElMessage.success('文件已导入')
    }
    
    reader.onerror = () => {
      ElMessage.error('读取文件失败')
    }
    
    // 以文本格式读取文件
    reader.readAsText(file)
  } catch (error) {
    console.error('导入文件失败:', error)
    ElMessage.error('导入文件失败: ' + (error.message || '未知错误'))
  } finally {
    // 清空文件输入框，允许再次选择相同文件
    event.target.value = ''
  }
}

// 清理Word内容，去除多余换行和空格
const cleanWordContent = (content) => {
  if (!content) return ''
  
  // 1. 替换连续的多个换行为单个换行
  let cleaned = content.replace(/\n{2,}/g, '\n')
  
  // 2. 将换行符转换为段落标签，忽略空行
  const paragraphs = cleaned.split('\n').filter(p => p.trim().length > 0)
  
  // 3. 为每个非空段落创建p标签
  cleaned = paragraphs.map(p => {
    // 移除行首和行尾的空白字符
    const trimmed = p.trim()
    if (trimmed.length === 0) return ''
    return `<p>${trimmed}</p>`
  }).join('')
  
  // 4. 移除HTML中可能存在的多余空标签
  cleaned = cleaned.replace(/<([a-z][a-z0-9]*)[^>]*>\s*<\/\1>/gi, '')
  
  // 5. 对于空内容，提供一个默认段落
  if (!cleaned.trim()) {
    cleaned = '<p></p>'
  }
  
  return cleaned
}

// 清理HTML内容
const cleanHtmlContent = (content) => {
  if (!content) return ''
  
  let cleaned = content
  
  // 1. 移除多余的空行和空白字符
  cleaned = cleaned.replace(/>\s+</g, '><')
  
  // 2. 移除空标签
  cleaned = cleaned.replace(/<([a-z][a-z0-9]*)[^>]*>\s*<\/\1>/gi, '')
  
  // 3. 移除可能导致问题的HTML注释
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '')
  
  // 4. 确保内容不为空
  if (!cleaned.trim()) {
    cleaned = '<p></p>'
  }
  
  return cleaned
}

// 处理导出命令
const handleExportCommand = (command) => {
  switch (command) {
    case 'word':
      exportTranscriptAsWord()
      break
    case 'html':
      exportTranscriptAsHtml()
      break
    case 'text':
      exportTranscriptAsText()
      break
  }
}

// 导出为Word文档
const exportTranscriptAsWord = () => {
  try {
    // 获取文字稿内容
    const content = isTranscriptEditing.value && editorRef.value 
      ? editorRef.value.getHtml() 
      : sectionData.value.transcript
    
    if (!content) {
      ElMessage.warning('没有文字稿内容可导出')
      return
    }
    
    // 封装HTML内容为完整HTML文档
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${sectionData.value.title || '文字稿'}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
            p { margin-bottom: 10px; }
            h1, h2, h3, h4, h5, h6 { margin-top: 20px; margin-bottom: 10px; }
            img { max-width: 100%; }
            ul, ol { padding-left: 20px; margin-bottom: 10px; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>${sectionData.value.title || '文字稿'}</h1>
          ${content}
        </body>
      </html>
    `
    
    // 创建Blob对象，使用msword的MIME类型让Word能打开它
    const blob = new Blob([htmlContent], { type: 'application/msword;charset=utf-8' })
    
    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${sectionData.value.title || '文字稿'}.doc`
    document.body.appendChild(a)
    a.click()
    
    // 清理URL对象
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 100)
    
    ElMessage.success('文字稿已导出为Word文档格式')
  } catch (error) {
    console.error('导出文字稿失败:', error)
    ElMessage.error('导出文字稿失败: ' + (error.message || '未知错误'))
  }
}

// 导出为HTML
const exportTranscriptAsHtml = () => {
  try {
    // 获取文字稿内容
    const content = isTranscriptEditing.value && editorRef.value 
      ? editorRef.value.getHtml() 
      : sectionData.value.transcript
    
    if (!content) {
      ElMessage.warning('没有文字稿内容可导出')
      return
    }
    
    // 封装HTML内容为完整HTML文档
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${sectionData.value.title || '文字稿'}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
            p { margin-bottom: 10px; }
            h1, h2, h3, h4, h5, h6 { margin-top: 20px; margin-bottom: 10px; }
            img { max-width: 100%; }
            ul, ol { padding-left: 20px; margin-bottom: 10px; }
            table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>${sectionData.value.title || '文字稿'}</h1>
          ${content}
        </body>
      </html>
    `
    
    // 创建Blob对象
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
    
    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${sectionData.value.title || '文字稿'}.html`
    document.body.appendChild(a)
    a.click()
    
    // 清理URL对象
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 100)
    
    ElMessage.success('文字稿已导出为HTML格式')
  } catch (error) {
    console.error('导出文字稿失败:', error)
    ElMessage.error('导出文字稿失败: ' + (error.message || '未知错误'))
  }
}

// 导出为纯文本
const exportTranscriptAsText = () => {
  try {
    // 获取文字稿内容(纯文本)
    let content = ''
    
    if (isTranscriptEditing.value && editorRef.value) {
      // 如果在编辑模式，获取编辑器的文本内容
      content = editorRef.value.getText()
    } else if (sectionData.value.transcript) {
      // 否则从HTML中提取文本
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = sectionData.value.transcript
      content = tempDiv.textContent || tempDiv.innerText || ''
    }
    
    if (!content) {
      ElMessage.warning('没有文字稿内容可导出')
      return
    }
    
    // 创建Blob对象
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    
    // 创建下载链接
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${sectionData.value.title || '文字稿'}.txt`
    document.body.appendChild(a)
    a.click()
    
    // 清理URL对象
    setTimeout(() => {
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 100)
    
    ElMessage.success('文字稿已导出为纯文本格式')
  } catch (error) {
    console.error('导出文字稿失败:', error)
    ElMessage.error('导出文字稿失败: ' + (error.message || '未知错误'))
  }
}

// 保持向后兼容
const exportTranscript = exportTranscriptAsWord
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

.video-element {
  width: 100%;
  height: 100%;
  object-fit: cover;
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
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-right: 8px;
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

/* 视频预览对话框样式 */
.video-preview-container {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-preview {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 文字稿编辑样式 */
.editor-container {
  margin-bottom: 20px;
  background-color: #fff;
}

.w-e-text-container {
  height: 400px !important;
}

.w-e-toolbar {
  border-bottom: 1px solid #f0f0f0;
}

/* 富文本编辑器内容样式 */
:deep(.w-e-text-container [data-slate-editor]) {
  padding: 0 16px;
}

:deep(.w-e-text-container [data-slate-editor] p) {
  margin: 16px 0;
  line-height: 1.5;
}

/* 文字稿内容样式优化 */
.transcript-content {
  line-height: 1.6;
}

.transcript-content h1,
.transcript-content h2,
.transcript-content h3,
.transcript-content h4,
.transcript-content h5,
.transcript-content h6 {
  margin-top: 20px;
  margin-bottom: 10px;
  font-weight: 600;
}

.transcript-content p {
  margin-bottom: 16px;
}

.transcript-content ul,
.transcript-content ol {
  padding-left: 24px;
  margin-bottom: 16px;
}

.transcript-content li {
  margin-bottom: 8px;
}

.transcript-content img {
  max-width: 100%;
  border-radius: 4px;
  margin: 16px 0;
}

.transcript-content blockquote {
  border-left: 4px solid #e6e6e6;
  padding-left: 16px;
  margin: 16px 0;
  color: #6b7280;
}

.transcript-content pre {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 16px 0;
}

.transcript-content code {
  background-color: #f8f9fa;
  padding: 2px 4px;
  border-radius: 4px;
  font-family: monospace;
}
</style>