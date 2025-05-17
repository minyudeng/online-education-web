<template>
  <el-container class="materials-container">
    <!-- 课程目录侧边栏 -->
    <el-aside v-if="showSidebar" width="300px" class="course-sidebar">
      <div class="sidebar-header">
        <h3>课程目录</h3>
        <div class="progress-container">
          <el-progress :percentage="course.progress" :stroke-width="6" />
          <span class="progress-text">{{ course.progress }}%</span>
        </div>
      </div>
      
      <el-collapse v-model="activeChapters" class="custom-collapse">
        <el-collapse-item 
          v-for="(chapter, index) in course.chapters" 
          :key="chapter.id" 
          :name="'chapter-' + chapter.id"
        >
          <template #title>
            <div class="chapter-title">
              <div :class="['chapter-index', chapter.completed ? 'completed' : '']">
                <Check v-if="chapter.completed" class="icon-sm" />
                <span v-else>{{ index + 1 }}</span>
              </div>
              <span>{{ chapter.title }}</span>
            </div>
          </template>
          
          <div class="section-list">
            <div 
              v-for="section in chapter.sections" 
              :key="section.id"
              :class="['section-item', section.id === Number(sectionId) ? 'active' : '']"
              @click="changeSection(section.id)"
            >
              <div class="section-left">
                <Check v-if="section.completed" class="icon-sm completed" />
                <ChevronRight v-else class="icon-sm" />
                <span>{{ section.title }}</span>
              </div>
              <div class="section-right">
                <el-tag v-if="section.isFree" size="small" type="info">免费</el-tag>
                <span class="duration">{{ section.duration }}</span>
              </div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-aside>
    
    <!-- 主要内容区域 -->
    <el-main class="main-content">
      <!-- 视频播放器 - 只在有视频URL时显示 -->
      <div v-if="currentSection.videoUrl" class="video-player">
        <div class="video-container">
          <!-- 视频元素 -->
          <video 
            ref="videoRef"
            :src="currentSection.videoUrl" 
            :poster="currentSection.videoUrl + '?x-oss-process=video/snapshot,t_1,f_jpg,w_800,h_450'" 
            class="video-element"
            controls
            preload="metadata"
            @play="isPlaying = true"
            @pause="handleVideoPause"
            @ended="handleVideoEnded"
            @timeupdate="handleTimeUpdate"
          ></video>
          
          <!-- 播放按钮 -->
          <div v-if="!isPlaying" class="play-overlay" @click="togglePlay">
            <el-button 
              :icon="Play" 
              circle 
              class="play-button"
            />
          </div>
        </div>
      </div>
      
      <!-- 课程内容 -->
      <div class="section-content">
        <h2>{{ currentSection.title }}</h2>
        <p class="section-description">{{ currentSection.description }}</p>
        
        <el-divider />
        
        <!-- 附件列表 -->
        <div v-if="currentSection.attachments && currentSection.attachments.length > 0" class="attachments-section">
          <h3>课程资料</h3>
          <div class="attachment-list">
            <div 
              v-for="attachment in currentSection.attachments" 
              :key="attachment.id"
              class="attachment-item"
            >
              <div class="attachment-info">
                <component :is="getFileIcon(attachment.fileName || '')" class="icon" />
                <div class="file-details">
                  <p class="attachment-name" :title="attachment.fileName">{{ truncateFileName(attachment.fileName) }}</p>
                  <p class="attachment-meta">{{ formatAttachmentSize(attachment.fileSize) }}</p>
                </div>
              </div>
              <div class="attachment-actions">
                <el-button type="primary" :icon="Eye" circle @click="openAttachment(attachment.fileUrl)"></el-button>
                <el-button type="primary" :icon="Download" circle @click="downloadAttachment(attachment.fileUrl, attachment.fileName)"></el-button>
              </div>
            </div>
          </div>
        </div>
        
        <el-divider v-if="currentSection.attachments && currentSection.attachments.length > 0" />
        
        <!-- 文字稿 - 只在有文字稿时显示 -->
        <div v-if="currentSection.transcript" class="transcript-section">
          <h3>文字稿</h3>
          <el-scrollbar height="300px" class="transcript-container">
            <div class="transcript-content">
              <div v-html="currentSection.transcript"></div>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import {ref, computed, watch, onMounted, h, onUnmounted} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  Check, ChevronRight, Download, FileText, Eye,
  Pause, Play, Settings, Volume2,
  FileCog, Package, Video as VideoIcon, Image as ImageIcon, Table, FileCode
} from 'lucide-vue-next'
import { getCourse } from "@/api/course"
import { getProgress, saveProgress, markSectionCompleted, calculateCourseProgress } from "@/api/course"
import { ElMessage } from 'element-plus'

