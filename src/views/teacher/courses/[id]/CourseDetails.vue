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
            <div class="content-header">
              <h3>课程章节</h3>
              <el-button type="primary" @click="openAddChapterDialog">
                <el-icon><Plus /></el-icon> 添加章节
              </el-button>
            </div>

            <div v-if="courseData.chapters.length === 0" class="no-content">
              <el-empty description="尚未添加任何章节" />
              <el-button type="primary" @click="openAddChapterDialog">添加第一章节</el-button>
            </div>

            <el-collapse v-else accordion class="chapters-list">
              <el-collapse-item v-for="(chapter, index) in courseData.chapters" :key="chapter.id" :name="chapter.id">
                <template #title>
                  <div class="chapter-title-container">
                    <div class="drag-handle">
                      <grip-vertical class="drag-icon" />
                    </div>
                    <div class="chapter-title">
                      <span class="chapter-name">{{ index + 1 }}. {{ chapter.title }}</span>
                      <span class="section-count">{{ chapter.sections.length }} 小节</span>
                    </div>
                    <div class="chapter-actions" @click.stop>
                      <el-button size="small" text @click.stop="openAddSectionDialog(chapter.id)">
                        <plus class="action-icon" /> 添加小节
                      </el-button>
                      <el-button size="small" text @click.stop="editChapter(chapter)">
                        <edit class="action-icon" /> 编辑
                      </el-button>
                      <el-button size="small" text type="danger" @click.stop="deleteChapter(chapter.id)">
                        <trash class="action-icon" /> 删除
                      </el-button>
                    </div>
                  </div>
                </template>

                <div class="sections-list">
                  <el-empty v-if="chapter.sections.length === 0" description="暂无小节内容" :image-size="60" />
                  <div v-else class="space-y-2 py-2">
                    <div v-for="(section, sectionIndex) in chapter.sections" :key="section.id" class="flex items-center justify-between rounded-md border p-2">
                      <div class="flex items-center gap-2">
                        <grip-vertical class="h-4 w-4 text-muted-foreground" />
                        <div class="flex flex-col">
                          <span class="font-medium">
                            {{ index + 1 }}.{{ sectionIndex + 1 }} {{ section.title }}
                          </span>
                          <div class="flex items-center gap-2 text-xs text-muted-foreground">
                            <el-tag size="small" :type="section.isFree ? 'success' : 'info'" class="text-10">
                              {{ section.isFree ? "免费" : "付费" }}
                            </el-tag>
                            <span>{{ section.duration }}</span>
                          </div>
                        </div>
                      </div>
                      <div class="flex items-center">
                        <el-dropdown trigger="click">
                          <el-button link size="small">
                            <more-horizontal class="h-4 w-4" />
                          </el-button>
                          <template #dropdown>
                            <el-dropdown-menu>
                              <el-dropdown-item @click="editSection(section.id)">
                                <edit class="mr-2 h-4 w-4" />
                                <span>编辑详情</span>
                              </el-dropdown-item>
                              <el-dropdown-item divided class="text-red-500" @click="deleteSection(section.id)">
                                <trash class="mr-2 h-4 w-4" />
                                <span>删除小节</span>
                              </el-dropdown-item>
                            </el-dropdown-menu>
                          </template>
                        </el-dropdown>
                      </div>
                    </div>
                  </div>
                </div>
              </el-collapse-item>
            </el-collapse>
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
                <el-form-item label="课程分类">
                  <el-select
                    v-model="form.categoryId"
                    placeholder="选择课程分类"
                    :disabled="courseData.status === 1 || courseData.status === 3"
                    style="width: 100%"
                    @change="fetchCategories"
                  >
                    <el-option
                      v-for="option in categoryOptions"
                      :key="option.id"
                      :label="option.name"
                      :value="option.id"
                    />
                  </el-select>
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
                    <el-radio :value="1">入门</el-radio>
                    <el-radio :value="2">初级</el-radio>
                    <el-radio :value="3">中级</el-radio>
                    <el-radio :value="4">高级</el-radio>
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
                        @click="triggerCoverUpload"
                      >
                        <image-icon class="icon" />
                        更换封面图片
                      </el-button>
                      <el-button 
                        v-if="newCoverPreview" 
                        class="cover-action-btn" 
                        type="danger" 
                        :disabled="courseData.status === 1 || courseData.status === 3"
                        @click="removeCover"
                      >
                        <trash class="icon" />
                        移除新封面
                      </el-button>
                    </div>
                    <!-- 隐藏的文件上传输入 -->
                    <input
                      type="file"
                      ref="coverUploadInput"
                      style="display: none"
                      accept="image/*"
                      @change="handleCoverUpload"
                    />
                  </div>
                </el-form-item>
                
                <!-- 预览新上传的封面 -->
                <el-form-item v-if="newCoverPreview" label="新封面预览">
                  <div class="cover-preview">
                    <img :src="newCoverPreview" alt="新封面预览" class="cover-image" />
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
                      size="default" 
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
                <el-form-item label="删除课程">
                  <p class="delete-desc">删除课程将永久移除所有课程内容、学生数据和相关资源。此操作无法撤销。</p>
                  <el-button type="danger" @click="confirmDeleteCourse">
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
      :title="isEditingChapter ? '编辑章节' : '添加新章节'"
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
          <el-button type="primary" @click="saveChapter">{{ isEditingChapter ? '保存' : '创建章节' }}</el-button>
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
            <el-input v-model="section.title" placeholder="输入小节标题" />
          </el-form-item>
          <el-form-item label="小节描述（可选）">
            <el-input
              v-model="section.description"
              type="textarea"
              placeholder="输入小节描述"
              :rows="3"
            />
          </el-form-item>
          <el-form-item label="访问权限">
            <el-select v-model="section.isFree" placeholder="选择访问权限" style="width: 100%">
              <el-option label="付费" :value="0" />
              <el-option label="免费" :value="1" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeSectionDialog">取消</el-button>
          <el-button type="primary" @click="addSection()">创建小节</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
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
  Video,
} from 'lucide-vue-next'
// Element Plus图标
import { Warning, CircleClose } from '@element-plus/icons-vue'
import {
  createChapter,
  createSection,
  getCourseData,
  removeChapter,
  removeSection,
  updateChapter,
  updateCourse,
  deleteCourse
} from "@/api/course.ts";
import { getCategoryTree } from "@/api/course-category.ts";
import { ElMessageBox, ElMessage } from 'element-plus'
import {courseStatusEnum} from "@/types/course.js";
import type { CourseCategory } from '@/api/course-category';
import {FileBizType, uploadFile} from '@/api/upload';

