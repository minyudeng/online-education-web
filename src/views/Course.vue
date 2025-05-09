<template>
  <div class="course-container" v-if="!loading">
    <!-- 课程头部 -->
    <section class="course-header">
      <div class="container">
        <div class="course-header-content">
          <div class="course-header-image">
            <img :src="course.coverUrl" :alt="course.title">
          </div>
          <div class="course-header-info">
            <span class="course-header-category">{{ categoryName }}</span>
            <h1 class="course-header-title">{{ course.title }}</h1>
            <div class="course-header-meta">
              <span><i class="meta-icon">📊</i> 难度: {{ getLevelText(course.level) }}</span>
              <span><i class="meta-icon">👥</i> {{ course.learningCount || 0 }} 人学习</span>
              <span><i class="meta-icon">⏱️</i> 总时长: {{ formatDuration(course.duration || 0) }}</span>
            </div>
            <p class="course-header-description">{{ course.description || '暂无描述' }}</p>
            <div 
              :class="{'course-price-large': course.price > 0, 'course-free-large': !course.price || course.price === 0}"
            >
              {{ course.price && course.price > 0 ? `¥${course.price.toFixed(2)}` : '免费' }}
            </div>
            <div class="course-header-actions">
              <el-button type="primary" size="large">
                <el-icon><ShoppingCart /></el-icon> 立即报名
              </el-button>
              <el-button size="large" plain>
                <el-icon><Star /></el-icon> 加入收藏
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="container">
      <!-- 课程详情选项卡 -->
      <div class="course-tabs">
        <el-tabs v-model="activeTab" class="course-tabs-nav">
          <el-tab-pane label="课程内容" name="content">
            <div class="chapter-list" v-if="courseChapters.length > 0">
              <el-collapse v-model="activeChapters">
                <el-collapse-item 
                  v-for="(chapter, index) in courseChapters" 
                  :key="chapter.id"
                  :title="`第${index + 1}章 ${chapter.title}`"
                  :name="chapter.id"
                >
                  <ul class="section-list">
                    <li 
                      v-for="(section, sectionIndex) in chapter.sections" 
                      :key="section.id"
                      class="section-item"
                    >
                      <div class="section-title">
                        <i class="section-icon">🎬</i>
                        <span>{{ index + 1 }}.{{ sectionIndex + 1 }} {{ section.title }}</span>
                        <span class="section-free-tag" v-if="section.isFree">免费</span>
                      </div>
                      <span class="section-duration">
                        <i class="section-icon">⏱️</i> {{ formatDuration(section.duration || 0) }}
                      </span>
                    </li>
                  </ul>
                </el-collapse-item>
              </el-collapse>
            </div>
            <div class="no-content" v-else>
              <el-empty description="暂无章节内容" />
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="授课教师" name="teacher">
            <div class="teacher-info" v-if="teacher">
              <img :src="teacherAvatar" :alt="teacher.name" class="teacher-avatar-large">
              <div class="teacher-details">
                <h3 class="teacher-name-large">{{ teacher.name }}</h3>
                <div class="teacher-title">{{ getTeacherTitleText(teacher.title) }}</div>
                <p class="teacher-bio">{{ teacher.introduction || '暂无简介' }}</p>
                <div class="teacher-stats">
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacherStats.courses }}</div>
                    <div class="teacher-stat-label">课程</div>
                  </div>
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacherStats.students }}</div>
                    <div class="teacher-stat-label">学生</div>
                  </div>
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacherStats.rating }}</div>
                    <div class="teacher-stat-label">评分</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="no-content" v-else>
              <el-empty description="暂无教师信息" />
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="学员评价" name="reviews">
            <div class="no-content">
              <el-empty description="暂无评价" />
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="问答讨论" name="qa">
            <div class="no-content">
              <el-empty description="暂无讨论" />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
  
  <!-- 加载中 -->
  <div class="loading-container" v-else>
    <el-skeleton style="width: 100%">
      <template #template>
        <div style="padding: 20px;">
          <el-skeleton-item variant="image" style="width: 100%; height: 300px" />
          <div style="padding: 20px;">
            <el-skeleton-item variant="h1" style="width: 50%" />
            <div style="display: flex; justify-content: space-between; margin: 20px 0;">
              <el-skeleton-item variant="text" style="width: 30%" />
              <el-skeleton-item variant="text" style="width: 30%" />
              <el-skeleton-item variant="text" style="width: 30%" />
            </div>
            <el-skeleton-item variant="text" style="width: 100%" />
            <el-skeleton-item variant="text" style="width: 100%" />
            <el-skeleton-item variant="text" style="width: 100%" />
          </div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ShoppingCart, Star } from '@element-plus/icons-vue';
