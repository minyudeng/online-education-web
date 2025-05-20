<template>
  <div>
    <component :is="liveComponent" :courseId="courseId"></component>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import useUserStore from '@/stores/user';

// 异步加载组件
const LiveStudent = defineAsyncComponent(() => import('./LiveStudent.vue'));
const LiveTeacher = defineAsyncComponent(() => import('./LiveTeacher.vue'));

// 获取路由参数和用户信息
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const courseId = computed(() => route.params.courseId as string);

// 根据用户角色选择组件
const liveComponent = computed(() => {
  return userStore.roles.includes('TEACHER') ? LiveTeacher : LiveStudent;
});

onMounted(() => {
  // 如果有明确的路由参数指示角色，可以在这里处理
  // 例如: /live/teacher/:courseId 或 /live/student/:courseId
  const role = route.query.role as string;
  
  if (role === 'teacher' && !userStore.roles.includes('TEACHER')) {
    // 如果尝试访问教师界面但不是教师，重定向到学生界面
    router.replace({ path: route.path, query: { role: 'student' } });
  } else if (role === 'student' && userStore.roles.includes('TEACHER')) {
    // 如果是教师访问学生界面，可以允许，因为教师可能需要预览学生视图
  }
});
</script>