// 定义附件类型
interface Attachment {
  id: number;
  courseId: number;
  sectionId: number;
  fileId: number;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
}

interface Section {
  id: number
  title: string
  duration: string
  completed: boolean
  isFree: boolean
  videoUrl: string
  description: string
  transcript: string
  attachments: Attachment[]
}

interface Chapter {
  id: number
  title: string
  completed: boolean
  sections: Section[]
}

interface Course {
  id: number
  title: string
  instructor: string
  progress: number
  currentChapter: number
  currentSectionId: number
  chapters: Chapter[]
  liveStatus: {
    isLive: boolean
    title: string
    startTime: string
    viewers: number
    instructor: string
  }
}

// 路由
const route = useRoute()
const router = useRouter()
const sectionId = ref(Number(route.query.section) || 1)
const courseId = Number(route.params.courseId)

// 课程数据
const course = ref<Course>({
  id: 1,
  title: "",
  instructor: "",
  progress: 0,
  currentChapter: 1,
  currentSectionId: 1,
  chapters: [],
  liveStatus: {
    isLive: false,
    title: "",
    startTime: "",
    viewers: 0,
    instructor: "",
  }
})

// 当前小节
const currentSection = ref<Section>({
  id: 1,
  title: "",
  description: "",
  duration: "00:00",
  videoUrl: "",
  transcript: "",
  completed: false,
  isFree: false,
  attachments: []
})

// 视频元素引用
const videoRef = ref<HTMLVideoElement | null>(null)

// 学习进度相关
const lastSavedTime = ref(0)
const learningProgress = ref({
  id: 0,
  courseId: 0,
  sectionId: 0,
  userId: 0,
  lastPosition: 0,
  progress: 0,
  status: 0,
  updateTime: '',
  createTime: ''
})
const saveProgressInterval = ref<number | null>(null)
const PROGRESS_SAVE_INTERVAL = 10000 // 每10秒保存一次进度

// API请求获取课程数据
const fetchCourse = async () => {
  try {
    const res = await getCourse(courseId)
    
    if (res) {
      const apiData = res
      
      // 检查API返回的数据结构
      if (!apiData.chapters || !Array.isArray(apiData.chapters)) {
        return;
      }

      course.value = {
        id: apiData.id,
        title: apiData.title,
        instructor: apiData.teacherName,
        progress: 0, // API中无此数据，默认为0
        currentChapter: 1,
        currentSectionId: Number(sectionId.value),
        chapters: apiData.chapters.map((chapter: any) => ({
          id: chapter.id,
          title: chapter.title,
          completed: false, // API中无此数据，默认为false
          sections: chapter.sections.map((section: any) => ({
            id: section.id,
            title: section.title,
            duration: formatDurationFromSeconds(section.duration),
            completed: false, // API中无此数据，默认为false
            isFree: section.isFree === 1,
            videoUrl: section.url,
            description: section.description,
            transcript: section.transcript,
            attachments: section.attachments || []
          }))
        })),
        liveStatus: {
          isLive: false, // API中无此数据，默认为false
          title: "",
          startTime: "",
          viewers: 0,
          instructor: apiData.teacherName
        }
      }
      
      // 更新当前小节
      updateCurrentSection()
      
      // 更新父组件课程信息
      updateCourseInfoToParent()
    }
  } catch (error) {
    console.error('获取课程数据失败:', error)
  }
}