import type { CoursePageVO, CourseChapter, CourseSection } from '@/types/course';

// 路由参数
const route = useRoute();
const courseId = computed(() => Number(route.params.id) || 0);

// 加载状态
const loading = ref(true);

// 选项卡
const activeTab = ref('content');
const activeChapters = ref<string | number[]>([]);

// 课程数据
const course = ref<CoursePageVO>({} as CoursePageVO);
const courseChapters = ref<{
  id: number;
  courseId: number;
  title: string;
  description?: string;
  sort?: number;
  sections: CourseSection[];
}[]>([]);
const categoryName = ref('未分类');

// 教师数据
interface Teacher {
  id: number;
  name: string;
  title: number;
  introduction?: string;
  avatar?: string;
}

const teacher = ref<Teacher | null>(null);
const teacherAvatar = computed(() => {
  return teacher.value?.avatar || '/src/assets/default-avatar.png';
});

// 教师统计数据
const teacherStats = ref({
  courses: 3,
  students: 85,
  rating: 4.9
});

// 页面加载时获取数据
onMounted(async () => {
  if (courseId.value) {
    try {
      await fetchCourseDetail(courseId.value);
    } catch (error) {
      console.error('加载课程详情失败:', error);
    }
  }
});

// 模拟获取课程详情
async function fetchCourseDetail(id: number) {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // 模拟课程数据
  const courseData = {
    id: 2,
    title: "JavaWeb开发与实战",
    description: "JavaWeb开发与实战，老师带你666，掌握Java Web开发的精髓，从零基础到项目实战的全面指导。学习Servlet、JSP、Spring MVC等关键技术，构建完整的企业级Web应用。",
    coverUrl: "https://education.cn-sy1.rains3.com/education/user_avatar/2025/04/23/e9b39a8b795c40c69eed362da664f504.jpg",
    price: 33.00,
    status: 2,
    teacherId: 11,
    teacherName: "邓老师",
    categoryId: 76,
    categoryName: "后端开发",
    learningCount: 25,
    duration: 480,
    level: 2,
    createTime: "2025-04-01"
  };
  
  course.value = courseData;
  categoryName.value = courseData.categoryName || '未分类';
  
  // 模拟章节数据
  courseChapters.value = [
    {
      id: 1,
      courseId: courseData.id,
      title: "JavaWeb简介",
      description: "了解JavaWeb的基本概念和开发环境",
      sort: 1,
      sections: [
        {
          id: 1,
          courseId: courseData.id,
          chapterId: 1,
          title: "什么是JavaWeb",
          description: "介绍JavaWeb的定义和应用场景",
          duration: 10,
          isFree: 1,
          resourceType: 1,
          sort: 1
        },
        {
          id: 2,
          courseId: courseData.id,
          chapterId: 1,
          title: "搭建JavaWeb开发环境",
          description: "配置Java、Tomcat和IDE环境",
          duration: 20,
          isFree: 0,
          resourceType: 1,
          sort: 2
        }
      ]
    },
    {
      id: 2,
      courseId: courseData.id,
      title: "Servlet基础",
      description: "学习Servlet核心技术",
      sort: 2,
      sections: [
        {
          id: 3,
          courseId: courseData.id,
          chapterId: 2,
          title: "Servlet生命周期",
          description: "理解Servlet的创建、初始化和销毁过程",
          duration: 15,
          isFree: 0,
          resourceType: 1,
          sort: 1
        },
        {
          id: 4,
          courseId: courseData.id,
          chapterId: 2,
          title: "Servlet请求和响应",
          description: "处理HTTP请求和生成响应",
          duration: 25,
          isFree: 0,
          resourceType: 1,
          sort: 2
        }
      ]
    }
  ];
  
  // 模拟教师数据
  teacher.value = {
    id: 11,
    name: "邓老师",
    title: 4,
    introduction: "资深Java开发工程师，拥有10年企业级应用开发经验，曾任职于多家知名互联网公司，专注Java Web和分布式系统领域。授课风格通俗易懂，注重实战能力培养。",
    avatar: "https://education.cn-sy1.rains3.com/education/user_avatar/2025/04/23/e9b39a8b795c40c69eed362da664f504.jpg"
  };
  
  // 数据加载完成
  loading.value = false;
  
  // 默认展开第一章
  if (courseChapters.value.length > 0) {
    activeChapters.value = [courseChapters.value[0].id as number];
  }
}

