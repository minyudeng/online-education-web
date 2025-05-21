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
              <div class="todo-filter">
                <el-input
                  v-model="queryParams.keyword"
                  placeholder="搜索待办事项"
                  style="width: 200px; margin-right: 10px"
                  clearable
                  @clear="fetchTodoList"
                  @keyup.enter="fetchTodoList"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
                <el-select
                  v-model="queryParams.status"
                  placeholder="状态"
                  style="width: 120px; margin-right: 10px"
                  clearable
                  @change="fetchTodoList"
                >
                  <el-option :value="0" label="待处理" />
                  <el-option :value="1" label="进行中" />
                  <el-option :value="2" label="已完成" />
                </el-select>
                <el-button type="primary" @click="fetchTodoList">
                  查询
                </el-button>
              </div>
            </div>
          </template>
          <el-table :data="todoList" style="width: 100%" v-loading="loading">
            <el-table-column prop="title" label="事项内容" />
            <el-table-column prop="priority" label="优先级" width="120">
              <template #default="scope">
                <el-tag :type="priorityType(scope.row.priority)">
                  {{ scope.row.priority }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="状态" width="120">
              <template #default="scope">
                <el-tag :type="statusType(scope.row.status)">
                  {{ formatStatus(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="deadline" label="截止时间" width="180">
              <template #default="scope">
                {{ scope.row.deadline || '无' }}
              </template>
            </el-table-column>
          </el-table>
          <!-- 分页组件 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="queryParams.page"
              v-model:page-size="queryParams.size"
              :page-sizes="[5, 10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { User, Notebook, VideoPlay, Money, Search } from '@element-plus/icons-vue'
import { getTodoList } from '@/api/todo'

// 数据统计卡片
const statCards = ref([
  { title: '注册用户数', value: '1234', icon: 'User' },
  { title: '课程总数', value: '56', icon: 'Notebook' },
  { title: '直播课总数', value: '22', icon: 'VideoPlay' },
  { title: '总收入(元)', value: '123,456', icon: 'Money' }
])

// 待办事项相关数据
const todoList = ref([])
const total = ref(0)
const loading = ref(false)

// 查询参数
const queryParams = reactive({
  page: 1,
  size: 5,
  keyword: '',
  status: undefined as number | undefined
})

// 获取待办事项列表
const fetchTodoList = async () => {
  loading.value = true
  try {
    const pageInfo = await getTodoList(
      queryParams.page,
      queryParams.size,
      queryParams.keyword,
      queryParams.status
    )
    todoList.value = pageInfo.list || []
    total.value = pageInfo.total || 0
  } catch (error) {
    console.error('获取待办事项失败', error)
  } finally {
    loading.value = false
  }
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  queryParams.size = size
  fetchTodoList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  queryParams.page = page
  fetchTodoList()
}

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

// 状态标签类型
const statusType = (status: number) => {
  switch (status) {
    case 0:
      return 'info'
    case 1:
      return 'warning'
    case 2:
      return 'success'
    default:
      return ''
  }
}

// 格式化状态
const formatStatus = (status: number) => {
  switch (status) {
    case 0:
      return '待处理'
    case 1:
      return '进行中'
    case 2:
      return '已完成'
    default:
      return '未知'
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchTodoList()
})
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

.todo-filter {
  display: flex;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>