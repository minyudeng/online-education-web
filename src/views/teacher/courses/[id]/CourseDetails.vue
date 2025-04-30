<template>
  <div class="course-details">
    <!-- 页面头部 - 标题和操作按钮 -->
    <div class="header">
      <div class="title-container">
        <el-button class="back-button" link @click="router.push('/teacher/courses')">
          <arrow-left class="icon" />
        </el-button>
        <div>
          <h1 class="title">{{ courseData.title }}</h1>
          <div class="subtitle-container">
            <el-tag 
              :type="
                courseData.status === 0 ? 'info' : 
                courseData.status === 1 ? 'warning' : 
                courseData.status === 2 ? 'success' : 'danger'
              " 
              size="small"
            >
              {{ 
                courseData.status === 0 ? '草稿' : 
                courseData.status === 1 ? '审核中' : 
                courseData.status === 2 ? '已发布' : '已下架'
              }}
            </el-tag>
            <span class="update-time">最后更新: {{ courseData.lastUpdated }}</span>
          </div>
        </div>
      </div>
      <div class="action-buttons">
        <el-button type="primary" plain @click="activeTab = 'settings'">
          <edit class="icon" />
          编辑课程
        </el-button>
        <el-dropdown trigger="click">
          <el-button plain>
            <more-horizontal class="icon" />
            更多操作
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>
                <users class="dropdown-icon" />
                邀请学生
              </el-dropdown-item>
              <el-dropdown-item>
                <message-square class="dropdown-icon" />
                发送公告
              </el-dropdown-item>
              <el-dropdown-item divided class="danger-item">
                <trash class="dropdown-icon" />
                删除课程
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 选项卡 -->
    <el-tabs v-model="activeTab" class="main-tabs" @tab-change="activeTab = $event">
      <el-tab-pane name="overview">
        <template #label>
          <div class="tab-label">
            <layout-dashboard class="tab-icon" />
            <span class="tab-text">概览</span>
          </div>
        </template>
        <!-- 概览卡片 -->
        <div class="tab-content">
          <el-row :gutter="20">
            <el-col :xs="24" :md="12">
              <el-card class="overview-card">
                <template #header>
                  <div class="card-header">
                    <span class="card-title">课程信息</span>
                  </div>
                </template>
                <div class="card-content">
                  <div class="course-image">
                    <img :src="courseData.coverImage" :alt="courseData.title" class="cover-img" />
                  </div>
                  <div class="course-desc-section">
                    <h3 class="section-title">课程描述</h3>
                    <p class="section-content">{{ courseData.description }}</p>
                  </div>
                  <div class="course-stats">
                    <div class="stat-item">
                      <h4 class="stat-label">章节数</h4>
                      <p class="stat-value">{{ courseData.chapters.length }}</p>
                    </div>
                    <div class="stat-item">
                      <h4 class="stat-label">小节数</h4>
                      <p class="stat-value">{{ 
                        courseData.chapters.reduce((acc, chapter) => acc + chapter.sections.length, 0)
                      }}</p>
                    </div>
                    <div class="stat-item">
                      <h4 class="stat-label">学生数</h4>
                      <p class="stat-value">{{ courseData.studentCount}}</p>
                    </div>
                    <div class="stat-item">
                      <h4 class="stat-label">总时长</h4>
                      <p class="stat-value">{{ calculateTotalDuration() }}分钟</p>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-card class="overview-card">
                <template #header>
                  <div class="card-header">
                    <span class="card-title">最近活动</span>
                  </div>
                </template>
                <div class="card-content">
                  <div class="activity-list">
                    <div 
                      v-for="activity in recentActivities" 
                      :key="activity.id" 
                      class="activity-item"
                    >
                      <div :class="['activity-icon', getActivityIconClass(activity.type)]">
                        <users v-if="activity.type === 'join'" class="activity-type-icon" />
                        <file-text v-if="activity.type === 'complete'" class="activity-type-icon" />
                        <message-square v-if="activity.type === 'question'" class="activity-type-icon" />
                      </div>
                      <div class="activity-content">
                        <p class="activity-message">
                          <strong>{{ activity.student }}</strong>
                          <span v-if="activity.type === 'join'"> 加入了课程</span>
                          <span v-else-if="activity.type === 'complete'"> 完成了 {{ activity.section }}</span>
                          <span v-else-if="activity.type === 'question'"> 提出了问题</span>
                        </p>
                        <p v-if="activity.type === 'question'" class="activity-details">
                          {{ activity.message }}
                        </p>
                        <div class="activity-time">
                          <clock class="time-icon" />
                          <span>{{ activity.time }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>
      </el-tab-pane>
      <!-- 内容卡片 -->
      <el-tab-pane name="content">
        <template #label>
          <div class="tab-label">
            <book-open class="tab-icon" />
            <span class="tab-text">内容</span>
          </div>
        </template>
        <div class="tab-content">
          <el-card class="content-card">
            <template #header>
              <div class="card-header content-header">
                <div>
                  <h3 class="card-title">课程内容</h3>
                  <p class="card-desc">管理课程的章节和小节</p>
                </div>
                <el-button type="primary" @click="openAddChapterDialog">
                  <plus class="icon" />
                  添加章节
                </el-button>
              </div>
            </template>
            <div class="card-content">
              <el-collapse accordion class="chapters-list">
                <el-collapse-item 
                  v-for="(chapter, index) in courseData.chapters" 
                  :key="chapter.id" 
                  :name="chapter.id"
                >
                  <template #title>
                    <div class="chapter-title-container">
                      <grip-vertical class="drag-handle" />
                      <div class="chapter-title">
                        <span class="chapter-name">第 {{ index + 1 }} 章：{{ chapter.title }}</span>
                        <el-tag type="info" size="small" class="section-count">
                          {{ chapter.sections.length }} 小节
                        </el-tag>
                      </div>
                    </div>
                  </template>
                  
                  <template #extra>
                    <div class="chapter-actions" @click.stop>
                      <el-button 
                        type="primary" 
                        text 
                        circle 
                        @click.stop="openAddSectionDialog(chapter.id)"
                      >
                        <plus />
                      </el-button>
                      <el-dropdown trigger="click" @click.stop>
                        <el-button text circle>
                          <more-horizontal />
                        </el-button>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item>
                              <edit class="dropdown-icon" />
                              编辑章节
                            </el-dropdown-item>
                            <el-dropdown-item divided class="danger-item">
                              <trash class="dropdown-icon" />
                              删除章节
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </template>
                  
                  <div class="sections-list">
                    <div 
                      v-for="(section, sectionIndex) in chapter.sections" 
                      :key="section.id"
                      class="section-item"
                    >
                      <div class="section-info">
                        <grip-vertical class="drag-handle" />
                        <div class="section-details">
                          <div class="section-title">
                            {{ index + 1 }}.{{ sectionIndex + 1 }} {{ section.title }}
                          </div>
                          <div class="section-meta">
                            <el-tag 
                              :type="section.isFree ? 'success' : 'info'" 
                              size="small" 
                              class="access-tag"
                            >
                              {{ section.isFree ? '免费' : '付费' }}
                            </el-tag>
                            <span class="duration">{{ section.duration }}</span>
                            <span v-if="section.hasVideo" class="has-video">
                              <video class="video-icon" />
                              视频
                            </span>
                          </div>
                        </div>
                      </div>
                      <div class="section-actions">
                        <el-button text circle>
                          <edit />
                        </el-button>
                        <el-dropdown trigger="click">
                          <el-button text circle>
                            <more-horizontal />
                          </el-button>
                          <template #dropdown>
                            <el-dropdown-menu>
                              <el-dropdown-item>
                                <edit class="dropdown-icon" />
                                编辑小节
                              </el-dropdown-item>
                              <el-dropdown-item>
                                <upload class="dropdown-icon" />
                                上传视频
                              </el-dropdown-item>
                              <el-dropdown-item divided class="danger-item">
                                <trash class="dropdown-icon" />
                                删除小节
                              </el-dropdown-item>
                            </el-dropdown-menu>
                          </template>
                        </el-dropdown>
                      </div>
                    </div>
                  </div>
                </el-collapse-item>
              </el-collapse>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      <!-- 学生卡片 -->
      <el-tab-pane name="students">
        <template #label>
          <div class="tab-label">
            <users class="tab-icon" />
            <span class="tab-text">学生</span>
          </div>
        </template>
        <div class="tab-content">
          <el-card class="students-card">
            <template #header>
              <div class="card-header content-header">
                <div>
                  <h3 class="card-title">学生管理</h3>
                  <p class="card-desc">管理课程的学生和进度</p>
                </div>
                <el-button type="primary">
                  <plus class="icon" />
                  邀请学生
                </el-button>
              </div>
            </template>
            <div class="card-content">
              <div class="students-table">
                <div class="table-header">
                  <div class="table-cell student-col">学生</div>
                  <div class="table-cell email-col">邮箱</div>
                  <div class="table-cell date-col">加入日期</div>
                  <div class="table-cell progress-col">学习进度</div>
                  <div class="table-cell actions-col">操作</div>
                </div>
                <div 
                  v-for="student in courseData.students" 
                  :key="student.id"
                  class="table-row"
                >
                  <div class="table-cell student-col">
                    <span class="student-name">{{ student.name }}</span>
                  </div>
                  <div class="table-cell email-col">
                    <span class="student-email">{{ student.email }}</span>
                  </div>
                  <div class="table-cell date-col">
                    <span class="join-date">{{ student.joinDate }}</span>
                  </div>
                  <div class="table-cell progress-col">
                    <div class="progress-container">
                      <el-progress 
                        :percentage="student.progress"
                        :stroke-width="6"
                        :show-text="false"
                      />
                      <span class="progress-text">{{ student.progress }}%</span>
                    </div>
                  </div>
                  <div class="table-cell actions-col">
                    <div class="action-buttons">
                      <el-button text circle>
                        <message-square />
                      </el-button>
                      <el-dropdown trigger="click">
                        <el-button text circle>
                          <more-horizontal />
                        </el-button>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item>
                              <users class="dropdown-icon" />
                              查看详情
                            </el-dropdown-item>
                            <el-dropdown-item>
                              <file-text class="dropdown-icon" />
                              查看作业
                            </el-dropdown-item>
                            <el-dropdown-item divided class="danger-item">
                              <trash class="dropdown-icon" />
                              移除学生
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      <!-- 课程卡片 -->
      <el-tab-pane name="settings">
        <template #label>
          <div class="tab-label">
            <settings class="tab-icon" />
            <span class="tab-text">设置</span>
          </div>
        </template>
        <div class="tab-content">
          <el-card class="settings-card">
            <template #header>
              <div class="card-header">
                <h3 class="card-title">课程设置</h3>
                <p class="card-desc">管理课程的基本设置和发布状态</p>
              </div>
            </template>
            <div class="card-content">
              <el-form label-position="top">
                <el-form-item label="课程标题">
                  <el-input 
                    v-model="form.title" 
                    placeholder="输入课程标题" 
                    :disabled="courseData.status === 1 || courseData.status === 3" 
                  />
                </el-form-item>
                <el-form-item label="课程描述">
                  <el-input
                    v-model="form.description"
                    type="textarea"
                    :rows="5"
                    placeholder="输入课程描述"
                    :disabled="courseData.status === 1 || courseData.status === 3"
                  />
                </el-form-item>
                <el-form-item label="课程价格">
                  <el-input-number
                    v-model="form.price"
                    :min="0"
                    :precision="2"
                    :step="10"
                    :disabled="courseData.status === 1 || courseData.status === 3"
                  />
                  <span class="price-desc">设置为0表示免费课程</span>
                </el-form-item>
                <el-form-item label="难度级别">
                  <el-radio-group 
                    v-model="form.level" 
                    :disabled="courseData.status === 1 || courseData.status === 3"
                  >
                    <el-radio :label="1">入门</el-radio>
                    <el-radio :label="2">初级</el-radio>
                    <el-radio :label="3">中级</el-radio>
                    <el-radio :label="4">高级</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="课程封面">
                  <div class="cover-container">
                    <div class="cover-preview">
                      <img :src="courseData.coverImage" :alt="courseData.title" class="cover-image" />
                    </div>
                    <div class="cover-actions">
                      <el-button 
                        class="cover-action-btn" 
                        :disabled="courseData.status === 1 || courseData.status === 3"
                      >
                        <image-icon class="icon" />
                        更换封面图片
                      </el-button>
                    </div>
                  </div>
                </el-form-item>
                <el-form-item label="课程状态">
                  <div class="status-options">
                    <el-tag 
                      :type="
                        courseData.status === 0 ? 'info' : 
                        courseData.status === 1 ? 'warning' : 
                        courseData.status === 2 ? 'success' : 'danger'
                      "
                      size="medium" 
                      class="current-status"
                    >
                      当前状态：{{ 
                        courseData.status === 0 ? '草稿' : 
                        courseData.status === 1 ? '审核中' : 
                        courseData.status === 2 ? '已发布' : '已下架'
                      }}
                    </el-tag>
                    
                    <div class="status-actions">
                      <!-- 草稿状态 - 可申请发布 -->
                      <el-button 
                        v-if="courseData.status === 0" 
                        type="primary" 
                        @click="applyForPublish"
                      >
                        申请发布
                      </el-button>
                      
                      <!-- 审核中状态 - 无操作 -->
                      <div v-else-if="courseData.status === 1" class="status-message warning">
                        <el-icon><Warning /></el-icon>
                        课程正在审核中，暂不能修改
                      </div>
                      
                      <!-- 已发布状态 - 可下架 -->
                      <el-button 
                        v-else-if="courseData.status === 2" 
                        type="danger" 
                        @click="takeCoursesOffline"
                      >
                        下架课程
                      </el-button>
                      
                      <!-- 已下架状态 - 无操作 -->
                      <div v-else class="status-message danger">
                        <el-icon><CircleClose /></el-icon>
                        课程已被下架，无法修改
                      </div>
                    </div>
                  </div>
                  
                  <p class="status-desc" v-if="courseData.status === 0">
                    课程当前为草稿状态，请完善内容后申请发布。
                  </p>
                  <p class="status-desc" v-else-if="courseData.status === 1">
                    课程正在审核中，通过后将自动发布。
                  </p>
                  <p class="status-desc" v-else-if="courseData.status === 2">
                    课程已发布，学生可以访问课程内容。
                  </p>
                  <p class="status-desc" v-else>
                    课程已下架，学生无法访问课程内容。如需重新上线，请联系管理员。
                  </p>
                </el-form-item>
                <div class="form-actions">
                  <el-button :disabled="courseData.status === 1 || courseData.status === 3">取消</el-button>
                  <el-button 
                    type="primary" 
                    :disabled="courseData.status === 1 || courseData.status === 3"
                    @click="saveChanges"
                  >
                    保存更改
                  </el-button>
                </div>
              </el-form>
            </div>
          </el-card>
          
          <el-card class="settings-card advanced-settings">
            <template #header>
              <div class="card-header">
                <h3 class="card-title">高级设置</h3>
                <p class="card-desc">管理课程的高级设置和选项</p>
              </div>
            </template>
            <div class="card-content">
              <el-form label-position="top">
                <el-form-item label="访问控制">
                  <div class="toggle-container">
                    <el-switch v-model="form.allowEnrollment" />
                    <span class="toggle-label">允许新学生加入</span>
                  </div>
                  <p class="toggle-desc">启用后，新学生可以加入课程。禁用后，只有已加入的学生可以访问课程。</p>
                </el-form-item>
                
                <el-form-item label="讨论区">
                  <div class="toggle-container">
                    <el-switch v-model="form.enableDiscussion" />
                    <span class="toggle-label">启用课程讨论区</span>
                  </div>
                  <p class="toggle-desc">启用后，学生可以在课程中发表问题和讨论。</p>
                </el-form-item>
                
                <el-form-item label="课程证书">
                  <div class="toggle-container">
                    <el-switch v-model="form.enableCertificate" />
                    <span class="toggle-label">启用课程完成证书</span>
                  </div>
                  <p class="toggle-desc">启用后，学生完成课程后可以获得证书。</p>
                </el-form-item>
                
                <el-form-item label="删除课程">
                  <p class="delete-desc">删除课程将永久移除所有课程内容、学生数据和相关资源。此操作无法撤销。</p>
                  <el-button type="danger">
                    <trash class="icon" />
                    删除课程
                  </el-button>
                </el-form-item>
              </el-form>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 添加章节对话框 -->
    <el-dialog
      v-model="chapterDialogVisible"
      title="添加新章节"
      width="500px"
    >
      <div class="dialog-content">
        <el-form>
          <el-form-item label="章节标题">
            <el-input v-model="newChapter.title" placeholder="输入章节标题" />
          </el-form-item>
          <el-form-item label="章节描述（可选）">
            <el-input
              v-model="newChapter.description"
              type="textarea"
              placeholder="输入章节描述"
              :rows="4"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="chapterDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="addChapter">创建章节</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 添加小节对话框 -->
    <el-dialog
      v-model="sectionDialogVisible"
      title="添加新小节"
      width="500px"
    >
      <div class="dialog-content">
        <p class="dialog-desc">为 "{{ getSelectedChapterTitle() }}" 章节添加新的小节</p>
        <el-form>
          <el-form-item label="小节标题">
            <el-input v-model="newSectionTitle" placeholder="输入小节标题" />
          </el-form-item>
          <el-form-item label="小节描述（可选）">
            <el-input
              v-model="newSectionDescription"
              type="textarea"
              placeholder="输入小节描述"
              :rows="3"
            />
          </el-form-item>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="时长（分:秒）">
                <el-input v-model="newSectionDuration" placeholder="例如: 10:30" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="访问权限">
                <el-select v-model="newSectionAccess" placeholder="选择访问权限" style="width: 100%">
                  <el-option label="免费" value="free" />
                  <el-option label="付费" value="paid" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="上传内容">
            <div class="upload-buttons">
              <el-button>
                <video class="icon" />
                上传视频
              </el-button>
              <el-button>
                <file-text class="icon" />
                上传资料
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeSectionDialog">取消</el-button>
          <el-button type="primary" @click="addSection">创建小节</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Edit,
  FileText,
  GripVertical,
  ImageIcon,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Settings,
  Trash,
  Upload,
  Users,
  Video
} from 'lucide-vue-next'
// Element Plus图标
import { Warning, CircleClose } from '@element-plus/icons-vue'
import {createChapter, getCourseData, publishCourse, updateCourse} from "@/api/teacher/course.js";
import { ElMessageBox, ElMessage } from 'element-plus'

