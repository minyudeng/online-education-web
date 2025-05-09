<template>
  <div class="course-card" @click="navigateToCourse">
    <div class="course-cover">
      <img :src="course.coverUrl || '/default-course.jpg'" :alt="course.title" />
      <div class="course-level" :class="'level-' + course.level">
        {{ getLevelText(course.level) }}
      </div>
    </div>
    <div class="course-info">
      <h3 class="course-title">{{ course.title }}</h3>
      <p class="course-desc">{{ truncateDescription(course.description) }}</p>
      <div class="course-meta">
        <div class="teacher">
          <i class="fas fa-user-tie"></i>
          <span>{{ course.teacherName }}</span>
        </div>
        <div class="students">
          <i class="fas fa-users"></i>
          <span>{{ course.learningCount }}人学习</span>
        </div>
      </div>
      <div class="course-footer">
        <div class="rating">
          <i class="fas fa-star"></i>
          <span>{{ course.avgRating.toFixed(1) }}</span>
        </div>
        <div class="price">
          <span v-if="course.price > 0">¥{{ course.price }}</span>
          <span v-else class="free">免费</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { CourseCardVO } from '@/types/course'

const props = defineProps<{
  course: CourseCardVO
}>()

const router = useRouter()

// 根据难度等级获取文本
const getLevelText = (level: number): string => {
  switch (level) {
    case 1:
      return '入门'
    case 2:
      return '初级'
    case 3:
      return '中级'
    case 4:
      return '高级'
    default:
      return '未知'
  }
}

// 截断描述文本
const truncateDescription = (description: string): string => {
  if (!description) return ''
  return description.length > 60 ? description.substring(0, 60) + '...' : description
}

// 导航到课程详情页
const navigateToCourse = () => {
  router.push(`/course/${props.course.id}`)
}
</script>

<style scoped>
.course-card {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  background-color: #fff;
}

.course-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.course-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.course-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.course-card:hover .course-cover img {
  transform: scale(1.05);
}

.course-level {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
}

.level-1 {
  background-color: #4caf50;
}

.level-2 {
  background-color: #2196f3;
}

.level-3 {
  background-color: #ff9800;
}

.level-4 {
  background-color: #f44336;
}

.course-info {
  padding: 15px;
}

.course-title {
  margin: 0 0 10px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  height: 50px;
  overflow: hidden;
}

.course-desc {
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 1.5;
  height: 40px;
  overflow: hidden;
}

.course-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-size: 14px;
  color: #666;
}

.teacher, .students {
  display: flex;
  align-items: center;
}

.teacher i, .students i {
  margin-right: 5px;
}

.course-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rating {
  display: flex;
  align-items: center;
  color: #ff9800;
}

.rating i {
  margin-right: 5px;
}

.price {
  font-weight: bold;
  color: #e91e63;
}

.free {
  color: #4caf50;
}
</style> 