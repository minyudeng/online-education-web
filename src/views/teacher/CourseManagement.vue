<template>
  <div class="courses-container">
    <div class="filter-bar">
      <div class="search-box">
        <search-icon class="search-icon" />
        <input type="text" placeholder="搜索课程..." v-model="searchQuery" />
      </div>
      <div class="filter-options">
        <select v-model="statusFilter">
          <option value="all">全部状态</option>
          <option value="draft">草稿</option>
          <option value="published">已发布</option>
          <option value="unpublished">已下架</option>
        </select>
        <select v-model="sortOption">
          <option value="newest">最新创建</option>
          <option value="oldest">最早创建</option>
          <option value="name">名称排序</option>
        </select>
      </div>
    </div>

    <div class="courses-grid">
      <div v-for="course in filteredCourses" :key="course.id" class="course-card">
        <div class="course-cover">
          <img :src="course.coverUrl" :alt="course.title" />
          <div class="course-status" :class="course.status">
            {{ getStatusText(course.status) }}
          </div>
        </div>
        <div class="course-info">
          <h3>{{ course.title }}</h3>
          <p class="course-desc">{{ course.description }}</p>
          <div class="course-meta">
            <div class="meta-item">
              <book-icon class="icon-small" />
              <span>{{ course.chaptersCount }}章</span>
            </div>
            <div class="meta-item">
              <users-icon class="icon-small" />
              <span>{{ course.studentsCount }}名学生</span>
            </div>
            <div class="meta-item">
              <calendar-icon class="icon-small" />
              <span>{{ formatDate(course.updatedAt) }}</span>
            </div>
          </div>
        </div>
        <div class="course-actions">
          <button class="btn btn-text" @click="editCourse(course)">
            <edit-icon class="icon-small" />
            编辑
          </button>
          <button
            class="btn btn-text"
            @click="toggleCourseStatus(course)"
            :class="{ 'text-success': course.status === 'draft', 'text-warning': course.status === 'published' }"
          >
            <component :is="course.status === 'published' ? 'archive-icon' : 'send-icon'" class="icon-small" />
            {{ course.status === 'draft' ? '发布' : course.status === 'published' ? '下架' : '发布' }}
          </button>
          <button class="btn btn-icon btn-more">
            <more-horizontal-icon />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  Search as SearchIcon,
  Book as BookIcon,
  Users as UsersIcon,
  Calendar as CalendarIcon,
  Edit as EditIcon,
  MoreHorizontal as MoreHorizontalIcon
} from 'lucide-vue-next';

const router = useRouter();

// 搜索和筛选
const searchQuery = ref('');
const statusFilter = ref('all');
const sortOption = ref('newest');

// 课程列表
const courses = ref([
  {
    id: 1,
    title: 'Vue 3 从入门到精通',
    description: '全面学习Vue 3的核心概念和高级特性，掌握现代前端开发技能。',
    coverUrl: '/placeholder.svg?height=200&width=350',
    status: 'published',
    chaptersCount: 8,
    studentsCount: 156,
    createdAt: '2023-10-15T10:30:00',
    updatedAt: '2023-11-20T14:45:00',
    chapters: [
      {
        id: 101,
        title: 'Vue 3 基础入门',
        sections: [
          { id: 1001, title: 'Vue 3 介绍', type: 'video', isFree: true },
          { id: 1002, title: '安装与配置', type: 'document', isFree: true },
          { id: 1003, title: '组件基础', type: 'video', isFree: false }
        ]
      },
      {
        id: 102,
        title: '响应式系统',
        sections: [
          { id: 1004, title: 'Composition API', type: 'video', isFree: false },
          { id: 1005, title: 'Reactive 与 Ref', type: 'video', isFree: false }
        ]
      }
    ],
    students: [],
    assignments: []
  },
  {
    id: 2,
    title: 'TypeScript 实战指南',
    description: '从零开始学习TypeScript，掌握类型系统，提升代码质量和开发效率。',
    coverUrl: '/placeholder.svg?height=200&width=350',
    status: 'draft',
    chaptersCount: 6,
    studentsCount: 0,
    createdAt: '2023-11-10T09:15:00',
    updatedAt: '2023-11-15T11:30:00',
    chapters: [],
    students: [],
    assignments: []
  },
  {
    id: 3,
    title: 'React 全栈开发',
    description: '学习React生态系统，从前端到后端，打造完整的全栈应用。',
    coverUrl: '/placeholder.svg?height=200&width=350',
    status: 'unpublished',
    chaptersCount: 10,
    studentsCount: 89,
    createdAt: '2023-09-05T14:20:00',
    updatedAt: '2023-10-30T16:45:00',
    chapters: [],
    students: [],
    assignments: []
  }
]);

// 筛选后的课程列表
const filteredCourses = computed(() => {
  let result = [...courses.value];

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(course =>
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query)
    );
  }

  // 状态筛选
  if (statusFilter.value !== 'all') {
    result = result.filter(course => course.status === statusFilter.value);
  }

  // 排序
  if (sortOption.value === 'newest') {
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sortOption.value === 'oldest') {
    result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (sortOption.value === 'name') {
    result.sort((a, b) => a.title.localeCompare(b.title));
  }

  return result;
});

// 获取状态文本
const getStatusText = (status: string) => {
  if (status === 'draft') return '草稿';
  if (status === 'published') return '已发布';
  if (status === 'unpublished') return '已下架';
  return '';
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 编辑课程
const editCourse = (course: any) => {
  router.push(`/teacher/courses/${course.id}/edit`);
};

// 切换课程状态
const toggleCourseStatus = (course: any) => {
  if (course.status === 'draft') {
    course.status = 'published';
  } else if (course.status === 'published') {
    course.status = 'unpublished';
  } else {
    course.status = 'published';
  }
};
</script>

<style scoped>
.courses-container {
  padding: 30px;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.search-box {
  position: relative;
  width: 300px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
}

.search-box input {
  width: 100%;
  height: 40px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 0 12px 0 40px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s;
}

.search-box input:focus {
  border-color: #4fd1c5;
  box-shadow: 0 0 0 3px rgba(79, 209, 197, 0.2);
}

.filter-options {
  display: flex;
  gap: 10px;
}

.filter-options select {
  height: 40px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 0 12px;
  font-size: 14px;
  outline: none;
  background-color: white;
  cursor: pointer;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.course-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
}

.course-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.course-cover {
  height: 160px;
  position: relative;
  overflow: hidden;
}

.course-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-status {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.course-status.draft {
  background-color: #e2e8f0;
  color: #4a5568;
}

.course-status.published {
  background-color: #c6f6d5;
  color: #2f855a;
}

.course-status.unpublished {
  background-color: #fed7d7;
  color: #c53030;
}

.course-info {
  padding: 16px;
  flex: 1;
}

.course-info h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.course-desc {
  font-size: 14px;
  color: #718096;
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.course-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #718096;
}

.course-actions {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #eaeaea;
}

.btn-more {
  margin-left: auto;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s;
  cursor: pointer;
  border: none;
  outline: none;
  background: none;
}

.btn-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  position: relative;
}

.btn-icon:hover {
  background-color: #f7fafc;
}

.btn-text {
  color: #718096;
  padding: 8px 12px;
  font-size: 14px;
}

.btn-text:hover {
  background-color: #f7fafc;
}

.icon-small {
  width: 18px;
  height: 18px;
  margin-right: 6px;
}

.text-success {
  color: #38a169;
}

.text-warning {
  color: #dd6b20;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    gap: 15px;
  }
  
  .search-box {
    width: 100%;
  }
}
</style>