// 格式化秒数为时分秒格式
const formatDurationFromSeconds = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 更新当前小节
const updateCurrentSection = () => {
  const currentSectionId = sectionId.value
  
  // 查找匹配的小节
  let found = false;
  for (const chapter of course.value.chapters) {
    const section = chapter.sections.find(s => Number(s.id) === Number(currentSectionId))
    if (section) {
      currentSection.value = section
      found = true
      break
    }
  }
  
  // 如果没找到匹配的小节，就使用第一个小节
  if (!found) {
    
    // 如果章节或小节为空，发出警告
    if (course.value.chapters.length === 0) {
      console.warn("课程没有任何章节!");
      return;
    }
    
    if (course.value.chapters[0].sections.length === 0) {
      console.warn("第一章没有任何小节!");
      return;
    }
    
    // 使用第一章第一节
    currentSection.value = course.value.chapters[0].sections[0];
    
    // 更新URL以反映当前小节
    router.push({
      query: { ...route.query, section: currentSection.value.id }
    });
  }
}

// 接收父组件传递的props
const props = defineProps({
  showSidebar: {
    type: Boolean,
    default: true
  }
})

// 事件
const emit = defineEmits(['toggle-sidebar', 'update-course-info'])

// 章节折叠状态
const activeChapters = ref(['chapter-2'])

// 播放状态
const isPlaying = ref(false)
const currentTime = ref(0)
const volume = ref(80)

// 计算属性
const totalDuration = computed(() => {
  if (!currentSection.value?.duration) return 0
  return parseTime(currentSection.value.duration)
})

const currentChapterIndex = computed(() => {
  const chapter = course.value.chapters.find(ch => 
    ch.sections.some(section => section.id === currentSection.value.id)
  )
  return chapter ? course.value.chapters.indexOf(chapter) + 1 : 1
})

const currentSectionIndex = computed(() => {
  const chapter = course.value.chapters.find(ch => 
    ch.sections.some(section => section.id === currentSection.value.id)
  )
  if (!chapter) return 1
  const section = chapter.sections.find(s => s.id === currentSection.value.id)
  return section ? chapter.sections.indexOf(section) + 1 : 1
})

// 方法
const togglePlay = () => {
  if (!videoRef.value || !currentSection.value?.videoUrl) return;
  
  if (isPlaying.value) {
    videoRef.value.pause();
  } else {
    videoRef.value.play().catch(error => {
      console.error('视频播放失败:', error);
      ElMessage.error('视频播放失败，请检查网络或视频格式');
    });
  }
  
  isPlaying.value = !isPlaying.value;
}

const toggleSidebar = () => {
  emit('toggle-sidebar')
}