// 组件挂载和生命周期
const router = useRouter()
const route = useRoute()
const courseId = route.params.id

// 封面上传相关
const coverUploadInput = ref<HTMLInputElement | null>(null);
const coverFile = ref<File | null>(null);
const newCoverPreview = ref<string | null>(null);

// 当前激活的选项卡
const activeTab = ref(route.query.tab || 'overview')

// 课程分类数据
const categoryOptions = ref<CourseCategory[]>([]);
const loadingCategories = ref(false);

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
const isEditingChapter = ref(false)
const newChapter = ref({
  courseId: courseId,
  title: '',
  description: '',
})

// 小节对话框
const sectionDialogVisible = ref(false)
const section = ref({
  courseId: courseId,
  title: '',
  description: '',
  isFree: 0,
  chapterId: null
})

// 课程设置表单
const form = ref({
  title: '',
  description: '',
  categoryId: undefined as number | undefined,
  level: 1,
  price: 0,
  isPublished: 0,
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
    form.value.categoryId = courseData.value.categoryId;
    form.value.level = courseData.value.level || 1;
    form.value.price = courseData.value.price || 0;
    form.value.isPublished = courseData.value.status === 2;

  } catch (error) {
    console.error("获取课程数据失败:", error);
  }
}

// 加载课程分类
const fetchCategories = async () => {
  loadingCategories.value = true;
  try {
    const data = await getCategoryTree();
    // 将树结构扁平化为选项列表
    categoryOptions.value = flattenCategoryTree(data);
  } catch (error) {
    console.error('获取课程分类失败:', error);
    ElMessage.error('获取课程分类失败，请刷新重试');
  } finally {
    loadingCategories.value = false;
  }
};

