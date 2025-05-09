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
          :total="total"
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
import { getCategoryTree } from '@/api/course-category';
import type { CourseCategory } from '@/api/course-category';
import { ElMessage } from 'element-plus';
import { getCourseCardList } from '@/api/course'
import type { CourseCardVO } from '@/types/course'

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
const categoryId = ref<number | undefined>(0); // 默认全部
const level = ref<number | undefined>(0); // 默认全部
const keyword = ref('');
const sortBy = ref('newest'); // 默认最新
const current = ref(1);
const size = ref(12);

// 将currentPage、pageSize等引用都改为current和size
const currentPage = current;
const pageSize = size;
const selectedCategoryId = categoryId;
const selectedLevel = level;
const searchKeyword = keyword;
const currentSort = sortBy;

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
const courses = ref<CourseCardVO[]>([])
const total = ref(0)
const totalCourses = ref(0);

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
  current.value = 1; // 重置页码
  fetchCourses(); // 重新获取课程
}

// 页面加载时获取数据和处理路由参数
onMounted(async () => {
  // 处理URL参数
  if (route.query.categoryId) {
    const catId = Number(route.query.categoryId);
    categoryId.value = catId === 0 ? undefined : catId;
  }
  
  // 处理搜索关键词参数
  if (route.query.keyword) {
    keyword.value = route.query.keyword as string;
  }
  
  try {
    // 获取分类数据
    await fetchCategories();
    // 获取课程数据
    await fetchCourses();
  } catch (error) {
    console.error('加载分类页数据失败:', error);
    ElMessage.error('加载数据失败，请稍后重试');
  }
});

// 监听URL参数变化
watch(() => route.query, (query) => {
  // 处理分类ID变化
  const catId = Number(query.categoryId) || 0;
  if (catId !== (categoryId.value || 0)) {
    categoryId.value = catId === 0 ? undefined : catId;
    fetchCourses(); // 重新获取课程
  }
  
  // 处理关键词变化
  if (query.keyword !== keyword.value) {
    keyword.value = query.keyword as string || '';
    fetchCourses(); // 重新获取课程
  }
}, { deep: true });

// 监听筛选条件变化
watch([level, sortBy], () => {
  current.value = 1; // 重置页码
  fetchCourses(); // 重新获取课程
});

// 获取分类数据
async function fetchCategories() {
  try {
    const res = await getCategoryTree();
    categories.value = flattenCategories(res);
    topCategories.value = res.filter(c => c.parentId === 0);
  } catch (error) {
    console.error('获取分类数据失败:', error);
    ElMessage.error('获取分类数据失败，请稍后重试');
  }
}

// 将树形分类展平为列表
function flattenCategories(categoriesData: CourseCategory[]): Category[] {
  const result: Category[] = [];
  
  function flatten(items: CourseCategory[]) {
    if (!items) return;
    
    items.forEach(item => {
      result.push({
        id: item.id,
        name: item.name,
        parentId: item.parentId
      });
      
      if (item.children && item.children.length > 0) {
        flatten(item.children);
      }
    });
  }
  
  flatten(categoriesData);
  return result;
}

// 获取课程列表
const fetchCourses = async () => {
  loading.value = true
  try {
    const response = await getCourseCardList({
      current: current.value,
      size: size.value,
      categoryId: categoryId.value,
      keyword: keyword.value || undefined,
      level: level.value,
      sortBy: sortBy.value
    })
    
    courses.value = response.list
    total.value = response.total
  } catch (error) {
    console.error('获取课程列表失败', error)
  } finally {
    loading.value = false
  }
}

// 筛选后的课程数据
const filteredCourses = computed(() => {
  return courses.value;
});

// 导航到课程详情页
function navigateToCourse(courseId: number) {
  router.push(`/course/${courseId}`);
}

// 选择分类
function selectCategory(catId: number) {
  categoryId.value = catId === 0 ? undefined : catId;
  current.value = 1; // 重置页码
  
  // 更新URL参数
  if (catId === 0) {
    router.replace({ query: { ...route.query, categoryId: undefined } });
  } else {
    router.replace({ query: { ...route.query, categoryId: catId } });
  }
  
  // 获取新的课程数据
  fetchCourses();
}

// 选择难度
function selectLevel(lvl: number) {
  level.value = lvl === 0 ? undefined : lvl;
  current.value = 1; // 重置页码
  fetchCourses();
}

// 设置排序方式
function setSort(sort: string) {
  sortBy.value = sort;
  current.value = 1; // 切换排序重置页码
  fetchCourses();
}

// 翻页
function handlePageChange(page: number) {
  current.value = page;
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // 获取新的课程数据
  fetchCourses();
}

// 获取分类名称
function getCategoryName(categoryId?: number): string {
  if (!categoryId) return '未分类';
  
  const category = categories.value.find(c => c.id === categoryId);
  return category ? category.name : '未分类';
}

// 处理全部分类点击
const handleAllCategoriesClick = () => {
  categoryId.value = undefined;
  current.value = 1; // 重置页码
  fetchCourses();
}

// 处理难度变化
const handleLevelChange = (value: number | undefined) => {
  level.value = value;
  current.value = 1; // 切换难度重置页码
  fetchCourses();
}

// 处理分类点击
const handleCategoryClick = (id: number) => {
  categoryId.value = id;
  current.value = 1; // 切换分类重置页码
  fetchCourses();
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