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
      <!-- 视频播放器 -->
      <div class="video-player">
        <div class="video-container" :class="{ 'playing': isPlaying }">
          <img :src="currentSection.videoUrl || '/placeholder.jpg'" alt="视频封面" class="video-placeholder" />
          
          <!-- 弹幕容器 -->
          <div class="danmu-container">
            <div 
              v-for="danmu in visibleDanmu" 
              :key="danmu.id" 
              :style="{ top: danmu.position + '%' }"
              class="danmu-item"
            >
              {{ danmu.user }}: {{ danmu.message }}
            </div>
          </div>
          
          <!-- 播放按钮 -->
          <div class="play-overlay" @click="togglePlayPause">
            <el-button 
              :icon="isPlaying ? Pause : Play" 
              circle 
              class="play-button"
            />
          </div>
          
          <!-- 视频控制栏 -->
          <div class="video-controls">
            <div class="progress-bar">
              <el-slider 
                v-model="currentTime" 
                :max="totalDuration" 
                :format-tooltip="formatTime"
                @input="seekVideo"
              />
              <span class="time-display">{{ formatTime(currentTime) }} / {{ currentSection.duration }}</span>
            </div>
            
            <div class="controls-buttons">
              <div class="left-controls">
                <el-button :icon="isPlaying ? Pause : Play" circle plain size="small" @click="togglePlayPause" />
                
                <div class="volume-control">
                  <Volume2 class="icon-sm" />
                  <el-slider 
                    v-model="volume" 
                    :max="100" 
                    :min="0"
                    class="volume-slider" 
                  />
                </div>
              </div>
              
              <div class="right-controls">
                <el-tooltip content="视频设置">
                  <el-button :icon="Settings" circle plain size="small" />
                </el-tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 课程内容 -->
      <div class="section-content">
        <h2>{{ currentSection.title }}</h2>
        <p class="section-description">{{ currentSection.description }}</p>
        
        <div class="action-buttons">
          <el-button :icon="Download">下载课程资料</el-button>
          <el-button :icon="FileText">查看文字稿</el-button>
        </div>
        
        <el-divider />
        
        <!-- 附件列表 -->
        <div class="attachments-section">
          <h3>课程资料</h3>
          <div class="attachment-list">
            <div 
              v-for="attachment in currentSection.attachments" 
              :key="attachment.id"
              class="attachment-item"
            >
              <div class="attachment-info">
                <FileText class="icon" />
                <div>
                  <p class="attachment-name">{{ attachment.name }}</p>
                  <p class="attachment-meta">{{ attachment.size }}</p>
                </div>
              </div>
              <el-button :icon="Download" circle plain></el-button>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <!-- 文字稿 -->
        <div class="transcript-section">
          <h3>文字稿</h3>
          <el-scrollbar height="300px" class="transcript-container">
            <div v-if="currentSection.transcript" class="transcript-content">
              <p v-for="(paragraph, index) in transcriptParagraphs" :key="index">
                {{ paragraph }}
              </p>
            </div>
            <div v-else class="transcript-content">
              <p>文字稿内容不可用</p>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  Check, ChevronRight, Download, FileText,
  Pause, Play, Settings, Volume2 
} from 'lucide-vue-next'