// 扁平化分类树为一维数组，添加缩进标识符
const flattenCategoryTree = (categories: CourseCategory[], level: number = 0): CourseCategory[] => {
  let result: CourseCategory[] = [];
  
  categories.forEach(category => {
    // 添加前缀以显示层级关系
    const prefix = level > 0 ? '　'.repeat(level) + '└ ' : '';
    result.push({
      ...category,
      name: prefix + category.name
    });
    
    // 如果有子分类，递归添加
    if (category.children && category.children.length > 0) {
      result = result.concat(flattenCategoryTree(category.children, level + 1));
    }
  });
  
  return result;
};

// 初始化时获取数据
onMounted(async () => {
  await fetchCourseData()
  await fetchCategories()
})

// 课程数据
const courseData = ref({
  id: courseId,
  title: "",
  description: "",
  status: 0,
  categoryId: undefined as number | undefined,
  categoryName: "",
  studentCount: 0,
  lastUpdated: "",
  coverImage: "",
  chapters: [
    {
      id: 1,
      title: "课程介绍",
      sections: [
        { id: 1, title: "课程概述", duration: "10:15", isFree: true },
        { id: 2, title: "学习路径", duration: "08:30", isFree: true },
        { id: 3, title: "环境搭建", duration: "15:45", isFree: true },
      ],
    },
    {
      id: 2,
      title: "Python 基础",
      sections: [
        { id: 4, title: "Python 语法入门", duration: "20:10", isFree: false },
        { id: 5, title: "数据类型与变量", duration: "18:25", isFree: false },
        { id: 6, title: "控制流与循环", duration: "22:30", isFree: false },
        { id: 7, title: "函数与模块", duration: "25:15", isFree: false },
      ],
    },
    {
      id: 3,
      title: "数据处理基础",
      sections: [
        { id: 8, title: "NumPy 入门", duration: "30:20", isFree: false },
        { id: 9, title: "Pandas 基础", duration: "35:45", isFree: false },
        { id: 10, title: "数据清洗技巧", duration: "28:15", isFree: false },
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
      if (typeof section.duration === 'string' && section.duration.includes(':')) {
        const [min, sec] = section.duration.split(":").map(Number)
        totalSeconds += min * 60 + sec
      } else if (typeof section.duration === 'number') {
        totalSeconds += section.duration
      }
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

/**
 * 打开添加小节对话框
 */
function openAddSectionDialog(chapterId) {
  section.value = {
    courseId: chapterId,
    title: '',
    description: '',
    isFree: 0,
    chapterId
  }
  sectionDialogVisible.value = true
}

/**
 * 关闭小节对话框
 */
function closeSectionDialog() {
  sectionDialogVisible.value = false
  section.value = {
    courseId: courseId,
    title: '',
    description: '',
    isFree: 0,
    chapterId: null
  }
}

// 获取当前选中章节的标题
const getSelectedChapterTitle = () => {
  if (!section.value.chapterId) return ''
  const chapter = courseData.value.chapters.find(ch => ch.id === section.value.chapterId)
  return chapter ? chapter.title : ''
}

// 添加小节
const addSection = async () => {
  try {
    await createSection(section.value)
    ElMessage.success("创建成功")
  } catch (error) {
    ElMessage.error(error)
    console.log(error)
  } finally {
    sectionDialogVisible.value = false
    // 重新获取数据
    await fetchCourseData()
  }
}

// 打开添加章节对话框
const openAddChapterDialog = () => {
  // 重置表单数据
  newChapter.value = {
    courseId: courseId,
    title: '',
    description: '',
  }
  // 设置为添加模式
  isEditingChapter.value = false
  // 打开对话框
  chapterDialogVisible.value = true
}

// 编辑章节
const editChapter = (chapter) => {
  // 填充表单数据
  newChapter.value.title = chapter.title
  newChapter.value.description = chapter.description || ''
  newChapter.value.id = chapter.id
  
  // 设置为编辑模式
  isEditingChapter.value = true
  
  // 打开对话框
  chapterDialogVisible.value = true
}

// 保存章节（创建或更新）
const saveChapter = async () => {
  try {
    if (isEditingChapter.value) {
      // 更新现有章节
      await updateChapter(newChapter.value)
      ElMessage.success("章节已更新")
    } else {
      // 创建新章节
      await createChapter(newChapter.value)
      ElMessage.success("创建成功")
    }
  } catch (error) {
    ElMessage.error(error)
    console.log(error)
  } finally {
    // 重置状态
    chapterDialogVisible.value = false
    isEditingChapter.value = false
    // 清空表单数据
    newChapter.value = {
      courseId: courseId,
      title: '',
      description: '',
    }
    // 重新获取数据
    await fetchCourseData()
  }
}

// 删除章节
const deleteChapter = (chapterId) => {
  ElMessageBox.confirm(
    '确定要删除此章节吗？章节中的所有小节也将被删除，此操作无法撤销。',
    '删除章节',
    {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await removeChapter(chapterId);
      ElMessage.success('章节已删除');
    } catch (error) {
      console.error('删除章节失败:', error);
      ElMessage.error('删除章节失败，请重试');
    }finally {
      // 重新获取数据
      await fetchCourseData()
    }
  }).catch(() => {
    // 用户取消操作
  });
}

// 编辑小节
const editSection = (sectionId) => {
  // 导航到小节编辑页面
  router.push(`/teacher/courses/${courseId}/sections/${sectionId}`)
}

// 删除小节
const deleteSection = (sectionId) => {
  ElMessageBox.confirm(
    '确定要删除此小节吗？此操作无法撤销。',
    '删除小节',
    {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await removeSection(sectionId);
      
      ElMessage.success('小节已删除');
    } catch (error) {
      console.error('删除小节失败:', error);
      ElMessage.error('删除小节失败，请重试');
    }finally {
      await fetchCourseData()
    }
  }).catch(() => {
    // 用户取消操作
  });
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
      await updateCourse({
        id: courseData.value.id,
        status:courseStatusEnum.PENDING_REVIEW
      }).finally(async () => {
        // 重新获取数据
        await fetchCourseData()
      })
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
      await updateCourse({
        id: courseData.value.id,
        status:courseStatusEnum.OFFLINE
      });
      ElMessage.success('课程已下架');
    } catch (error) {
      console.error('下架课程失败:', error);
      ElMessage.error('下架课程失败，请重试');
    }
  }).catch(() => {
    // 用户取消操作
  }).finally(()=>{
    // 重新获取数据
    fetchCourseData()
  });
}

