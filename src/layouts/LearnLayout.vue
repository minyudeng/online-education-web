<template>
  <div class="learn-layout">
    <!-- 课程标题栏 -->
    <el-header class="course-header">
      <div class="left">
        <el-button @click="goBack" :icon="ArrowLeft" circle plain />
        <div class="course-info">
          <h1>{{ course.title }}</h1>
          <div class="course-meta">
            <span>{{ course.instructor }}</span>
            <span class="separator">•</span>
            <span>第 {{ course.currentChapter }} 章，第 {{ sectionId }} 节</span>
          </div>
        </div>
      </div>
      <div class="right" v-if="activeTab === 'materials'">
        <el-button @click="toggleSidebar" :icon="showSidebar ? ChevronLeft : ChevronRight" circle plain />
      </div>
    </el-header>
    
    <!-- 标签页导航 -->
    <div class="tabs-container">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane name="materials">
          <template #label>
            <div class="tab-label">
              <BookOpen class="icon" />
              <span>课件</span>
            </div>
          </template>
        </el-tab-pane>
        
        <el-tab-pane name="assignments">
          <template #label>
            <div class="tab-label">
              <FileText class="icon" />
              <span>测试与作业</span>
            </div>
          </template>
        </el-tab-pane>
        
        <el-tab-pane name="discussion">
          <template #label>
            <div class="tab-label">
              <MessageSquare class="icon" />
              <span>课程讨论区</span>
            </div>
          </template>
        </el-tab-pane>
        
        <el-tab-pane name="live">
          <template #label>
            <div class="tab-label">
              <Radio class="icon" />
              <span>课程直播间</span>
              <el-tag v-if="course.liveStatus.isLive" type="danger" size="small" effect="dark">直播中</el-tag>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 主要内容区域 -->
    <div class="content-container">
      <router-view 
        :course="course" 
        :current-section="currentSection" 
        :show-sidebar="showSidebar"
        @toggle-sidebar="toggleSidebar"
      />
    </div>
    
    <!-- 页脚导航 -->
    <el-footer v-if="activeTab === 'materials'" class="course-footer">
      <el-button @click="goPrevSection" :icon="ArrowLeft">
        上一节
      </el-button>
      <el-button @click="goNextSection" type="primary">
        下一节
        <el-icon class="el-icon--right"><ArrowRight /></el-icon>
      </el-button>
    </el-footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  ArrowLeft, ArrowRight, BookOpen, ChevronLeft, 
  ChevronRight, FileText, MessageSquare, Radio
} from 'lucide-vue-next'

// 路由参数
const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId as string)
const sectionId = ref(Number(route.query.section) || 5)
const activeTab = ref('materials')

// 从路由中获取当前标签页
const tabFromPath = computed(() => {
  const path = route.path
  if (path.includes('/assignments')) return 'assignments'
  if (path.includes('/discussion')) return 'discussion'
  if (path.includes('/live')) return 'live'
  return 'materials'
})

// 监听路由变化更新当前标签页
watch(tabFromPath, (newValue) => {
  activeTab.value = newValue
})

// 侧边栏状态
const showSidebar = ref(true)

// 模拟数据 - TODO: 替换为API调用
const course = ref({
  id: 1,
  title: "Python 数据分析入门",
  instructor: "王老师",
  progress: 75,
  currentChapter: 2,
  currentSectionId: 5,
  chapters: [
    // 章节数据省略...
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
  title: "数据类型与变量",
  description: "本节将介绍Python中的各种数据类型，包括数字、字符串、列表、元组、集合和字典，以及变量的声明和使用方法。",
  // 其他数据省略...
})

// 方法
const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value
}

const goBack = () => {
  router.push(`/user/profile/course`) // 返回课程列表
}

const handleTabChange = (tab: string) => {
  // 根据tab切换路由
  if (tab === 'materials') {
    router.push(`/learn/${courseId.value}?section=${sectionId.value}`)
  } else {
    router.push(`/learn/${courseId.value}/${tab}?section=${sectionId.value}`)
  }
}

const changeSection = (id: number) => {
  sectionId.value = id
  router.push({
    path: `/learn/${courseId.value}`,
    query: { section: id }
  })
}

const goPrevSection = () => {
  // 获取上一节 (简化版本)
  const prevId = Math.max(1, Number(sectionId.value) - 1)
  changeSection(prevId)
}

const goNextSection = () => {
  // 获取下一节 (简化版本)
  const nextId = Number(sectionId.value) + 1
  changeSection(nextId)
}

// 监听路由变化更新章节
watch(() => route.query.section, (newValue) => {
  if (newValue) {
    sectionId.value = Number(newValue)
    // TODO: 根据 sectionId 获取章节内容
  }
})
</script>

<style scoped>
.learn-layout {
  padding-top: 60px;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.course-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color);
  padding: 10px 20px;
  height: auto !important;
}

.course-header .left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.course-info h1 {
  font-size: 18px;
  margin: 0;
  line-height: 1.4;
}

.course-meta {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  gap: 5px;
}

.separator {
  margin: 0 5px;
}

.tabs-container {
  border-bottom: 1px solid var(--el-border-color);
  background-color: var(--el-bg-color);
}

.content-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 5px;
}

.icon {
  width: 16px;
  height: 16px;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  padding: 15px 20px;
  border-top: 1px solid var(--el-border-color);
  height: auto !important;
}
</style> 