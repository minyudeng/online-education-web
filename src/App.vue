<!-- 修改App.vue如下 -->
<template>
  <div class="app">
    <!-- 只在非管理页面显示公共Header -->
    <MyHeader />
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const MyHeader = defineAsyncComponent(() => import('./components/Header.vue'))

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
</style>