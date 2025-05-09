<template>
  <div class="category-container">
    <!-- 分类页头部 -->
    <section class="category-header">
      <div class="container">
        <h1 class="category-title">探索全部课程</h1>
        <p class="category-description">浏览所有课程分类，找到适合你的学习内容</p>
      </div>
    </section>

    <div class="container">
      <!-- 筛选部分 -->
      <div class="filter-section">
        <!-- 分类筛选 -->
        <div class="filter-row">
          <div class="filter-label">分类：</div>
          <div class="filter-options">
            <div 
              v-for="category in topCategories" 
              :key="category.id"
              class="filter-option" 
              :class="{ active: selectedCategoryId === category.id }"
              @click="selectCategory(category.id)"
            >
              {{ category.name }}
            </div>
            <div 
              class="filter-option" 
              :class="{ active: selectedCategoryId === 0 }"
              @click="selectCategory(0)"
            >
              全部
            </div>
          </div>
        </div>
        
        <!-- 难度筛选 -->
        <div class="filter-row">
          <div class="filter-label">难度：</div>
          <div class="filter-options">
            <div 
              v-for="level in levels" 
              :key="level.value"
              class="filter-option" 
              :class="{ active: selectedLevel === level.value }"
              @click="selectLevel(level.value)"
            >
              {{ level.label }}
            </div>
          </div>
        </div>
        
        <!-- 搜索筛选 -->
        <div class="filter-row">
          <div class="filter-label">搜索：</div>
          <div class="search-filter">
            <el-input 
              v-model="searchKeyword" 
              placeholder="输入课程名称关键词"
              clearable
              @input="debounceSearch"
            ></el-input>
            <el-button type="primary" @click="searchCourses">搜索</el-button>
          </div>
        </div>
      </div>

      <!-- 课程列表头部 -->
      <div class="courses-header">
        <div class="courses-count">找到 {{ filteredCourses.length }} 门课程</div>
        <div class="sort-options">
          <div 
            v-for="option in sortOptions" 
            :key="option.value"
            class="sort-option" 
            :class="{ active: currentSort === option.value }"
            @click="setSort(option.value)"
          >
            {{ option.label }}
          </div>
        </div>
      </div>

      <!-- 课程列表 -->
      <div v-if="!loading">
        <div v-if="filteredCourses.length > 0" class="courses-grid">
          <course-card 
            v-for="course in filteredCourses" 
            :key="course.id" 
            :course="course" 
            :category-name="getCategoryName(course.categoryId)"
            @click="navigateToCourse(course.id)"
          ></course-card>
        </div>
        <div v-else class="no-courses">
          <el-empty description="暂无符合条件的课程" />
        </div>
      </div>
      <div v-else class="courses-loading">
        <el-skeleton :rows="5" animated />
      </div>

      <!-- 分页 -->
      <div class="pagination-container" v-if="filteredCourses.length > 0">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="filteredCourses.length"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handlePageChange"
        ></el-pagination>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import CourseCard from '@/components/CourseCard.vue';
import type { CoursePageVO } from '@/types/course';

// 路由
const router = useRouter();
const route = useRoute();

// 数据加载状态
const loading = ref(true);

// 分类数据
interface Category {
  id: number;
  name: string;
  parentId: number;
}

const categories = ref<Category[]>([]);
const topCategories = ref<Category[]>([]);

// 筛选条件
const selectedCategoryId = ref(0); // 默认全部
const selectedLevel = ref(0); // 默认全部
const searchKeyword = ref('');
const currentSort = ref('newest'); // 默认最新
const currentPage = ref(1);
const pageSize = ref(12);

// 难度选项
const levels = [
  { value: 0, label: '全部' },
  { value: 1, label: '入门' },
  { value: 2, label: '初级' },
  { value: 3, label: '中级' },
  { value: 4, label: '高级' }
];

// 排序选项
const sortOptions = [
  { value: 'newest', label: '最新' },
  { value: 'popular', label: '最热' },
  { value: 'price-asc', label: '价格从低到高' },
  { value: 'price-desc', label: '价格从高到低' }
];

// 课程数据
const allCourses = ref<CoursePageVO[]>([]);

// 搜索防抖
let searchTimeout: any = null;
function debounceSearch() {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  searchTimeout = setTimeout(() => {
    searchCourses();
  }, 500);
}

// 搜索课程
function searchCourses() {
  currentPage.value = 1; // 重置页码
}

// 页面加载时获取数据和处理路由参数
onMounted(async () => {
  // 处理URL参数
  const categoryId = Number(route.query.categoryId) || 0;
  if (categoryId) {
    selectedCategoryId.value = categoryId;
  }
  
  try {
    // 这里应该是从API获取数据，目前使用模拟数据
    await fetchData();
  } catch (error) {
    console.error('加载分类页数据失败:', error);
  }
});

// 监听URL参数变化
watch(() => route.query, (query) => {
  const categoryId = Number(query.categoryId) || 0;
  if (categoryId !== selectedCategoryId.value) {
    selectedCategoryId.value = categoryId;
  }
}, { deep: true });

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
    { id: 71, name: "编程语言", parentId: 40 },
    { id: 76, name: "后端开发", parentId: 40 }
  ];
  
  // 过滤出顶级分类
  topCategories.value = categories.value.filter(c => c.parentId === 0 || c.parentId === 1);
  
  // 模拟课程数据
  allCourses.value = [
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
    },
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
    }
  ];
  
  // 加载完成
  loading.value = false;
}