// 组件挂载和生命周期
const router = useRouter()
const route = useRoute()
const courseId = route.params.id

// 当前激活的选项卡
const activeTab = ref(route.query.tab || 'overview')

// 监听标签页变化，更新URL
watch(activeTab, (newTab) => {
  router.replace({ 
    query: { 
      ...route.query,
      tab: newTab 
    }
  })
})

// 章节对话框
const chapterDialogVisible = ref(false)
const newChapter = ref({
  courseId: courseId,
  title: '',
  description: '',
})

// 小节对话框
const sectionDialogVisible = ref(false)
const selectedChapter = ref(null)
const newSectionTitle = ref('')
const newSectionDescription = ref('')
const newSectionDuration = ref('')
const newSectionAccess = ref('paid')

// 课程设置表单
const form = ref({
  title: '',
  description: '',
  level: 1, // 默认为入门级别
  price: 0, // 默认价格为0，表示免费
  isPublished: false,
  allowEnrollment: true,
  enableDiscussion: true,
  enableCertificate: true
})

// 获取课程数据
const fetchCourseData = async () => {
  try {
    const id = typeof courseId === 'string' ? parseInt(courseId) : -1;
    const data = await getCourseData(id);
    courseData.value = data;
    
    // 表单更新
    form.value.title = courseData.value.title;
    form.value.description = courseData.value.description;
    form.value.level = courseData.value.level || 1;
    form.value.price = courseData.value.price || 0;
    form.value.isPublished = courseData.value.status === 2;
    
    console.log(`获取课程ID: ${id}`);
  } catch (error) {
    console.error("获取课程数据失败:", error);
  }
}

