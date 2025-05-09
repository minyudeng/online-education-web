<template>
  <div class="home-container">
    <!-- 首页轮播图 -->
    <section class="hero-section">
      <div class="container hero-container">
        <div class="hero-content">
          <h1>探索无限可能，<br>开启你的学习之旅</h1>
          <p>在线教育平台提供高质量的在线课程，帮助你掌握未来所需的技能。无论你是想提升职业技能，还是探索新的兴趣爱好，这里都有适合你的课程。</p>
          <div class="hero-buttons">
            <el-button type="primary" size="large" @click="navigateTo('/category')">
              🔍 探索课程
            </el-button>
            <el-button size="large" plain @click="navigateTo('/free-courses')">
              📚 免费试学
            </el-button>
          </div>
        </div>
        <div class="hero-image">
          <img src="" alt="学习插图">
        </div>
      </div>
    </section>

    <!-- 特色部分 -->
    <section class="features-section">
      <div class="container">
        <div class="section-title">
          <h2>为什么选择我们？</h2>
          <p>我们致力于提供最优质的在线学习体验，帮助你实现学习目标</p>
        </div>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon purple">🎓</div>
            <h3 class="feature-title">专业课程</h3>
            <p class="feature-description">由行业专家精心打造的高质量课程，涵盖各个领域的知识和技能。</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon teal">⏱️</div>
            <h3 class="feature-title">灵活学习</h3>
            <p class="feature-description">随时随地学习，按照自己的节奏进行，没有时间和地点的限制。</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon pink">👥</div>
            <h3 class="feature-title">社区互动</h3>
            <p class="feature-description">加入学习社区，与志同道合的学习者交流，共同进步。</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门课程 -->
    <section class="courses-section">
      <div class="container">
        <div class="courses-header">
          <h2 class="courses-title">热门课程</h2>
          <router-link to="/category" class="view-all">查看全部 ></router-link>
        </div>
        <div class="courses-grid" v-if="!coursesLoading">
          <course-card 
            v-for="course in popularCourses" 
            :key="course.id" 
            :course="course" 
            :category-name="getCategoryName(course.categoryId)"
            @click="navigateToCourse(course.id)"
          ></course-card>
        </div>
        <div class="courses-loading" v-else>
          <el-skeleton :rows="3" animated />
        </div>
      </div>
    </section>

    <!-- 统计数据 -->
    <section class="stats-section">
      <div class="container">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-number">10,000+</div>
            <div class="stat-label">学习者</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">500+</div>
            <div class="stat-label">精品课程</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">50+</div>
            <div class="stat-label">专业讲师</div>
          </div>
          <div class="stat-item">
            <div class="stat-number">98%</div>
            <div class="stat-label">学员好评</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 课程分类 -->
    <section class="categories-section">
      <div class="container">
        <div class="section-title">
          <h2>探索课程分类</h2>
          <p>浏览不同领域的课程，找到适合你的学习内容</p>
        </div>
        <div class="categories-grid">
          <div 
            v-for="category in topCategories" 
            :key="category.id" 
            class="category-card"
            @click="navigateToCategory(category.id)"
          >
            <span class="category-icon">{{ getCategoryIcon(category.id) }}</span>
            <h3 class="category-name">{{ category.name }}</h3>
            <div class="category-count">{{ getCategoryCount(category.id) }} 门课程</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 最新课程 -->
    <section class="courses-section">
      <div class="container">
        <div class="courses-header">
          <h2 class="courses-title">最新上线</h2>
          <router-link to="/category" class="view-all">查看全部 ></router-link>
        </div>
        <div class="courses-grid" v-if="!coursesLoading">
          <course-card 
            v-for="course in latestCourses" 
            :key="course.id" 
            :course="course" 
            :category-name="getCategoryName(course.categoryId)"
            @click="navigateToCourse(course.id)"
          ></course-card>
        </div>
        <div class="courses-loading" v-else>
          <el-skeleton :rows="3" animated />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CourseCard from '@/components/CourseCard.vue';
import type { CoursePageVO } from '@/types/course';

// 路由
const router = useRouter();

// 课程数据
const popularCourses = ref<CoursePageVO[]>([]);
const latestCourses = ref<CoursePageVO[]>([]);
const coursesLoading = ref(true);

