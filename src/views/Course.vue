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
              <el-button type="primary" size="large" @click="handleCourseAction">
                <el-icon><ShoppingCart v-if="!course.isEnrollment" /><VideoPlay v-else /></el-icon> 
                {{ course.isEnrollment ? '进入学习' : '立即报名' }}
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
          <el-tab-pane label="授课教师" name="teacher">
            <div class="teacher-info" v-if="teacher">
              <img :src="teacherAvatar" :alt="teacher.name" class="teacher-avatar-large">
              <div class="teacher-details">
                <h3 class="teacher-name-large">{{ teacher.name }}</h3>
                <div class="teacher-title">{{ getTeacherTitleText(teacher.title) }}</div>
                <p class="teacher-bio">{{ teacher.introduction || '暂无简介' }}</p>
                <div class="teacher-stats">
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacher.courseCount || 0 }}</div>
                    <div class="teacher-stat-label">课程</div>
                  </div>
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacher.studentCount || 0 }}</div>
                    <div class="teacher-stat-label">学生</div>
                  </div>
                  <div class="teacher-stat">
                    <div class="teacher-stat-number">{{ teacher.rating || 0 }}</div>
                    <div class="teacher-stat-label">评分</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="no-content" v-else>
              <el-empty description="暂无教师信息" />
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
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ShoppingCart, VideoPlay } from '@element-plus/icons-vue';
import type {CourseShowVO, TeacherVO} from '@/types/course';
import { getCourseShow, getTeacherInfo, enrollCourse as enrollCourseApi } from '@/api/course';
import useUserStore from '@/stores/user';

// 用户状态
const userStore = useUserStore();
const router = useRouter();

// 路由参数
const route = useRoute();
const courseId = computed(() => Number(route.params.id) || 0);

// 加载状态
const loading = ref(true);

// 选项卡
const activeTab = ref('teacher');

// 课程数据
const course = ref<CourseShowVO>({} as CourseShowVO);
const categoryName = computed(() => course.value.categoryName || '未分类');

// 教师数据
const teacher = ref<TeacherVO | null>(null);
const teacherAvatar = computed(() => {
  return teacher.value?.avatar || '/src/assets/default-avatar.png';
});

// 页面加载时获取数据
onMounted(async () => {
  if (courseId.value) {
    try {
      await fetchCourseDetail(courseId.value);
    } catch (error) {
      console.error('加载课程详情失败:', error);
      ElMessage.error('加载课程详情失败');
    }
  }
});

// 获取课程详情
async function fetchCourseDetail(id: number) {
  try {
    loading.value = true;
    // 获取课程详情
    const courseData = await getCourseShow(id);
    course.value = courseData;
    
    // 获取教师信息
    if (courseData.teacherId) {
      await fetchTeacherInfo(courseData.teacherId);
    }
    
    loading.value = false;
  } catch (error) {
    loading.value = false;
    throw error;
  }
}

// 获取教师信息
async function fetchTeacherInfo(teacherId: number) {
  try {
    const teacherData = await getTeacherInfo(teacherId);
    teacher.value = {
      ...teacherData,
      courseCount: teacherData.courseCount || 1,
      studentCount: teacherData.studentCount || 0
    };
  } catch (error) {
    console.error('获取教师信息失败:', error);
    teacher.value = null;
  }
}

// 处理课程操作 - 报名或进入学习
async function handleCourseAction() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录');
    return;
  }
  
  if (course.value.isEnrollment) {
    // 已报名，跳转到学习页面
    router.push(`/learn/${courseId.value}`);
  } else {
    // 判断是否需要支付
    if (course.value.price && course.value.price > 0) {
      // 需要支付，跳转到支付页面
      router.push(`/payment/pay?courseId=${courseId.value}`);
    } else {
      // 免费课程，直接报名
      try {
        await enrollCourseApi(courseId.value);
        ElMessage.success('报名成功');
        // 更新课程状态
        course.value.isEnrollment = true;
      } catch (error) {
        console.error('报名失败:', error);
        ElMessage.error('报名失败，请稍后再试');
      }
    }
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