// 课程数据
const courseData = ref({
  id: courseId,
  title: "Python 数据分析入门",
  description: "学习使用Python进行数据分析的基础知识和技能，包括数据清洗、可视化和统计分析。适合初学者和希望提升数据分析能力的学习者。",
  status: 0,
  studentCount: 450,
  lastUpdated: "2023-11-15",
  coverImage: "/placeholder.svg?height=400&width=600",
  chapters: [
    {
      id: 1,
      title: "课程介绍",
      sections: [
        { id: 1, title: "课程概述", duration: "10:15", isFree: true, hasVideo: true },
        { id: 2, title: "学习路径", duration: "08:30", isFree: true, hasVideo: true },
        { id: 3, title: "环境搭建", duration: "15:45", isFree: true, hasVideo: true },
      ],
    },
    {
      id: 2,
      title: "Python 基础",
      sections: [
        { id: 4, title: "Python 语法入门", duration: "20:10", isFree: false, hasVideo: true },
        { id: 5, title: "数据类型与变量", duration: "18:25", isFree: false, hasVideo: true },
        { id: 6, title: "控制流与循环", duration: "22:30", isFree: false, hasVideo: true },
        { id: 7, title: "函数与模块", duration: "25:15", isFree: false, hasVideo: true },
      ],
    },
    {
      id: 3,
      title: "数据处理基础",
      sections: [
        { id: 8, title: "NumPy 入门", duration: "30:20", isFree: false, hasVideo: true },
        { id: 9, title: "Pandas 基础", duration: "35:45", isFree: false, hasVideo: true },
        { id: 10, title: "数据清洗技巧", duration: "28:15", isFree: false, hasVideo: true },
      ],
    },
  ],
  students: [
    { id: 1, name: "李明", email: "liming@example.com", progress: 75, joinDate: "2023-09-15" },
    { id: 2, name: "张华", email: "zhanghua@example.com", progress: 60, joinDate: "2023-09-20" },
    { id: 3, name: "王芳", email: "wangfang@example.com", progress: 90, joinDate: "2023-09-10" },
    { id: 4, name: "刘强", email: "liuqiang@example.com", progress: 40, joinDate: "2023-10-05" },
    { id: 5, name: "赵敏", email: "zhaomin@example.com", progress: 85, joinDate: "2023-09-18" },
  ],
})

