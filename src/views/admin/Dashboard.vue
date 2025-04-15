<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <!-- 数据统计卡片 -->
      <el-col :span="6" v-for="(item, index) in statCards" :key="index">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="card-content">
            <div class="card-value">{{ item.value }}</div>
            <div class="card-title">{{ item.title }}</div>
          </div>
          <div class="card-icon">
            <el-icon :size="40">
              <component :is="item.icon"></component>
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <!-- 用户增长图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>用户增长趋势</span>
            </div>
          </template>
          <div class="chart-container">
            <!-- 图表组件将在这里实现 -->
            <div class="placeholder-chart">用户增长趋势图表</div>
          </div>
        </el-card>
      </el-col>

      <!-- 课程统计图表 -->
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>课程分类统计</span>
            </div>
          </template>
          <div class="chart-container">
            <!-- 图表组件将在这里实现 -->
            <div class="placeholder-chart">课程分类统计图表</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="todo-row">
      <!-- 待办事项 -->
      <el-col :span="24">
        <el-card class="todo-card">
          <template #header>
            <div class="card-header">
              <span>待办事项</span>
            </div>
          </template>
          <el-table :data="todoList" style="width: 100%">
            <el-table-column prop="title" label="事项内容" />
            <el-table-column prop="priority" label="优先级" width="120">
              <template #default="scope">
                <el-tag :type="priorityType(scope.row.priority)">
                  {{ scope.row.priority }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column prop="status" label="状态" width="120">
              <template #default="scope">
                <el-tag :type="scope.row.status === '已完成' ? 'success' : 'info'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { User, Notebook, VideoPlay, Money } from '@element-plus/icons-vue'

// 数据统计卡片
const statCards = ref([
  { title: '注册用户数', value: '1234', icon: 'User' },
  { title: '课程总数', value: '56', icon: 'Notebook' },
  { title: '直播课总数', value: '22', icon: 'VideoPlay' },
  { title: '总收入(元)', value: '123,456', icon: 'Money' }
])

// 待办事项列表
const todoList = ref([
  {
    title: '审核新上传的课程',
    priority: '高',
    createTime: '2023-05-20 09:30:00',
    status: '待处理'
  },
  {
    title: '回复用户反馈',
    priority: '中',
    createTime: '2023-05-19 16:45:00',
    status: '进行中'
  },
  {
    title: '准备周报',
    priority: '中',
    createTime: '2023-05-18 14:20:00',
    status: '待处理'
  },
  {
    title: '更新系统公告',
    priority: '低',
    createTime: '2023-05-17 11:10:00',
    status: '已完成'
  }
])

// 优先级标签类型
const priorityType = (priority: string) => {
  switch (priority) {
    case '高':
      return 'danger'
    case '中':
      return 'warning'
    case '低':
      return 'info'
    default:
      return ''
  }
}
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
  height: 120px;
}

.card-content {
  position: relative;
  z-index: 2;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.card-title {
  font-size: 14px;
  color: #666;
}

.card-icon {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0.2;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-container {
  height: 350px;
}

.placeholder-chart {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.todo-row {
  margin-bottom: 20px;
}

.todo-card :deep(.el-card__header) {
  padding: 15px 20px;
}
</style>