// 类型定义
interface Attachment {
  id: number
  name: string
  size: string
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

interface Danmu {
  id: number
  user: string
  message: string
  time: number
  position: number
}

// 接收父组件传递的props
const props = defineProps<{
  course: Course
  currentSection: Section
  showSidebar: boolean
}>()

// 事件
const emit = defineEmits(['toggle-sidebar'])

// 路由
const route = useRoute()
const router = useRouter()
const sectionId = ref(Number(route.query.section) || 5)

// 章节折叠状态
const activeChapters = ref(['chapter-2'])

// 播放状态
const isPlaying = ref(false)
const currentTime = ref(0)
const volume = ref(80)
const danmuMessage = ref('')
const danmuMessages = ref<Danmu[]>([
  { id: 1, user: "学生1", message: "老师好！", time: 5, position: 20 },
  { id: 2, user: "学生2", message: "这个知识点很重要", time: 8, position: 50 },
  { id: 3, user: "学生3", message: "请问可以再讲一遍吗？", time: 15, position: 30 },
  { id: 4, user: "学生4", message: "明白了，谢谢老师", time: 20, position: 70 },
])
const visibleDanmu = ref<Danmu[]>([])

// 计算属性
const totalDuration = computed(() => {
  if (!props.currentSection?.duration) return 0
  return parseTime(props.currentSection.duration)
})

const transcriptParagraphs = computed(() => {
  if (!props.currentSection?.transcript) return []
  return props.currentSection.transcript.split('\n\n').filter((p: string) => p.trim())
})

// 方法
const togglePlayPause = () => {
  isPlaying.value = !isPlaying.value
}

const toggleSidebar = () => {
  emit('toggle-sidebar')
}

const changeSection = (id: number) => {
  router.push({
    query: { ...route.query, section: id }
  })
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

// 视频播放监听
let videoInterval: number | null = null

watch(isPlaying, (newValue) => {
  if (newValue) {
    videoInterval = window.setInterval(() => {
      currentTime.value += 1
      if (currentTime.value >= totalDuration.value) {
        isPlaying.value = false
        currentTime.value = totalDuration.value
      }
      
      // 模拟弹幕出现
      const nearbyDanmu = danmuMessages.value.filter(
        (msg) => Math.abs(msg.time - currentTime.value) < 2 && 
        !visibleDanmu.value.some((d) => d.id === msg.id)
      )

      if (nearbyDanmu.length > 0) {
        const newVisibleDanmu = nearbyDanmu.map((msg) => ({
          ...msg,
          position: Math.floor(Math.random() * 80) + 10,
        }))

        visibleDanmu.value = [...visibleDanmu.value, ...newVisibleDanmu]

        // 动画结束后移除
        newVisibleDanmu.forEach((danmu) => {
          setTimeout(() => {
            visibleDanmu.value = visibleDanmu.value.filter((d) => d.id !== danmu.id)
          }, 8000)
        })
      }
    }, 1000)
  } else if (videoInterval) {
    clearInterval(videoInterval)
    videoInterval = null
  }
})

// 监听路由变化更新章节
watch(() => route.query.section, (newValue) => {
  if (newValue) {
    sectionId.value = Number(newValue)
  }
})

// 模拟数据 - TODO: 替换为API调用
const course = ref({
  id: 1,
  title: "Python 数据分析入门",
  instructor: "王老师",
  progress: 75,
  currentChapter: 2,
  currentSectionId: 5,
  chapters: [
    {
      id: 1,
      title: "Python基础入门",
      completed: true,
      sections: [
        {
          id: 1,
          title: "Python环境搭建",
          duration: "15:00",
          completed: true,
          isFree: true,
          videoUrl: "/videos/python-env.mp4",
          description: "介绍Python开发环境的搭建，包括Python解释器安装、IDE选择等。",
          transcript: "欢迎来到Python环境搭建课程。\n\n首先，我们需要安装Python解释器。\n\n接下来，我们将学习如何选择合适的IDE。",
          attachments: [
            {
              id: 1,
              name: "Python安装指南.pdf",
              size: "2.5MB"
            },
            {
              id: 2,
              name: "常用IDE对比.xlsx",
              size: "1.2MB"
            }
          ]
        },
        {
          id: 2,
          title: "Python基础语法",
          duration: "25:00",
          completed: true,
          isFree: false,
          videoUrl: "/videos/python-basic.mp4",
          description: "学习Python的基本语法，包括变量、数据类型、运算符等。",
          transcript: "本节课我们将学习Python的基础语法。\n\n首先介绍变量的概念和使用方法。\n\n然后学习Python的基本数据类型。",
          attachments: [
            {
              id: 3,
              name: "Python语法速查表.pdf",
              size: "1.8MB"
            }
          ]
        }
      ]
    },
    {
      id: 2,
      title: "数据分析基础",
      completed: false,
      sections: [
        {
          id: 3,
          title: "NumPy基础",
          duration: "30:00",
          completed: true,
          isFree: false,
          videoUrl: "/videos/numpy-basic.mp4",
          description: "学习NumPy库的基础知识，包括数组创建、索引和基本运算。",
          transcript: "NumPy是Python数据分析的基础库。\n\n本节课我们将学习如何创建和操作NumPy数组。",
          attachments: [
            {
              id: 4,
              name: "NumPy练习代码.py",
              size: "3.2MB"
            }
          ]
        },
        {
          id: 4,
          title: "Pandas入门",
          duration: "35:00",
          completed: true,
          isFree: false,
          videoUrl: "/videos/pandas-intro.mp4",
          description: "介绍Pandas库的基本概念和使用方法，包括Series和DataFrame。",
          transcript: "Pandas是Python中最强大的数据分析工具之一。\n\n我们将学习如何使用Series和DataFrame处理数据。",
          attachments: [
            {
              id: 5,
              name: "Pandas示例数据.csv",
              size: "4.5MB"
            }
          ]
        },
        {
          id: 5,
          title: "数据清洗与预处理",
          duration: "40:00",
          completed: false,
          isFree: false,
          videoUrl: "/videos/data-cleaning.mp4",
          description: "学习数据清洗和预处理的基本方法，包括处理缺失值、异常值等。",
          transcript: "数据清洗是数据分析的重要环节。\n\n本节课将学习如何处理数据中的各种问题。",
          attachments: [
            {
              id: 6,
              name: "数据清洗指南.pdf",
              size: "2.8MB"
            }
          ]
        }
      ]
    },
    {
      id: 3,
      title: "数据可视化",
      completed: false,
      sections: [
        {
          id: 6,
          title: "Matplotlib基础",
          duration: "25:00",
          completed: false,
          isFree: false,
          videoUrl: "/videos/matplotlib-basic.mp4",
          description: "学习使用Matplotlib创建基本的数据可视化图表。",
          transcript: "Matplotlib是Python最基础的可视化库。\n\n我们将学习如何创建各种类型的图表。",
          attachments: [
            {
              id: 7,
              name: "Matplotlib示例代码.py",
              size: "1.5MB"
            }
          ]
        },
        {
          id: 7,
          title: "Seaborn进阶",
          duration: "30:00",
          completed: false,
          isFree: false,
          videoUrl: "/videos/seaborn-advanced.mp4",
          description: "深入学习Seaborn库，创建更美观的统计图表。",
          transcript: "Seaborn提供了更高级的统计可视化功能。\n\n本节课将学习如何创建专业的统计图表。",
          attachments: [
            {
              id: 8,
              name: "Seaborn样式指南.pdf",
              size: "2.1MB"
            }
          ]
        }
      ]
    }
  ],
  liveStatus: {
    isLive: true,
    title: "Python数据可视化实战",
    startTime: "2023-11-18 19:00",
    viewers: 128,
    instructor: "王老师",
  }
})

// 当前章节 - TODO: 替换为API调用
const currentSection = ref({
  id: 5,
  title: "数据清洗与预处理",
  description: "学习数据清洗和预处理的基本方法，包括处理缺失值、异常值等。",
  duration: "40:00",
  videoUrl: "/videos/data-cleaning.mp4",
  transcript: "数据清洗是数据分析的重要环节。\n\n本节课将学习如何处理数据中的各种问题。",
  attachments: [
    {
      id: 6,
      name: "数据清洗指南.pdf",
      size: "2.8MB"
    }
  ]
})
</script>

<style scoped>
.materials-container {
  height: 100%;
  display: flex;
}

.course-sidebar {
  border-right: 1px solid var(--el-border-color);
  background-color: var(--el-fill-color-light);
  overflow-y: auto;
}

.sidebar-header {
  padding: 15px;
  border-bottom: 1px solid var(--el-border-color);
  background-color: var(--el-bg-color);
  position: sticky;
  top: 0;
  z-index: 10;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 16px;
  margin-bottom: 12px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-text {
  font-size: 12px;
  font-weight: 500;
}

.custom-collapse {
  --el-collapse-header-height: auto;
}

.chapter-title {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 0;
}

.chapter-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: transparent;
  border: 1px solid var(--el-text-color-secondary);
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.chapter-index.completed {
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  color: white;
}

.section-list {
  padding-left: 30px;
}

.section-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 2px;
  font-size: 14px;
}

.section-item:hover {
  background-color: var(--el-fill-color);
}

.section-item.active {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-weight: 500;
}

.section-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.completed {
  color: var(--el-color-success);
}

.duration {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.main-content {
  padding: 20px;
  padding-top: 30px;
  max-width: 1000px;
  margin: 0 auto;
  width: 100%;
}

.icon {
  width: 16px;
  height: 16px;
}

.icon-sm {
  width: 14px;
  height: 14px;
}

.video-player {
  margin-bottom: 30px;
}

.video-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.video-placeholder {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.danmu-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.danmu-item {
  position: absolute;
  white-space: nowrap;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  padding: 2px 6px;
  right: -100%;
  background-color: transparent;
  animation: danmu 8s linear forwards;
}

@keyframes danmu {
  from {
    right: -100%;
  }
  to {
    right: 100%;
  }
}

.play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.play-button {
  width: 64px;
  height: 64px;
  font-size: 24px;
  background-color: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.video-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  padding: 15px;
  transition: opacity 0.3s;
}

.video-container:not(:hover) .video-controls {
  opacity: 0;
}

.video-container.playing:not(:hover) .play-overlay {
  opacity: 0;
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.time-display {
  font-size: 12px;
  color: white;
  min-width: 80px;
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
  gap: 15px;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100px;
  color: white;
}

.volume-slider {
  width: 60px;
}

.section-content {
  max-width: 100%;
}

.section-content h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.section-description {
  color: var(--el-text-color-secondary);
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.attachments-section, .transcript-section {
  margin-top: 20px;
  margin-bottom: 20px;
}

.attachments-section h3, .transcript-section h3 {
  font-size: 18px;
  margin-bottom: 15px;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.attachment-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  border-radius: 8px;
  border: 1px solid var(--el-border-color);
  background-color: var(--el-bg-color);
}

.attachment-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.attachment-name {
  font-weight: 500;
  margin: 0;
}

.attachment-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin: 0;
  margin-top: 2px;
}

.transcript-container {
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  padding: 15px;
  background-color: var(--el-bg-color);
}

.transcript-content p {
  margin-bottom: 12px;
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
</style> 