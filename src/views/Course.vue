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
          <el-tab-pane label="学员评价" name="reviews">
            <div class="reviews-container">
              <div class="reviews-header">
                <h3 class="reviews-title">学员评价 ({{ reviews.length || 0 }})</h3>
                <div class="reviews-actions">
                  <div class="reviews-summary" v-if="reviews.length > 0">
                    <div class="average-rating">
                      <span class="average-rating-value">{{ averageRating.toFixed(1) }}</span>
                      <el-rate
                        v-model="averageRating"
                        disabled
                        show-score
                        text-color="#ff9900"
                        score-template=""
                      />
                    </div>
                  </div>
                  <el-button 
                    type="primary" 
                    v-if="course.isEnrollment"
                    @click="openReviewDialog"
                    :disabled="hasReviewed"
                  >
                    {{ hasReviewed ? '已评价' : '评价课程' }}
                  </el-button>
                </div>
              </div>
              
              <div class="reviews-list" v-if="reviews.length > 0">
                <div class="review-item" v-for="review in reviews" :key="review.id">
                  <div class="review-user">
                    <img :src="review.userAvatar || '/src/assets/default-avatar.png'" :alt="review.userName" class="review-avatar">
                    <div class="review-user-info">
                      <div class="review-user-name">{{ review.userName }}</div>
                      <div class="review-date" v-if="review.createTime">{{ formatDate(review.createTime) }}</div>
                    </div>
                  </div>
                  <div class="review-content">
                    <div class="review-rating">
                      <el-rate
                        v-model="review.rating"
                        disabled
                        show-score
                        text-color="#ff9900"
                        score-template=""
                      />
                    </div>
                    <p class="review-text">{{ review.content }}</p>
                  </div>
                </div>
                
                <!-- 分页控件 -->
                <div class="reviews-pagination" v-if="reviewTotal > 0">
                  <el-pagination
                    v-model:current-page="reviewPagination.current"
                    v-model:page-size="reviewPagination.size"
                    :page-sizes="[5, 10, 20, 50]"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="reviewTotal"
                    @size-change="handleReviewSizeChange"
                    @current-change="handleReviewPageChange"
                    background
                  />
                </div>
              </div>
              
              <div class="no-content" v-else>
                <el-empty description="暂无学员评价" />
              </div>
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

  <!-- 评价对话框 -->
  <el-dialog
    v-model="reviewDialogVisible"
    title="评价课程"
    width="500px"
  >
    <div class="review-form">
      <div class="review-form-item">
        <div class="review-form-label">课程评分</div>
        <div class="review-form-rating">
          <el-rate
            v-model="newReview.rating"
            show-score
            :allow-half="false"
            :colors="['#99A9BF', '#F7BA2A', '#FF9900']"
            score-template="{value}"
          />
        </div>
      </div>
      <div class="review-form-item">
        <div class="review-form-label">评价内容</div>
        <el-input
          v-model="newReview.content"
          type="textarea"
          :rows="4"
          placeholder="请分享您对本课程的看法和建议..."
          maxlength="500"
          show-word-limit
        />
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReview" :disabled="!canSubmitReview">
          提交评价
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {ElMessage} from 'element-plus';
import {ShoppingCart, VideoPlay} from '@element-plus/icons-vue';
import type {CourseReviewVO, CourseShowVO, TeacherVO} from '@/types/course';
import {
  enrollCourse as enrollCourseApi,
  getCourseReviews,
  getCourseShow,
  getTeacherInfo,
  submitCourseReview
} from '@/api/course';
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

// 评价数据
const reviews = ref<CourseReviewVO[]>([]);
const reviewTotal = ref(0);
const reviewPagination = ref({
  current: 1,
  size: 10
});

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0;
  const sum = reviews.value.reduce((acc, review) => acc + review.rating, 0);
  return sum / reviews.value.length;
});

// 评价对话框
const reviewDialogVisible = ref(false);
const newReview = ref({
  rating: 5,
  content: ''
});

// 判断用户是否已评价
const hasReviewed = computed(() => {
  if (!userStore.isLoggedIn || !userStore.userInfo) return false;
  return reviews.value.some(review => review.userId === userStore.userInfo?.id);
});

// 是否可以提交评价
const canSubmitReview = computed(() => {
  return newReview.value.rating > 0 && newReview.value.content.trim().length > 0;
});

// 页面加载时获取数据
onMounted(async () => {
  if (courseId.value) {
    try {
      await fetchCourseDetail(courseId.value);
      await fetchCourseReviewsWithPagination();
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

// 带分页参数获取评价列表
async function fetchCourseReviewsWithPagination() {
  if (!courseId.value) return;
  
  try {
    const { current, size } = reviewPagination.value;
    const response = await getCourseReviews(courseId.value, { current, size });
    reviews.value = response.records || [];
    reviewTotal.value = response.total || 0;
  } catch (error) {
    console.error('获取课程评价失败:', error);
    ElMessage.error('获取评价列表失败');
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

// 打开评价对话框
function openReviewDialog() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录');
    return;
  }
  
  if (!course.value.isEnrollment) {
    ElMessage.warning('您尚未报名该课程，无法评价');
    return;
  }
  
  if (hasReviewed.value) {
    ElMessage.warning('您已评价过该课程');
    return;
  }
  
  reviewDialogVisible.value = true;
}

// 提交评价
async function submitReview() {
  if (!canSubmitReview.value) {
    ElMessage.warning('请填写评价内容并选择评分');
    return;
  }
  
  try {
    await submitCourseReview({
      courseId: courseId.value,
      rating: newReview.value.rating,
      content: newReview.value.content
    });
    
    ElMessage.success('评价提交成功');
    reviewDialogVisible.value = false;
    
    // 重置表单
    newReview.value = {
      rating: 5,
      content: ''
    };
    
    // 重新获取评价列表
    await fetchCourseReviewsWithPagination();
  } catch (error) {
    console.error('提交评价失败:', error);
    ElMessage.error('提交评价失败，请稍后再试');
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

// 格式化日期
function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

// 处理评价列表页面大小变化
function handleReviewSizeChange(size: number) {
  reviewPagination.value.size = size;
  reviewPagination.value.current = 1; // 重置为第一页
  fetchCourseReviewsWithPagination();
}

// 处理评价列表页码变化
function handleReviewPageChange(page: number) {
  reviewPagination.value.current = page;
  fetchCourseReviewsWithPagination();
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

/* 评价模块样式 */
.reviews-container {
  padding: 30px;
}

.reviews-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.reviews-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.reviews-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.reviews-summary {
  display: flex;
  align-items: center;
}

.average-rating {
  display: flex;
  align-items: center;
  gap: 10px;
}

.average-rating-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-primary, #6c5ce7);
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.review-item {
  background-color: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
}

.review-user {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.review-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}

.review-user-info {
  display: flex;
  flex-direction: column;
}

.review-user-name {
  font-weight: 600;
  color: #2d3436;
}

.review-date {
  font-size: 0.9rem;
  color: #636e72;
}

.review-content {
  padding-left: 65px;
}

.review-rating {
  margin-bottom: 10px;
}

.review-text {
  line-height: 1.6;
  color: #2d3436;
  margin: 0;
}

/* 评价表单 */
.review-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-form-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.review-form-label {
  font-weight: 600;
  color: #2d3436;
}

.review-form-rating {
  margin: 10px 0;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .reviews-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .reviews-actions {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .review-content {
    padding-left: 0;
  }
}

/* 分页控件 */
.reviews-pagination {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}
</style> 