// 最近活动
const recentActivities = [
  { id: 1, type: "join", student: "陈明", time: "今天 10:23" },
  { id: 2, type: "complete", student: "王芳", section: "NumPy 入门", time: "昨天 15:45" },
  { id: 3, type: "question", student: "李强", message: "请问如何解决练习3中的问题？", time: "昨天 14:30" },
  { id: 4, type: "join", student: "赵敏", time: "2天前" },
  { id: 5, type: "complete", student: "张华", section: "Pandas 基础", time: "3天前" },
]

// 计算总时长（分钟）
const calculateTotalDuration = () => {
  let totalSeconds = 0
  
  courseData.value.chapters.forEach(chapter => {
    chapter.sections.forEach(section => {
      const [min, sec] = section.duration.split(":").map(Number)
      totalSeconds += min * 60 + sec
    })
  })
  
  return Math.floor(totalSeconds / 60)
}

// 获取活动类型对应的图标样式类
const getActivityIconClass = (type) => {
  switch (type) {
    case 'join':
      return 'join-activity'
    case 'complete':
      return 'complete-activity'
    case 'question':
      return 'question-activity'
    default:
      return ''
  }
}

// 打开添加小节对话框
const openAddSectionDialog = (chapterId) => {
  selectedChapter.value = chapterId
  sectionDialogVisible.value = true
  // 重置表单
  newSectionTitle.value = ''
  newSectionDescription.value = ''
  newSectionDuration.value = ''
  newSectionAccess.value = 'paid'
}