// 触发封面上传框
const triggerCoverUpload = () => {
  if (coverUploadInput.value) {
    coverUploadInput.value.click();
  }
};

// 处理封面文件选择
const handleCoverUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    coverFile.value = file;
    
    // 显示图片预览
    newCoverPreview.value = URL.createObjectURL(file);
  }
};

// 移除新封面
const removeCover = () => {
  newCoverPreview.value = null;
  coverFile.value = null;
  if (coverUploadInput.value) {
    coverUploadInput.value.value = '';
  }
};

// 保存课程更改
const saveChanges = async () => {
  try {
    // 如果有新上传的封面，先上传文件
    let coverUrl = courseData.value.coverImage;
    
    if (coverFile.value) {
      try {
        const uploadResult = await uploadFile(coverFile.value, FileBizType.COURSE_COVER);
        coverUrl = uploadResult.url;
      } catch (uploadError) {
        console.error('上传封面失败:', uploadError);
        ElMessage.error('上传封面失败，请重试');
        return;
      }
    }
    
    const updateData = {
      id: courseData.value.id,
      title: form.value.title,
      description: form.value.description,
      categoryId: form.value.categoryId,
      level: form.value.level,
      price: form.value.price,
      coverUrl: coverUrl
    };

    await updateCourse(updateData);
    
    // 更新本地数据
    courseData.value.title = form.value.title;
    courseData.value.description = form.value.description;
    courseData.value.categoryId = form.value.categoryId;
    courseData.value.level = form.value.level;
    courseData.value.price = form.value.price;
    courseData.value.coverImage = coverUrl;
    
    // 清除封面上传数据
    newCoverPreview.value = null;
    coverFile.value = null;
    
    ElMessage.success('课程已更新');
  } catch (error) {
    console.error('更新课程失败:', error);
    ElMessage.error('更新课程失败，请重试');
  }
}