const changeSection = async (id: number) => {
  // 先保存当前小节的进度
  if (videoRef.value && sectionId.value !== id) {
    await saveUserProgress(true);
  }
  
  // 切换到新小节
  router.push({
    query: { ...route.query, section: id }
  });
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const parseTime = (timeStr: string) => {
  const [mins, secs] = timeStr.split(':').map(Number)
  return mins * 60 + secs
}

const seekVideo = (value: number) => {
  currentTime.value = value
}

// 处理视频时间更新
const handleTimeUpdate = (event: Event) => {
  if (!videoRef.value) return;
  currentTime.value = videoRef.value.currentTime;
}

// 视频结束处理
const handleVideoEnded = () => {
  isPlaying.value = false;
  markComplete();
  saveUserProgress(true);
}

// 视频暂停事件处理
const handleVideoPause = () => {
  isPlaying.value = false;
  // 只有当视频时长大于0且已经播放了一段时间才保存进度
  if (videoRef.value && videoRef.value.currentTime > 0) {
    saveUserProgress(true); // 暂停时立即保存进度
  }
}

// 开始定时保存进度
const startProgressSaveInterval = () => {
  // 清除可能存在的旧定时器
  if (saveProgressInterval.value) {
    clearInterval(saveProgressInterval.value);
  }
  
  // 设置新的定时器，定期保存进度
  saveProgressInterval.value = window.setInterval(() => {
    if (isPlaying.value) {
      saveUserProgress();
    }
  }, PROGRESS_SAVE_INTERVAL);
}

// 停止定时保存进度
const stopProgressSaveInterval = () => {
  if (saveProgressInterval.value) {
    clearInterval(saveProgressInterval.value);
    saveProgressInterval.value = null;
  }
}

// 更新课程信息函数
const updateCourseInfoToParent = () => {
  emit('update-course-info', {
    title: course.value.title,
    teacherName: course.value.instructor,
    currentChapter: currentChapterIndex.value,
    currentSection: currentSectionIndex.value,
    isLive: course.value.liveStatus.isLive
  })
}

// 监听当前小节变化，更新父组件
watch(currentSection, () => {
  updateCourseInfoToParent()
}, { deep: true })

// 监听章节和小节索引变化，更新父组件
watch([currentChapterIndex, currentSectionIndex], () => {
  updateCourseInfoToParent()
})

// 监听路由参数变化，更新当前小节并通知父组件
watch(() => route.query.section, async (newValue) => {
  if (newValue) {
    const sectionIdValue = Number(newValue)
    
    // 如果小节ID变化了
    if (sectionId.value !== sectionIdValue) {
      console.log("路由参数变化，新的小节ID:", sectionIdValue);
      
      // 在更新当前小节前先保存当前进度
      if (videoRef.value && currentSection.value.id !== sectionIdValue) {
        await saveUserProgress(true);
      }
      
      // 更新小节ID
      sectionId.value = sectionIdValue
      
      // 查找并更新当前小节
      let found = false
      for (const chapter of course.value.chapters) {
        const section = chapter.sections.find(s => Number(s.id) === Number(sectionIdValue))
        if (section) {
          currentSection.value = section
          found = true
          break
        }
      }
      
      if (!found) {
        console.warn(`未找到ID为${sectionIdValue}的小节，可能是因为课程数据还未加载`)
      } else {
        // 加载新小节的学习进度（延迟一点确保DOM更新）
        setTimeout(async () => {
          await loadLearningProgress();
        }, 100);
      }
    }
  } else {
    console.log("路由参数中没有section，将使用默认小节");
    // 没有小节参数时，默认选择第一章第一节
    if (course.value.chapters.length > 0 && course.value.chapters[0].sections.length > 0) {
      const firstSection = course.value.chapters[0].sections[0];
      currentSection.value = firstSection;
      sectionId.value = firstSection.id;
      
      // 更新URL以反映当前小节
      router.push({
        query: { ...route.query, section: firstSection.id }
      });
      
      // 加载小节的学习进度
      setTimeout(async () => {
        await loadLearningProgress();
      }, 100);
    }
  }
}, { immediate: true })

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

// 格式化文件大小
const formatAttachmentSize = (bytes: number) => {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 下载附件
const downloadAttachment = (url: string, originalFileName: string) => {
  try {
    // 创建下载链接
    const a = document.createElement('a')
    a.href = url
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

// 截断文件名
const truncateFileName = (fileName: string): string => {
  // 不再截断文件名，直接返回原始文件名
  return fileName || '';
}

// 打开附件
const openAttachment = (url: string) => {
  window.open(url, '_blank')
}

// 加载学习进度
const loadLearningProgress = async () => {
  if (!courseId || !sectionId.value) return
  
  try {
    const res = await getProgress(courseId, sectionId.value)
    if (res) {
      learningProgress.value = res
      
      // 如果有视频并且有保存的进度，从保存的位置开始播放
      if (videoRef.value && learningProgress.value.lastPosition > 0) {
        // 确保视频已加载元数据后再设置播放位置
        if (videoRef.value.readyState >= 1) {
          videoRef.value.currentTime = learningProgress.value.lastPosition
          lastSavedTime.value = learningProgress.value.lastPosition
          console.log(`已从上次位置(${learningProgress.value.lastPosition}秒)继续播放`)
        } else {
          // 如果视频还未加载元数据，等待加载完成后设置
          videoRef.value.addEventListener('loadedmetadata', () => {
            if (videoRef.value) {
              videoRef.value.currentTime = learningProgress.value.lastPosition
              lastSavedTime.value = learningProgress.value.lastPosition
              console.log(`已从上次位置(${learningProgress.value.lastPosition}秒)继续播放`)
            }
          }, { once: true })
        }
      }
      
      // 更新当前小节的完成状态
      if (learningProgress.value.status === 2) { // 状态为2表示已完成
        updateSectionCompletedStatus(sectionId.value, true)
      }
    }
  } catch (error) {
    console.error('加载学习进度失败:', error)
  }
}

// 保存学习进度
const saveUserProgress = async (force = false) => {
  if (!videoRef.value || !courseId || !sectionId.value) return
  
  const currentVideoTime = videoRef.value.currentTime
  const totalDurationValue = videoRef.value.duration || 0
  
  // 如果强制保存或当前时间与上次保存时间相差超过5秒
  if (force || Math.abs(currentVideoTime - lastSavedTime.value) > 5) {
    try {
      // 计算进度百分比（0-100）
      const progressPercent = Math.floor((currentVideoTime / totalDurationValue) * 100)
      
      // 确定状态：0-未开始，1-学习中，2-已完成
      let status = 1 // 默认为学习中
      if (currentVideoTime <= 0) {
        status = 0 // 未开始
      } else if (progressPercent >= 90) {
        status = 2 // 已完成
      }
      
      const progressData = {
        courseId: courseId,
        sectionId: sectionId.value,
        lastPosition: Math.floor(currentVideoTime), // 转换为整数秒
        progress: progressPercent,
        status: status
      }
      
      const res = await saveProgress(progressData)
      if (res) {
        lastSavedTime.value = currentVideoTime
        
        // 仅在强制保存时显示提示（如暂停或切换小节时）
        if (force) {
          ElMessage({
            message: '学习进度已保存',
            type: 'success',
            duration: 2000
          })
        }
        
        console.log(`保存进度成功: ${currentVideoTime}秒，进度: ${progressPercent}%`)
      }
      
      // 如果视频播放超过90%，标记为已完成
      if (progressPercent >= 90) {
        markComplete()
      }
    } catch (error) {
      console.error('保存学习进度失败:', error)
      ElMessage.error('保存学习进度失败')
    }
  }
}

// 标记小节为已完成
const markComplete = async () => {
  if (!courseId || !sectionId.value) return
  
  try {
    // 判断该小节是否已标记为完成
    const section = findSectionById(sectionId.value)
    if (section && !section.completed) {
      const res = await markSectionCompleted(courseId, sectionId.value)
      if (res) {
        updateSectionCompletedStatus(sectionId.value, true)
        updateCourseProgress()
        
        // 更新本地进度状态
        learningProgress.value.status = 2 // 已完成
        
        ElMessage({
          message: '小节学习完成！',
          type: 'success',
          duration: 2000
        })
      }
    }
  } catch (error) {
    console.error('标记小节完成失败:', error)
  }
}

// 更新小节完成状态
const updateSectionCompletedStatus = (id: number, completed: boolean) => {
  for (const chapter of course.value.chapters) {
    const section = chapter.sections.find(s => s.id === id)
    if (section) {
      section.completed = completed
      break
    }
  }
}

// 查找小节
const findSectionById = (id: number) => {
  for (const chapter of course.value.chapters) {
    const section = chapter.sections.find(s => s.id === id)
    if (section) {
      return section
    }
  }
  return null
}

// 更新整体课程进度
const updateCourseProgress = async () => {
  try {
    const res = await calculateCourseProgress(courseId)
    if (res !== undefined) {
      course.value.progress = res
    }
  } catch (error) {
    console.error('计算课程进度失败:', error)
  }
}

onMounted(()=>{
  fetchCourse().then(async () => {
    // 课程加载完成后，如果URL中没有section参数，则默认选择第一章第一节
    if (!route.query.section && course.value.chapters.length > 0 && course.value.chapters[0].sections.length > 0) {
      const firstSection = course.value.chapters[0].sections[0];
      currentSection.value = firstSection;
      sectionId.value = firstSection.id;
      
      // 更新URL以反映当前小节
      router.push({
        query: { ...route.query, section: firstSection.id }
      });
    }
    
    // 加载学习进度
    await loadLearningProgress();
    
    // 开始定时保存进度
    startProgressSaveInterval();
  });
})

// 组件卸载时保存进度并清除定时器
onUnmounted(() => {
  saveUserProgress(true);
  stopProgressSaveInterval();
})

</script>

<style scoped lang="scss">
.materials-container {
  height: 100%;
  display: flex;
  background-color: #f5f7fa;
}

.course-sidebar {
  border-right: 1px solid var(--el-border-color-light);
  background-color: #fff;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--el-border-color-light);
  background-color: var(--el-color-primary-light-9);
  position: sticky;
  top: 0;
  z-index: 10;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 14px;
  color: var(--el-color-primary-dark-2);
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 5px;
}

.progress-text {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.custom-collapse {
  --el-collapse-header-height: auto;
  border: none;
  
  :deep(.el-collapse-item__header) {
    padding: 14px 18px;
    font-weight: 600;
    border-bottom: 1px solid var(--el-border-color-lighter);
    transition: all 0.2s ease;
    
    &:hover {
      background-color: var(--el-color-primary-light-9);
    }
  }
  
  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
    background-color: #fafbfc;
  }
}

.chapter-title {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 0;
}

.chapter-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #f0f2f5;
  border: 1px solid var(--el-border-color);
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-regular);
  transition: all 0.3s ease;
}

.chapter-index.completed {
  background-color: var(--el-color-success);
  border-color: var(--el-color-success);
  color: white;
  box-shadow: 0 2px 6px rgba(0, 128, 0, 0.2);
}

.section-list {
  padding: 6px 0 10px 38px;
}

.section-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-radius: 6px;
  cursor: pointer;
  margin: 6px 16px 6px 0;
  font-size: 14px;
  transition: all 0.2s ease;
}

.section-item:hover {
  background-color: var(--el-color-primary-light-9);
  transform: translateX(4px);
}

.section-item.active {
  background-color: var(--el-color-primary-light-8);
  color: var(--el-color-primary-dark-2);
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-left {
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  flex: 1;
}

.section-left span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.section-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.completed {
  color: var(--el-color-success);
}

.duration {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background-color: #f5f7fa;
  padding: 2px 6px;
  border-radius: 10px;
}

.main-content {
  padding: 30px;
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.icon {
  flex-shrink: 0;
}

.icon-sm {
  width: 16px;
  height: 16px;
}

.video-player {
  margin-bottom: 40px;
}

.video-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.video-element {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.play-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: rgba(0, 0, 0, 0.35);
  z-index: 10;
  backdrop-filter: blur(2px);
}

.play-button {
  width: 70px;
  height: 70px;
  background-color: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.5);
  color: white;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
}

.play-button:hover {
  transform: scale(1.1);
  background-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
}

.video-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85), transparent);
  padding: 18px;
  transition: opacity 0.3s;
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.time-display {
  font-size: 13px;
  color: white;
  min-width: 85px;
  text-align: right;
}