// 关闭小节对话框
const closeSectionDialog = () => {
  sectionDialogVisible.value = false
  selectedChapter.value = null
}

// 获取当前选中章节的标题
const getSelectedChapterTitle = () => {
  if (!selectedChapter.value) return ''
  const chapter = courseData.value.chapters.find(ch => ch.id === selectedChapter.value)
  return chapter ? chapter.title : ''
}

// 打开添加章节对话框
const openAddChapterDialog = () => {
  chapterDialogVisible.value = true
  // 重置表单
  newChapter.value.title = ''
  newChapter.value.description = ''
}

// 添加章节
const addChapter = async () => {
  try {
    await createChapter(newChapter.value)
    ElMessage.success("创建成功")
  } catch (error) {
    ElMessage.error(error)
    console.log(error)
  } finally {
    chapterDialogVisible.value = false
    // 重新获取数据
    await fetchCourseData()
  }
}

// 添加小节
const addSection = async () => {
  try {
    // await createChapter(newChapter.value)
    ElMessage.success("创建成功")
  }catch (error) {
    ElMessage.error(error)
    console.log(error)
  }finally {
    sectionDialogVisible.value = false
  }
}

// 申请发布课程
const applyForPublish = () => {
  ElMessageBox.confirm(
    '确定要申请发布该课程吗？发布后将进入审核状态，审核期间无法修改课程内容。',
    '申请发布',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await publishCourse(courseData.value.id);
      courseData.value.status = 1;
      ElMessage.success('课程已提交审核');
    } catch (error) {
      console.error('申请发布失败:', error);
      ElMessage.error('申请发布失败，请重试');
    }
  }).catch(() => {
    // 用户取消操作
  });
}