// 筛选后的课程数据
const filteredCourses = computed(() => {
  let result = [...allCourses.value];
  
  // 按分类筛选
  if (selectedCategoryId.value !== 0) {
    const categoryIds = getCategoryAndChildren(selectedCategoryId.value);
    result = result.filter(course => course.categoryId && categoryIds.includes(course.categoryId));
  }
  
  // 按难度筛选
  if (selectedLevel.value !== 0) {
    result = result.filter(course => course.level === selectedLevel.value);
  }
  
  // 按关键词搜索
  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase().trim();
    result = result.filter(course => 
      course.title.toLowerCase().includes(keyword) || 
      (course.description && course.description.toLowerCase().includes(keyword))
    );
  }
  
  // 排序
  result = sortCourses(result, currentSort.value);
  
  return result;
});

// 按条件排序课程
function sortCourses(courses: CoursePageVO[], sortOption: string): CoursePageVO[] {
  const sortedCourses = [...courses];
  
  switch (sortOption) {
    case 'newest':
      // 按创建时间排序，最新的在前面
      return sortedCourses.sort((a, b) => {
        return new Date(b.createTime).getTime() - new Date(a.createTime).getTime();
      });
    case 'popular':
      // 按学习人数排序，最多的在前面
      return sortedCourses.sort((a, b) => 
        (b.learningCount || 0) - (a.learningCount || 0)
      );
    case 'price-asc':
      // 按价格从低到高排序
      return sortedCourses.sort((a, b) => 
        (a.price || 0) - (b.price || 0)
      );
    case 'price-desc':
      // 按价格从高到低排序
      return sortedCourses.sort((a, b) => 
        (b.price || 0) - (a.price || 0)
      );
    default:
      return sortedCourses;
  }
}

// 获取分类及其所有子分类ID
function getCategoryAndChildren(categoryId: number): number[] {
  const result: number[] = [categoryId];
  
  function findChildren(parentId: number) {
    categories.value.forEach(category => {
      if (category.parentId === parentId) {
        result.push(category.id);
        findChildren(category.id);
      }
    });
  }
  
  findChildren(categoryId);
  return result;
}

// 导航到课程详情页
function navigateToCourse(courseId: number) {
  router.push(`/course/${courseId}`);
}

// 选择分类
function selectCategory(categoryId: number) {
  selectedCategoryId.value = categoryId;
  currentPage.value = 1; // 重置页码
  
  // 更新URL参数
  if (categoryId === 0) {
    router.replace({ query: { ...route.query, categoryId: undefined } });
  } else {
    router.replace({ query: { ...route.query, categoryId } });
  }
}

// 选择难度
function selectLevel(level: number) {
  selectedLevel.value = level;
  currentPage.value = 1; // 重置页码
}

// 设置排序方式
function setSort(sort: string) {
  currentSort.value = sort;
}

// 翻页
function handlePageChange(page: number) {
  currentPage.value = page;
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 获取分类名称
function getCategoryName(categoryId?: number): string {
  if (!categoryId) return '未分类';
  
  const category = categories.value.find(c => c.id === categoryId);
  return category ? category.name : '未分类';
}
</script>

<style scoped>
.category-container {
  padding-top: 20px;
  margin-bottom: 60px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 分类页头部 */
.category-header {
  background: linear-gradient(135deg, var(--color-primary, #6c5ce7), var(--color-primary-light, #a29bfe));
  padding: 60px 0;
  margin-bottom: 40px;
  color: #ffffff;
  position: relative;
  overflow: hidden;
  border-radius: 15px;
  margin: 0 20px 40px;
}

.category-header::before {
  content: '';
  position: absolute;
  top: -100px;
  right: -100px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.category-header::after {
  content: '';
  position: absolute;
  bottom: -150px;
  left: -150px;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.category-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 15px;
  position: relative;
  z-index: 1;
}

.category-description {
  color: rgba(255, 255, 255, 0.9);
  max-width: 700px;
  font-size: 1.1rem;
  position: relative;
  z-index: 1;
}

/* 筛选部分 */
.filter-section {
  background-color: #ffffff;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
}

.filter-row {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.filter-row:last-child {
  margin-bottom: 0;
}

.filter-label {
  width: 80px;
  font-weight: 600;
  color: #2d3436;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-option {
  padding: 8px 15px;
  border-radius: 20px;
  background-color: #f1f2f6;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.filter-option:hover, .filter-option.active {
  background-color: var(--color-primary, #6c5ce7);
  color: #ffffff;
}

.search-filter {
  display: flex;
  gap: 10px;
  flex: 1;
}

/* 课程列表头部 */
.courses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.courses-count {
  font-size: 1.1rem;
  font-weight: 600;
  color: #2d3436;
}

.sort-options {
  display: flex;
  gap: 20px;
}

.sort-option {
  cursor: pointer;
  color: #636e72;
  transition: all 0.3s ease;
  font-weight: 500;
}

.sort-option:hover, .sort-option.active {
  color: var(--color-primary, #6c5ce7);
}

/* 课程列表 */
.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.courses-loading, .no-courses {
  padding: 40px 0;
  margin-bottom: 40px;
}

/* 分页 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin: 20px 0 40px;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .filter-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .filter-label {
    margin-bottom: 10px;
  }
  
  .courses-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .sort-options {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 10px;
  }
  
  .category-title {
    font-size: 2rem;
  }
}

@media (max-width: 576px) {
  .courses-grid {
    grid-template-columns: 1fr;
  }
}
</style> 