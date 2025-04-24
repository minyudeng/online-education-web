<template>
  <div class="app">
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
  background-color: #f9fafb;
  color: #444;
  min-height: 100vh;
}

.app {
  min-height: 100vh;
}

/* Element Plus 全局样式覆盖 */
:root {
  --el-color-primary: var(--color-primary) !important;
}

.el-button--primary {
  --el-button-bg-color: var(--color-primary) !important;
  --el-button-border-color: var(--color-primary) !important;
  --el-button-hover-bg-color: var(--color-primary-light) !important;
  --el-button-hover-border-color: var(--color-primary-light) !important;
}

.el-pagination.is-background .el-pager li:not(.is-disabled).is-active {
  background-color: var(--color-primary) !important;
}

.el-loading-spinner .path {
  stroke: var(--color-primary) !important;
}

/* 卡片阴影效果统一 */
.el-card {
  --el-card-border-radius: var(--border-radius-medium) !important;
  --el-card-border-color: transparent !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04) !important;
  transition: box-shadow 0.3s, transform 0.3s !important;
}

.el-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08) !important;
}

/* 输入框统一样式 */
.el-input__inner {
  border-radius: var(--border-radius-small) !important;
}

/* 按钮圆角统一 */
.el-button {
  border-radius: var(--border-radius-small) !important;
}

/* Tab选项卡统一样式 */
.el-tabs__item.is-active {
  color: var(--color-primary) !important;
}

.el-tabs__active-bar {
  background-color: var(--color-primary) !important;
}
</style>