// 下架课程
const takeCoursesOffline = () => {
  ElMessageBox.confirm(
    '确定要下架该课程吗？下架后学生将无法访问，且无法自行恢复上线。',
    '下架课程',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      // TODO: 调用下架API
      // await offlineCourse(courseData.value.id);
      courseData.value.status = 3; // 更新为已下架状态
      ElMessage.success('课程已下架');
    } catch (error) {
      console.error('下架课程失败:', error);
      ElMessage.error('下架课程失败，请重试');
    }
  }).catch(() => {
    // 用户取消操作
  });
}

// 保存课程更改
const saveChanges = async () => {
  try {
    const updateData = {
      id: courseData.value.id,
      title: form.value.title,
      description: form.value.description,
      level: form.value.level,
      price: form.value.price,
    };

    await updateCourse(courseData.value.id, updateData);
    
    // 更新本地数据
    courseData.value.title = form.value.title;
    courseData.value.description = form.value.description;
    courseData.value.level = form.value.level;
    courseData.value.price = form.value.price;
    
    ElMessage.success('课程已更新');
  } catch (error) {
    console.error('更新课程失败:', error);
    ElMessage.error('更新课程失败，请重试');
  }
}

// 组件挂载时获取数据
fetchCourseData()
</script>

<style scoped>
.course-details {
  padding: 24px;
}