// 分类数据
interface Category {
  id: number;
  name: string;
  parentId: number;
}

const categories = ref<Category[]>([]);
const topCategories = ref<Category[]>([]);

// 页面加载时获取数据
onMounted(async () => {
  try {
    // 这里应该是从API获取数据，目前使用模拟数据
    await fetchData();
  } catch (error) {
    console.error('加载首页数据失败:', error);
  }
});

// 模拟获取数据
async function fetchData() {
  // 模拟API请求延迟
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // 模拟分类数据
  categories.value = [
    { id: 1, name: "理工科", parentId: 0 },
    { id: 2, name: "数学", parentId: 1 },
    { id: 5, name: "基础数学", parentId: 2 },
    { id: 10, name: "微积分", parentId: 5 },
    { id: 40, name: "计算机科学与工程", parentId: 1 },
    { id: 76, name: "后端开发", parentId: 40 }
  ];
  
  // 过滤出顶级分类
  topCategories.value = categories.value.filter(c => c.parentId === 0 || c.parentId === 1);
  
  // 模拟热门课程数据
  popularCourses.value = [
    {
      id: 2,
      title: "JavaWeb开发与实战",
      description: "JavaWeb开发与实战，老师带你666",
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
    },
    {
      id: 5,
      title: "离散系统",
      description: "系统的输入和输出仅在离散的时间上取值",
      coverUrl: "https://education.cn-sy1.rains3.com/education/course_cover/2025/05/08/cc8c33c2a29b413bbfb9a68a1bd50570.jpg",
      price: 9.90,
      status: 0,
      teacherId: 11,
      teacherName: "邓老师",
      categoryId: 40,
      categoryName: "计算机科学与工程",
      learningCount: 18,
      duration: 360,
      level: 2,
      createTime: "2025-04-15"
    }
  ];
  
  // 模拟最新课程数据
  latestCourses.value = [
    {
      id: 6,
      title: "微积分（上）",
      description: "大学微积分",
      coverUrl: "https://education.cn-sy1.rains3.com/education/course_cover/2025/05/09/b04ad73b9d4649e5b76d9232d8a64a2b.jpg",
      price: 0.00,
      status: 0,
      teacherId: 11,
      teacherName: "邓老师",
      categoryId: 10,
      categoryName: "微积分",
      learningCount: 42,
      duration: 720,
      level: 1,
      createTime: "2025-05-01"
    },
    {
      id: 5,
      title: "离散系统",
      description: "系统的输入和输出仅在离散的时间上取值",
      coverUrl: "https://education.cn-sy1.rains3.com/education/course_cover/2025/05/08/cc8c33c2a29b413bbfb9a68a1bd50570.jpg",
      price: 9.90,
      status: 0,
      teacherId: 11,
      teacherName: "邓老师",
      categoryId: 40,
      categoryName: "计算机科学与工程",
      learningCount: 18,
      duration: 360,
      level: 2,
      createTime: "2025-04-15"
    }
  ];
  
  // 加载完成
  coursesLoading.value = false;
}

// 导航到课程详情页
function navigateToCourse(courseId: number) {
  router.push(`/course/${courseId}`);
}

// 导航到分类页面
function navigateToCategory(categoryId: number) {
  router.push(`/category?categoryId=${categoryId}`);
}

// 通用导航
function navigateTo(path: string) {
  router.push(path);
}

// 获取分类名称
function getCategoryName(categoryId?: number): string {
  if (!categoryId) return '未分类';
  
  const category = categories.value.find(c => c.id === categoryId);
  return category ? category.name : '未分类';
}

// 获取分类图标
function getCategoryIcon(categoryId: number): string {
  // 分类图标映射
  const icons: Record<number, string> = {
    1: "🔬", // 理工科
    2: "📊", // 数学
    40: "💻", // 计算机科学与工程
  };
  
  return icons[categoryId] || "📚";
}

// 获取分类课程数量
function getCategoryCount(categoryId: number): number {
  // 模拟数据，实际应从API获取
  return Math.floor(Math.random() * 20) + 5;
}
</script>

