<template>
  <div class="user-layout">
    <router-view />
  </div>
</template>

<script setup lang="ts">
// 这个组件只提供一个基本的容器，让子路由内容能够正确渲染
</script>

<style scoped>
.user-layout {
  min-height: 100%;
  padding: 20px;
  margin-top: 60px; /* 为顶部Header预留空间 */
}
</style> 