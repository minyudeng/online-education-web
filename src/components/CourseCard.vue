<template>
  <div class="course-card" @click="onClick">
    <div class="course-image">
      <img :src="course.coverUrl" :alt="course.title">
      <div class="course-level">{{ getLevelText(course.level) }}</div>
    </div>
    <div class="course-content">
      <span class="course-category">{{ categoryName }}</span>
      <h3 class="course-title">{{ course.title }}</h3>
      <div class="course-info">
        <span><i class="info-icon">👥</i> {{ course.learningCount || 0 }} 人学习</span>
        <span><i class="info-icon">⏱️</i> {{ formatDuration(course.duration || 0) }}</span>
      </div>
      <div class="course-footer">
        <div class="course-teacher" v-if="course.teacherName">
          <img :src="teacherAvatar" alt="教师头像" class="teacher-avatar">
          <span class="teacher-name">{{ course.teacherName }}</span>
        </div>
        <span class="course-price" v-if="course.price && course.price > 0">¥{{ course.price.toFixed(2) }}</span>
        <span class="course-free" v-else>免费</span>
      </div>
      <div class="course-actions">
        <el-button type="primary" class="action-btn">查看详情</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CoursePageVO } from '@/types/course';

// 定义props
interface Props {
  course: CoursePageVO;
  categoryName?: string;
}

// 定义事件
const emit = defineEmits<{
  (e: 'click', courseId: number): void
}>();

const props = withDefaults(defineProps<Props>(), {
  categoryName: '未分类'
});

// 计算属性 - 教师头像
const teacherAvatar = computed(() => {
  // CoursePageVO类型中没有teacherAvatar字段，改用默认头像
  return '/src/assets/default-avatar.png';
});

// 点击事件
const onClick = () => {
  emit('click', props.course.id);
};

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
.course-card {
  background-color: var(--white, #ffffff);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  cursor: pointer;
}

.course-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.course-image {
  height: 200px;
  overflow: hidden;
  position: relative;
}

.course-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.course-card:hover .course-image img {
  transform: scale(1.1);
}

.course-level {
  position: absolute;
  top: 15px;
  left: 15px;
  background-color: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.course-content {
  padding: 25px;
}

.course-category {
  color: var(--color-primary, #6c5ce7);
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 10px;
  display: block;
}

.course-title {
  font-size: 1.3rem;
  font-weight: 700;
  margin-bottom: 15px;
  line-height: 1.4;
  height: 3.7rem;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.course-info {
  display: flex;
  justify-content: space-between;
  color: #636e72;
  font-size: 0.9rem;
  margin-bottom: 15px;
}

.course-info span {
  display: flex;
  align-items: center;
}

.info-icon {
  margin-right: 5px;
  color: var(--color-primary, #6c5ce7);
  font-style: normal;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  margin-bottom: 15px;
  border-top: 1px solid #f1f2f6;
}

.course-teacher {
  display: flex;
  align-items: center;
}

.teacher-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
  object-fit: cover;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.teacher-name {
  font-size: 0.9rem;
  font-weight: 600;
}

.course-price {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--color-primary, #6c5ce7);
}

.course-free {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--color-success, #00b894);
}

.course-actions {
  margin-top: 15px;
}

.action-btn {
  width: 100%;
}
</style> 