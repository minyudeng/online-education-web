<!-- 修改App.vue如下 -->
<template>
  <div class="app">
    <!-- 只在非管理页面显示公共Header -->
    <MyHeader v-if="!isAdminRoute" />
    <div class="main-container" :class="{'admin-container': isAdminRoute}">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, computed } from 'vue'
import { useRoute } from 'vue-router'

const MyHeader = defineAsyncComponent(() => import('./components/Header.vue'))
const route = useRoute()

// 判断当前是否为管理页面路由
const isAdminRoute = computed(() => {
  return route.path.startsWith('/admin')
})
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f5f5f5;
  color: #333;
}

.app {
  min-height: 100vh;
}

.main-container {
  padding-top: 60px; /* 普通页面需要为顶部导航预留空间 */
}

.admin-container {
  padding-top: 0 !important; /* 管理页面不需要顶部内边距 */
}
</style>