// 获取难度文本
function getLevelText(level?: number): string {
  switch (level) {
    case 1: return '入门';
    case 2: return '初级';
    case 3: return '中级';
    case 4: return '高级';
    default: return '未知';
  }
}

// 获取教师职称文本
function getTeacherTitleText(title?: number): string {
  switch (title) {
    case 1: return '助教';
    case 2: return '讲师';
    case 3: return '副教授';
    case 4: return '教授';
    default: return '教师';
  }
}

// 格式化时长
function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分钟`;
  } else {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}小时${mins > 0 ? ` ${mins}分钟` : ''}`;
  }
}
</script>

<style scoped>
.course-container {
  padding-top: 20px;
  margin-bottom: 60px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.loading-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

/* 课程头部样式 */
.course-header {
  background-color: #ffffff;
  padding: 40px 0;
  margin-bottom: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border-radius: 15px;
}

.course-header-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;
  align-items: center;
}

.course-header-image {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.course-header-image img {
  width: 100%;
  height: auto;
  display: block;
}

.course-header-info {
  display: flex;
  flex-direction: column;
}

.course-header-category {
  color: var(--color-primary, #6c5ce7);
  font-weight: 600;
  margin-bottom: 10px;
  font-size: 1rem;
}

.course-header-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.3;
}

.course-header-meta {
  display: flex;
  gap: 25px;
  margin-bottom: 20px;
  color: #636e72;
}

.course-header-meta span {
  display: flex;
  align-items: center;
}

.meta-icon {
  margin-right: 8px;
  color: var(--color-primary, #6c5ce7);
  font-size: 1.2rem;
  font-style: normal;
}

.course-header-description {
  margin-bottom: 25px;
  line-height: 1.7;
  color: #2d3436;
}

.course-price-large {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-primary, #6c5ce7);
  margin-bottom: 20px;
}

.course-free-large {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--color-success, #00b894);
  margin-bottom: 20px;
}

.course-header-actions {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

/* 课程详情选项卡 */
.course-tabs {
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
}

.course-tabs-nav {
  padding: 20px;
}

/* 章节列表 */
.chapter-list {
  padding: 10px 0;
}

.section-list {
  list-style: none;
  padding: 10px 0;
}

.section-item {
  padding: 12px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.section-item:hover {
  background-color: #f8f9fa;
}

.section-item:last-child {
  border-bottom: none;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
}

.section-icon {
  color: var(--color-primary, #6c5ce7);
  font-size: 1.1rem;
  font-style: normal;
}

.section-free-tag {
  background-color: var(--color-success, #00b894);
  color: #ffffff;
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.section-duration {
  color: #636e72;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
}

/* 教师信息 */
.teacher-info {
  display: flex;
  align-items: flex-start;
  gap: 25px;
  padding: 30px;
  background-color: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 30px;
}

.teacher-avatar-large {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #ffffff;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.teacher-details {
  flex: 1;
}

.teacher-name-large {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 5px;
  color: #2d3436;
}

.teacher-title {
  color: var(--color-primary, #6c5ce7);
  font-weight: 600;
  margin-bottom: 15px;
  font-size: 1.1rem;
}

.teacher-bio {
  line-height: 1.7;
  color: #636e72;
}

.teacher-stats {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.teacher-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #ffffff;
  padding: 10px 15px;
  border-radius: 8px;
  min-width: 100px;
}

.teacher-stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary, #6c5ce7);
}

.teacher-stat-label {
  font-size: 0.9rem;
  color: #636e72;
}

.no-content {
  padding: 40px 0;
  text-align: center;
}

/* 响应式样式 */
@media (max-width: 1200px) {
  .course-header-title {
    font-size: 2rem;
  }
}

@media (max-width: 992px) {
  .course-header-content {
    grid-template-columns: 1fr;
  }
  
  .course-header-image {
    max-width: 500px;
    margin: 0 auto;
  }
}

@media (max-width: 768px) {
  .course-header-meta {
    flex-wrap: wrap;
    gap: 15px;
  }
  
  .course-header-actions {
    flex-direction: column;
  }
  
  .course-header-actions .el-button {
    width: 100%;
  }
  
  .teacher-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .teacher-stats {
    justify-content: center;
  }
}

@media (max-width: 576px) {
  .course-header-title {
    font-size: 1.5rem;
  }
}
</style> 