<style scoped>
.home-container {
  padding-top: 20px;
  margin-bottom: 60px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 首页轮播图样式 */
.hero-section {
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
  color: #ffffff;
  padding: 80px 0;
  position: relative;
  overflow: hidden;
  border-radius: 15px;
  margin: 0 20px 60px;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: -100px;
  right: -100px;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.hero-section::after {
  content: '';
  position: absolute;
  bottom: -150px;
  left: -150px;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.hero-container {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
}

.hero-content {
  flex: 1;
  padding-right: 40px;
}

.hero-content h1 {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.2;
}

.hero-content p {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.hero-buttons {
  display: flex;
  gap: 15px;
}

.hero-image {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.hero-image img {
  max-width: 100%;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-15px);
  }
  100% {
    transform: translateY(0px);
  }
}

/* 特色部分 */
.features-section {
  padding: 60px 0;
  background-color: #ffffff;
  margin-bottom: 60px;
}

.section-title {
  text-align: center;
  margin-bottom: 50px;
  position: relative;
}

.section-title h2 {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 15px;
  color: #2d3436;
}

.section-title p {
  color: #636e72;
  max-width: 600px;
  margin: 0 auto;
}

.section-title::after {
  content: '';
  display: block;
  width: 60px;
  height: 4px;
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
  margin: 15px auto 0;
  border-radius: 2px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
}

.feature-card {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  text-align: center;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 2rem;
  color: #ffffff;
}

.feature-icon.purple {
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
}

.feature-icon.teal {
  background: linear-gradient(135deg, var(--color-secondary, #00cec9), #81ecec);
}

.feature-icon.pink {
  background: linear-gradient(135deg, var(--color-accent, #fd79a8), #fab1a0);
}

.feature-title {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 15px;
}

.feature-description {
  color: #636e72;
  line-height: 1.7;
}

/* 课程卡片部分 */
.courses-section {
  padding: 60px 0;
  margin-bottom: 60px;
}

.courses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.courses-title {
  font-size: 1.8rem;
  font-weight: 700;
  position: relative;
  padding-left: 15px;
}

.courses-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
  border-radius: 2px;
}

.view-all {
  font-weight: 600;
  color: var(--color-primary, #6c5ce7);
  display: flex;
  align-items: center;
  text-decoration: none;
}

.view-all:hover {
  text-decoration: underline;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 30px;
}

.courses-loading {
  padding: 20px;
}

/* 统计部分 */
.stats-section {
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
  padding: 60px 0;
  color: #ffffff;
  position: relative;
  overflow: hidden;
  margin-bottom: 60px;
  border-radius: 15px;
  margin: 0 20px 60px;
}

.stats-section::before {
  content: '';
  position: absolute;
  top: -100px;
  left: -100px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.stats-section::after {
  content: '';
  position: absolute;
  bottom: -150px;
  right: -150px;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  position: relative;
  z-index: 1;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 1.1rem;
  opacity: 0.9;
}

/* 分类部分 */
.categories-section {
  padding: 60px 0;
  background-color: #ffffff;
  margin-bottom: 60px;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 25px;
}

.category-card {
  text-align: center;
  padding: 30px 20px;
  border-radius: 12px;
  background-color: #f9fafb;
  transition: all 0.3s ease;
  cursor: pointer;
}

.category-card:hover {
  background-color: var(--color-primary, #6c5ce7);
  color: #ffffff;
  transform: translateY(-10px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.category-icon {
  font-size: 2.5rem;
  margin-bottom: 15px;
  display: block;
  transition: all 0.3s ease;
}

.category-card:hover .category-icon {
  transform: scale(1.2);
}

.category-name {
  font-size: 1.1rem;
  font-weight: 600;
}

.category-count {
  font-size: 0.9rem;
  color: #636e72;
  margin-top: 5px;
  transition: all 0.3s ease;
}

.category-card:hover .category-count {
  color: rgba(255, 255, 255, 0.8);
}

/* 响应式样式 */
@media (max-width: 1200px) {
  .hero-content h1 {
    font-size: 2.5rem;
  }
}

@media (max-width: 992px) {
  .hero-container {
    flex-direction: column;
    text-align: center;
  }
  
  .hero-content {
    padding-right: 0;
    margin-bottom: 40px;
  }
  
  .hero-buttons {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 2rem;
  }
  
  .section-title h2 {
    font-size: 1.8rem;
  }
  
  .courses-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 576px) {
  .courses-grid {
    grid-template-columns: 1fr;
  }
  
  .categories-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .feature-card {
    padding: 20px;
  }
}
</style>