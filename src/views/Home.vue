<template>
  <div class="home">
    <!-- 主页内容区域 -->
    <div class="content">
      <!-- 中间内容区域 -->
      <div class="main-content">
        <!-- 轮播图区域与左侧分类菜单 -->
        <div class="carousel-container">
          <!-- 左侧课程分类菜单 -->
          <div class="category-menu" 
            @mouseleave="activeCategory = 0"
          >
            <ul class="category-list">
              <li 
                v-for="category in categories" 
                :key="category.id"
                @mouseenter="activeCategory = category.id"
                :class="{ active: activeCategory === category.id }"
              >
                <div class="category-item">
                  <span>{{ category.name }}</span>
                  <i class="el-icon-arrow-right"></i>
                </div>
              </li>
            </ul>
            
            <!-- 固定位置的二级菜单 -->
            <div v-for="category in categories" :key="`submenu-${category.id}`">
              <div v-show="activeCategory === category.id" class="subcategory-panel">
                <h4>{{ category.name }}</h4>
                <div class="subcategory-list">
                  <div 
                    v-for="subCategory in category.children" 
                    :key="subCategory.id"
                    class="subcategory-item"
                  >
                    {{ subCategory.name }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 轮播图 -->
          <el-carousel height="300px" class="carousel">
            <el-carousel-item v-for="(banner, index) in banners" :key="index">
              <img :src="banner.imgUrl" :alt="banner.title" class="banner-image">
              <div class="banner-title">{{ banner.title }}</div>
            </el-carousel-item>
          </el-carousel>
        </div>

        <!-- 课程分区 -->
        <div class="course-sections">
          <!-- 精品课程 -->
          <div class="course-section">
            <div class="section-header">
              <h2>精品课程</h2>
              <el-button text>查看更多 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
            <div class="course-list">
              <course-card 
                v-for="(course, index) in featuredCourses" 
                :key="index" 
                :course="course" 
              />
            </div>
          </div>

          <!-- 公开课 -->
          <div class="course-section">
            <div class="section-header">
              <h2>公开课</h2>
              <el-button text>查看更多 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
            <div class="course-list">
              <course-card 
                v-for="(course, index) in publicCourses" 
                :key="index" 
                :course="course" 
              />
            </div>
          </div>

          <!-- 最新课程 -->
          <div class="course-section">
            <div class="section-header">
              <h2>最新课程</h2>
              <el-button text>查看更多 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
            <div class="course-list">
              <course-card 
                v-for="(course, index) in newCourses" 
                :key="index" 
                :course="course" 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent } from 'vue'
import { ArrowRight } from '@element-plus/icons-vue'

const CourseCard = defineAsyncComponent(() => import('../components/CourseCard.vue'))

// 当前激活的分类
const activeCategory = ref(0)

// 课程分类数据 - 包含二级分类 (静态数据)
const categories = ref([
  { 
    id: 1, 
    name: '前端开发', 
    children: [
      { id: 101, name: 'HTML/CSS' },
      { id: 102, name: 'JavaScript' },
      { id: 103, name: 'Vue.js' },
      { id: 104, name: 'React' },
      { id: 105, name: 'Angular' }
    ] 
  },
  { 
    id: 2, 
    name: '后端开发',
    children: [
      { id: 201, name: 'Java' },
      { id: 202, name: 'Python' },
      { id: 203, name: 'Node.js' },
      { id: 204, name: 'Go' },
      { id: 205, name: 'PHP' }
    ]
  },
  { 
    id: 3, 
    name: '移动开发',
    children: [
      { id: 301, name: 'Android' },
      { id: 302, name: 'iOS' },
      { id: 303, name: 'Flutter' },
      { id: 304, name: 'React Native' }
    ]
  },
  { 
    id: 4, 
    name: '数据科学',
    children: [
      { id: 401, name: '数据分析' },
      { id: 402, name: '数据挖掘' },
      { id: 403, name: '机器学习' },
      { id: 404, name: '数据可视化' }
    ]
  },
  { 
    id: 5, 
    name: '人工智能',
    children: [
      { id: 501, name: '深度学习' },
      { id: 502, name: '自然语言处理' },
      { id: 503, name: '计算机视觉' },
      { id: 504, name: '强化学习' }
    ]
  },
  { 
    id: 6, 
    name: '云计算',
    children: [
      { id: 601, name: 'AWS' },
      { id: 602, name: '阿里云' },
      { id: 603, name: '腾讯云' },
      { id: 604, name: 'Docker' },
      { id: 605, name: 'Kubernetes' }
    ]
  },
  { 
    id: 7, 
    name: '网络安全',
    children: [
      { id: 701, name: '渗透测试' },
      { id: 702, name: '安全架构' },
      { id: 703, name: '密码学' },
      { id: 704, name: '安全合规' }
    ]
  }
])

