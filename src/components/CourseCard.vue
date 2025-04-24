<template>
  <div class="course-card" :data-tag="getTagForCourse">
    <div class="course-image">
      <img :src="course.imgUrl" :alt="course.title">
    </div>
    <div class="course-info">
      <h3 class="course-title">{{ course.title }}</h3>
      <div class="course-instructor">{{ course.instructor }}</div>
      <div class="course-rating">
        <el-rate
          v-model="course.rating"
          disabled
          text-color="#ff9900"
          score-template="{value}"
        />
        <span>{{ course.rating }}</span>
      </div>
      <div class="course-price">
        <span v-if="course.price > 0">¥{{ course.price }}</span>
        <span v-else class="free">免费</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue'

interface Course {
  id: number;
  title: string;
  instructor: string;
  price: number;
  imgUrl: string;
  rating: number;
}

const props = defineProps<{
  course: Course
}>()

// 根据课程信息返回对应的标签
const getTagForCourse = computed(() => {
  if (props.course.price === 0) return '免费'
  if (props.course.rating >= 4.8) return '热门'
  if (props.course.id > 8) return '新课'
  return ''
})
</script>

<style scoped>
.course-card {
  background-color: #fff;
  border-radius: var(--border-radius-medium);
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(0, 0, 0, 0.02);
}

.course-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  border-color: var(--color-primary-bg);
}

.course-image {
  height: 160px;
  overflow: hidden;
  position: relative;
}

.course-image::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 40%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
  opacity: 0;
  transition: opacity 0.3s;
}

.course-card:hover .course-image::after {
  opacity: 1;
}

.course-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.course-card:hover .course-image img {
  transform: scale(1.08);
}

.course-info {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.course-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  line-height: 1.4;
  height: 45px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.course-instructor {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}

.course-instructor::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: var(--color-primary);
  margin-right: 6px;
}

.course-rating {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #ff9900;
  margin-bottom: 14px;
}

.course-rating span {
  margin-left: 5px;
}

.course-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
  margin-top: auto;
  position: relative;
}

.course-price::after {
  content: '';
  position: absolute;
  top: -8px;
  left: 0;
  width: 30px;
  height: 2px;
  background-color: #f0f0f0;
}

.free {
  color: var(--color-primary);
}

/* 课程标签 */
.course-card::before {
  content: attr(data-tag);
  position: absolute;
  top: 10px;
  right: -30px;
  background-color: var(--color-primary);
  color: #fff;
  padding: 2px 30px;
  font-size: 12px;
  transform: rotate(45deg);
  z-index: 10;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  opacity: 0;
  transition: opacity 0.3s;
}

.course-card:hover::before {
  opacity: 1;
}

.course-card[data-tag="热门"]::before {
  background-color: #f56c6c;
}

.course-card[data-tag="新课"]::before {
  background-color: #67c23a;
}

.course-card[data-tag="免费"]::before {
  background-color: var(--color-primary);
}
</style> 