/* 头部样式 */
.header {
  display: flex;
  flex-direction: column;
  margin-bottom: 24px;
  gap: 16px;
}

@media (min-width: 768px) {
  .header {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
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
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.subtitle-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.update-time {
  font-size: 12px;
  color: #909399;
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

/* 选项卡样式 */
.main-tabs {
  margin-top: 24px;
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

@media (max-width: 768px) {
  .tab-text {
    display: none;
  }
}

.tab-content {
  margin-top: 16px;
}

/* 概览内容样式 */
.overview-card {
  margin-bottom: 20px;
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.card-desc {
  font-size: 14px;
  color: #909399;
  margin: 4px 0 0 0;
}

.card-content {
  padding: 8px 0;
}

.course-image {
  margin-bottom: 20px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #e4e7ed;
}

.cover-img {
  width: 100%;
  display: block;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.course-desc-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.section-content {
  color: #606266;
  line-height: 1.6;
}

.course-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-item {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin: 0 0 4px 0;
  font-weight: normal;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

/* 活动列表样式 */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
}

.join-activity {
  background-color: rgba(103, 194, 58, 0.1);
}

.complete-activity {
  background-color: rgba(64, 158, 255, 0.1);
}

.question-activity {
  background-color: rgba(230, 162, 60, 0.1);
}

.activity-type-icon {
  width: 16px;
  height: 16px;
}

.join-activity .activity-type-icon {
  color: #67c23a;
}

.complete-activity .activity-type-icon {
  color: #409eff;
}

.question-activity .activity-type-icon {
  color: #e6a23c;
}

.activity-content {
  flex: 1;
}

.activity-message {
  margin: 0 0 4px 0;
  font-size: 14px;
}

.activity-details {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #606266;
}

.activity-time {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 12px;
  margin-top: 8px;
}

.time-icon {
  width: 12px;
  height: 12px;
}

/* 内容标签页样式 */
.content-card {
  margin-bottom: 20px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chapters-list {
  width: 100%;
  border: none;
}

.chapter-title-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.drag-handle {
  width: 16px;
  height: 16px;
  color: #909399;
  cursor: move;
}

.chapter-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chapter-name {
  font-weight: 500;
}

.section-count {
  font-weight: normal;
}

.chapter-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sections-list {
  margin-left: 28px;
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.section-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  font-weight: 500;
  font-size: 14px;
}

.section-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #909399;
}

.access-tag {
  font-size: 10px;
  padding: 0 4px;
  height: 18px;
}

.has-video {
  display: flex;
  align-items: center;
  gap: 4px;
}

.video-icon {
  width: 12px;
  height: 12px;
}

.section-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 对话框样式 */
.dialog-desc {
  margin-top: 0;
  margin-bottom: 16px;
  color: #909399;
  font-size: 14px;
}

.upload-buttons {
  display: flex;
  gap: 12px;
}

.students-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.card-desc {
  font-size: 14px;
  color: #909399;
  margin: 4px 0 0 0;
}

.card-content {
  padding: 8px 0;
}

.students-table {
  width: 100%;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr 1.5fr 0.8fr;
  border-bottom: 1px solid #e4e7ed;
  background-color: #f8f9fa;
  font-weight: 500;
  color: #606266;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr 1.5fr 0.8fr;
  border-bottom: 1px solid #e4e7ed;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  padding: 12px 16px;
  display: flex;
  align-items: center;
}

.student-name {
  font-weight: 500;
  color: #303133;
}

.student-email, .join-date {
  color: #606266;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}

@media (max-width: 992px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 1.5fr 1fr 1fr;
  }
  
  .email-col {
    display: none;
  }
}

@media (max-width: 768px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 1fr 0.8fr;
  }
  
  .date-col {
    display: none;
  }
}

@media (max-width: 576px) {
  .table-header, .table-row {
    grid-template-columns: 1fr 0.8fr;
  }
  
  .progress-col {
    display: none;
  }
}

/* 设置标签页样式 */
.settings-card {
  margin-bottom: 20px;
}

.advanced-settings {
  margin-top: 24px;
}

.cover-container {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.cover-preview {
  width: 240px;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cover-action-btn {
  justify-content: flex-start;
}

.status-options {
  margin-bottom: 16px;
}

.current-status {
  margin-bottom: 12px;
  padding: 8px 12px;
  font-size: 14px;
}

.status-actions {
  margin-top: 12px;
  display: flex;
  align-items: center;
}

.status-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
}

.status-message.warning {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-message.danger {
  background-color: #fef0f0;
  color: #f56c6c;
}

.status-desc {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.toggle-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-label {
  font-size: 14px;
  color: #303133;
}

.price-desc {
  margin-left: 10px;
  font-size: 12px;
  color: #909399;
}

@media (max-width: 768px) {
  .cover-container {
    flex-direction: column;
  }
  
  .cover-preview {
    width: 100%;
    max-width: 480px;
  }
}
</style>