// 轮播图数据
const banners = ref([
  { id: 1, title: '前端开发实战课程', imgUrl: '/src/assets/banner1.jpg', link: '#' },
  { id: 2, title: '后端架构师培训', imgUrl: '/src/assets/banner2.jpg', link: '#' },
  { id: 3, title: 'AI人工智能技术', imgUrl: '/src/assets/banner3.jpg', link: '#' }
])

// 精品课程数据
const featuredCourses = ref([
  { id: 1, title: '精通Vue3全家桶', instructor: '张教授', price: 299, imgUrl: '/src/assets/course1.jpg', rating: 4.8 },
  { id: 2, title: 'Spring Boot微服务架构', instructor: '李教授', price: 399, imgUrl: '/src/assets/course2.jpg', rating: 4.9 },
  { id: 3, title: 'React前端工程化开发', instructor: '王教授', price: 349, imgUrl: '/src/assets/course3.jpg', rating: 4.7 },
  { id: 4, title: 'Flutter跨平台应用开发', instructor: '赵教授', price: 399, imgUrl: '/src/assets/course4.jpg', rating: 4.5 }
])

// 公开课数据
const publicCourses = ref([
  { id: 5, title: 'Python数据分析入门', instructor: '刘教授', price: 0, imgUrl: '/src/assets/course5.jpg', rating: 4.6 },
  { id: 6, title: 'Java程序设计基础', instructor: '陈教授', price: 0, imgUrl: '/src/assets/course6.jpg', rating: 4.8 },
  { id: 7, title: '数据结构与算法', instructor: '黄教授', price: 0, imgUrl: '/src/assets/course7.jpg', rating: 4.7 },
  { id: 8, title: 'Web前端开发基础', instructor: '吴教授', price: 0, imgUrl: '/src/assets/course8.jpg', rating: 4.5 }
])

// 最新课程数据
const newCourses = ref([
  { id: 9, title: '云原生微服务架构', instructor: '马教授', price: 499, imgUrl: '/src/assets/course9.jpg', rating: 4.9 },
  { id: 10, title: '大数据处理与分析', instructor: '杨教授', price: 449, imgUrl: '/src/assets/course10.jpg', rating: 4.7 },
  { id: 11, title: '区块链技术与应用', instructor: '周教授', price: 399, imgUrl: '/src/assets/course11.jpg', rating: 4.6 },
  { id: 12, title: '人工智能与机器学习', instructor: '郑教授', price: 549, imgUrl: '/src/assets/course12.jpg', rating: 4.8 }
])
</script>

<style scoped>
.home {
  width: 100%;
  background-color: #f9fafb;
  padding-top: 60px; /* 与header高度一致 */
}

.content {
  width: 1200px;
  margin: 20px auto;
  padding: 20px 0;
}

.carousel-container {
  display: flex;
  margin-bottom: 30px;
  position: relative;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  border-radius: var(--border-radius-large);
  overflow: hidden;
}

.category-menu {
  width: 200px;
  height: 300px;
  background-color: #fff;
  border-radius: var(--border-radius-large) 0 0 var(--border-radius-large);
  z-index: 100;
  position: relative;
}

.category-list {
  list-style: none;
  margin: 0;
  padding: 0;
  height: 100%;
}

.category-list li {
  position: relative;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.category-list li:hover .category-item,
.category-list li.active .category-item {
  background-color: var(--color-primary-bg);
  color: var(--color-primary);
  border-left: 3px solid var(--color-primary);
}

.subcategory-panel {
  position: absolute;
  left: 200px;
  top: 0;
  width: 400px;
  height: 300px;
  background-color: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-radius: 0 var(--border-radius-large) var(--border-radius-large) 0;
  padding: 20px;
  z-index: 150;
  transition: all 0.3s ease;
}

.subcategory-panel h4 {
  margin: 0 0 15px 0;
  font-size: 18px;
  color: var(--color-primary);
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.subcategory-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  height: calc(100% - 50px);
  overflow-y: auto;
}

.subcategory-item {
  cursor: pointer;
  padding: 8px 12px;
  border-radius: var(--border-radius-small);
  transition: all 0.25s;
  font-size: 14px;
}

.subcategory-item:hover {
  background-color: var(--color-primary-bg);
  color: var(--color-primary);
  transform: translateX(3px);
}

.carousel {
  flex: 1;
  border-radius: 0 var(--border-radius-large) var(--border-radius-large) 0;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-title {
  position: absolute;
  bottom: 20px;
  left: 20px;
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
  background: linear-gradient(to right, rgba(0,0,0,0.7), rgba(0,0,0,0));
  padding: 10px 20px;
  border-radius: var(--border-radius-small);
  backdrop-filter: blur(2px);
}

.course-section {
  margin-bottom: 40px;
  background-color: #fff;
  border-radius: var(--border-radius-large);
  padding: 25px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 15px;
}

.section-header h2 {
  margin: 0;
  font-size: 22px;
  color: #444;
  position: relative;
  padding-left: 15px;
}

.section-header h2::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background-color: var(--color-primary);
  border-radius: 2px;
}

.section-header :deep(.el-button) {
  color: var(--color-primary);
}

.course-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 25px;
}
</style> 