// 删除课程
const confirmDeleteCourse = () => {
  ElMessageBox.confirm(
    '确定要删除这个课程吗？删除后将永久移除所有课程内容、学生数据和相关资源，此操作不可恢复。',
    '删除课程',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      handleDeleteCourse()
    })
    .catch(() => {
      // 用户取消删除，不做任何操作
    })
}

// 执行删除课程操作
const handleDeleteCourse = async () => {
  try {
    // 将courseId转为数字
    const id = typeof courseId === 'string' ? parseInt(courseId) : Number(courseId);
    await deleteCourse(id);
    ElMessage.success('课程已成功删除');
    // 删除成功后返回课程列表页
    router.push('/teacher/courses');
  } catch (error) {
    console.error('删除课程失败:', error);
    ElMessage.error(typeof error === 'string' ? error : '删除课程失败，请重试');
  }
}
</script>

<style lang="scss" scoped>
.course-details {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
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
  
  .el-button {
    // 确保按钮文字颜色与背景有足够对比度
    color: #ffffff;
    background-color: #28a745;
    border-color: #28a745;
    
    &:hover {
      background-color: #218838;
      border-color: #1e7e34;
    }
  }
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
  margin-top: 20px;
  border: none;

  :deep(.el-collapse-item__header) {
    border: none;
    background-color: #f9f9fa;
    border-radius: 8px;
    padding: 0 16px;
    height: auto;
    line-height: normal;
  }

  :deep(.el-collapse-item__wrap) {
    border: none;
  }

  :deep(.el-collapse-item__content) {
    padding: 16px;
  }
}

.chapter-title-container {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  width: 100%;
  justify-content: space-between;
}

.drag-handle {
  cursor: move;
  color: #909399;
  display: flex;
  align-items: center;
  
  .drag-icon {
    width: 16px;
    height: 16px;
  }
}

.chapter-title {
  display: flex;
  align-items: center;
  flex-grow: 1;
}

.chapter-name {
  font-weight: 600;
  font-size: 16px;
  color: #333;
}

.section-count {
  font-size: 13px;
  color: #909399;
  background-color: #f0f2f5;
  border-radius: 12px;
  padding: 2px 10px;
  margin-left: 12px;
}

.chapter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 16px;
  
  .action-icon {
    width: 14px;
    height: 14px;
  }
  
  .el-button {
    padding: 6px 10px;
    &:hover {
      background-color: #f2f6fc;
    }
    
    &.is-text[type="danger"]:hover {
      background-color: #fef0f0;
    }
  }
}

.sections-list {
  padding: 0 16px;
}

.space-y-2 {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.text-10 {
  font-size: 10px;
  height: 20px;
  padding: 0 5px;
  line-height: normal;
}

.mr-1 {
  margin-right: 0.25rem;
}

.mr-2 {
  margin-right: 0.5rem;
}

.h-3 {
  height: 0.75rem;
}

.w-3 {
  width: 0.75rem;
}

.h-4 {
  height: 1rem;
}

.w-4 {
  width: 1rem;
}

.rounded-md {
  border-radius: 0.375rem;
}

.border {
  border: 1px solid #e2e8f0;
}

.p-2 {
  padding: 0.5rem;
}

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.justify-between {
  justify-content: space-between;
}

.gap-2 {
  gap: 0.5rem;
}

.flex-col {
  flex-direction: column;
}

.font-medium {
  font-weight: 500;
}

.text-xs {
  font-size: 0.75rem;
}

.text-muted-foreground {
  color: #6b7280;
}

.text-red-500 {
  color: #ef4444;
}

.no-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
  gap: 20px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h3 {
    font-size: 18px;
    margin: 0;
  }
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