.controls-buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.left-controls, .right-controls {
  display: flex;
  align-items: center;
  gap: 18px;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100px;
  color: white;
}

.volume-slider {
  width: 70px;
}

.section-content {
  max-width: 100%;
}

.section-content h2 {
  font-size: 28px;
  margin-bottom: 16px;
  color: var(--el-color-primary-dark-2);
  font-weight: 600;
  position: relative;
  padding-bottom: 10px;
  
  &:after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 60px;
    height: 3px;
    background-color: var(--el-color-primary);
    border-radius: 3px;
  }
}

.section-description {
  color: var(--el-text-color-secondary);
  margin-bottom: 25px;
  font-size: 15px;
  line-height: 1.6;
}

.attachments-section, .transcript-section {
  margin-top: 30px;
  margin-bottom: 30px;
  background-color: #f9fafc;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.attachments-section h3, .transcript-section h3 {
  font-size: 20px;
  margin-bottom: 18px;
  color: var(--el-color-primary-dark-2);
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  
  &:before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 18px;
    background-color: var(--el-color-primary);
    border-radius: 2px;
  }
}

.attachment-list {
  margin-top: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 3px 15px rgba(0, 0, 0, 0.04);
  max-width: 100%;
  background-color: #fff;
}

.attachment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  transition: all 0.2s ease;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:hover {
    background-color: var(--el-color-primary-light-9);
    transform: translateY(-2px);
  }
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 16px;
  overflow: hidden;
  max-width: calc(100% - 60px);
  width: 100%;
}

