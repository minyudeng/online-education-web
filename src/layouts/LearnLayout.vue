<template>
  <div class="learn-layout">
    <!-- 课程标题栏 -->
    <el-header class="course-header">
      <div class="left">
        <el-button @click="goBack" :icon="ArrowLeft" circle plain />
        <div class="course-info">
          <h1>{{ courseInfo.title }}</h1>
          <div class="course-meta">
            <span>{{ courseInfo.teacherName }}</span>
            <span class="separator">•</span>
            <span>第 {{ courseInfo.currentChapter }} 章，第 {{ courseInfo.currentSection }} 节</span>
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
              <el-tag v-if="courseInfo.isLive" type="danger" size="small" effect="dark">直播中</el-tag>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 主要内容区域 -->
    <div class="content-container">
      <router-view 
        :show-sidebar="showSidebar"
        @toggle-sidebar="toggleSidebar"
        @update-course-info="updateCourseInfo"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, provide, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  ArrowLeft, ArrowRight, BookOpen, ChevronLeft, 
  ChevronRight, FileText, MessageSquare, Radio
} from 'lucide-vue-next'
import useUserStore from '@/stores/user'

interface CourseInfo {
  title: string
  teacherName: string
  currentChapter: number
  currentSection: number
  isLive: boolean
}

// 获取用户信息
const userStore = useUserStore()

// 课程信息
const courseInfo = ref<CourseInfo>({
  title: '',
  teacherName: '',
  currentChapter: 1,
  currentSection: 1,
  isLive: false
})

// 提供给子组件
provide('courseInfo', courseInfo)

// 路由参数
const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.params.courseId as string)

// 从路由中获取当前标签页
const tabFromPath = computed(() => {
  const path = route.path
  if (path.includes('/assignments')) return 'assignments'
  if (path.includes('/discussion')) return 'discussion'
  if (path.includes('/live')) return 'live'
  return 'materials'
})

// 使用tabFromPath的计算值初始化activeTab
const activeTab = ref(tabFromPath.value)

// 监听路由变化更新当前标签页
watch(tabFromPath, (newValue) => {
  activeTab.value = newValue
})

// 侧边栏状态
const showSidebar = ref(true)

// 方法
const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value
}

const goBack = () => {
  router.push(`/`)
}

const handleTabChange = (tab: string) => {
  // 根据tab切换路由
  if (tab === 'materials') {
    router.push(`/learn/${courseId.value}`)
  } else if (tab === 'live') {
    // 如果是直播, 添加角色参数
    const role = userStore.roles.includes('TEACHER') ? 'teacher' : 'student'
    router.push(`/learn/${courseId.value}/live?role=${role}`)
  } else {
    router.push(`/learn/${courseId.value}/${tab}`)
  }
}

const updateCourseInfo = (info: CourseInfo) => {
  courseInfo.value = info
}
</script>

<style scoped>
.learn-layout {
  padding-top: 60px;
  min-height: 100vh - 60px;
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
  line-height: 1;
}

/* 修复tabs高度不一致问题 */
:deep(.el-tabs__header) {
  margin: 0;
}

:deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

:deep(.el-overlay-dialog),
:deep(.el-tabs--top) {
  box-sizing: border-box;
}

:deep(.el-tabs__nav) {
  height: 40px;
  display: flex;
  align-items: center;
}

.content-container {
  flex: 1;
  overflow: auto;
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
</style> 