.file-details {
  overflow: hidden;
  width: 100%;
  max-width: 400px;
}

.attachment-name {
  font-weight: 600;
  margin: 0;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.attachment-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin: 0;
  margin-top: 6px;
  display: flex;
  align-items: center;
  
  &:before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: var(--el-color-info-light-5);
    margin-right: 6px;
  }
}

.attachment-actions {
  display: flex;
  gap: 12px;
}

.transcript-container {
  border: 1px solid var(--el-border-color-light);
  border-radius: 10px;
  padding: 20px;
  background-color: #fff;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.03);
}

.transcript-content {
  margin-bottom: 16px;
  line-height: 1.7;
}

/* 添加样式使HTML内容正确显示 */
.transcript-content :deep(h1) {
  font-size: 1.6em;
  margin: 1em 0 0.5em;
  font-weight: 600;
  color: var(--el-color-primary-dark-2);
}

.transcript-content :deep(h2) {
  font-size: 1.4em;
  margin: 0.8em 0 0.5em;
  font-weight: 600;
  color: var(--el-color-primary-dark-1);
}

.transcript-content :deep(h3) {
  font-size: 1.2em;
  margin: 0.8em 0 0.5em;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.transcript-content :deep(p) {
  margin-bottom: 1.2em;
  line-height: 1.7;
}

.transcript-content :deep(ul), 
.transcript-content :deep(ol) {
  padding-left: 1.8em;
  margin-bottom: 1.2em;
}

.transcript-content :deep(li) {
  margin-bottom: 0.8em;
  line-height: 1.6;
}

.transcript-content :deep(em) {
  font-style: italic;
  color: var(--el-color-info-dark-2);
}

.transcript-content :deep(strong) {
  font-weight: 600;
  color: var(--el-color-primary-dark-2);
}

.transcript-content :deep(u) {
  text-decoration: underline;
  text-decoration-color: var(--el-color-primary-light-5);
  text-decoration-thickness: 2px;
}

.transcript-content :deep(blockquote) {
  border-left: 4px solid var(--el-color-primary-light-5);
  padding: 0.8em 1.2em;
  margin: 1.5em 0;
  background-color: var(--el-fill-color-lighter);
  border-radius: 0 6px 6px 0;
  font-style: italic;
  color: var(--el-text-color-secondary);
}

.transcript-content :deep(code) {
  font-family: 'Courier New', monospace;
  background-color: var(--el-fill-color-light);
  padding: 0.2em 0.5em;
  border-radius: 4px;
  font-size: 0.9em;
  color: var(--el-color-danger);
}

.transcript-content :deep(pre) {
  background-color: #282c34;
  padding: 1.2em;
  border-radius: 8px;
  overflow-x: auto;
  margin: 1.2em 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.transcript-content :deep(pre code) {
  background-color: transparent;
  color: #abb2bf;
  padding: 0;
}

:deep(.el-slider__runway) {
  background-color: rgba(255, 255, 255, 0.3);
}
:deep(.el-slider__bar) {
  background-color: var(--el-color-primary);
}
:deep(.el-slider__button) {
  border-color: var(--el-color-primary);
}

:deep(.el-tag) {
  font-weight: 600;
}

:deep(.el-button) {
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
}

:deep(.el-divider) {
  margin: 30px 0;
}

/* 适配移动设备 */
@media (max-width: 768px) {
  .course-sidebar {
    width: 260px !important;
  }
  
  .main-content {
    padding: 20px;
  }
  
  .attachments-section, .transcript-section {
    padding: 20px;
  }
  
  .section-content h2 {
    font-size: 22px;
  }
}
</style> 