<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <!-- 数据统计卡片 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="6" :xl="6" v-for="card in statCards" :key="card.title">
        <el-card class="stat-card" :body-style="{ padding: '20px' }">
          <div class="stat-card-content">
            <div class="stat-icon" :style="{ backgroundColor: card.color }">
              <el-icon :size="24"><component :is="card.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-desc">
                <span :class="{'up': card.change > 0, 'down': card.change < 0}">
                  <el-icon v-if="card.change > 0"><ArrowUp /></el-icon>
                  <el-icon v-else-if="card.change < 0"><ArrowDown /></el-icon>
                  {{ Math.abs(card.change) }}%
                </span>
                较上周
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <!-- 流量趋势图 -->
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>访问量趋势</span>
              <el-radio-group v-model="trafficTimeRange" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">全年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div class="chart-container traffic-chart">
            <!-- 实际项目中这里应该使用图表组件，如 ECharts -->
            <el-empty description="暂无图表数据" />
          </div>
        </el-card>
      </el-col>

      <!-- 系统信息 -->
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>系统信息</span>
              <el-button type="primary" link size="small">刷新</el-button>
            </div>
          </template>
          <div class="system-info">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="服务器系统">CentOS 7.9</el-descriptions-item>
              <el-descriptions-item label="服务器环境">Java 21 / MySQL 8.0</el-descriptions-item>
              <el-descriptions-item label="系统时间">{{ currentTime }}</el-descriptions-item>
              <el-descriptions-item label="服务器负载">
                <el-progress :percentage="62" :color="customColors" />
              </el-descriptions-item>
              <el-descriptions-item label="内存使用">
                <el-progress :percentage="45" :color="customColors" />
              </el-descriptions-item>
              <el-descriptions-item label="CPU使用">
                <el-progress :percentage="28" :color="customColors" />
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <!-- 最近活动 -->
      <el-col :span="12">
        <el-card class="recent-card">
          <template #header>
            <div class="chart-header">
              <span>最近活动</span>
              <el-button type="primary" link size="small">查看更多</el-button>
            </div>
          </template>
          <div class="recent-activities">
            <el-timeline>
              <el-timeline-item 
                v-for="(activity, index) in recentActivities"
                :key="index"
                :timestamp="activity.time"
                :type="activity.type"
              >
                {{ activity.content }}
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
      </el-col>

      <!-- 热门课程 -->
      <el-col :span="12">
        <el-card class="recent-card">
          <template #header>
            <div class="chart-header">
              <span>热门课程</span>
              <el-button type="primary" link size="small">查看更多</el-button>
            </div>
          </template>
          <div class="hot-courses">
            <el-table :data="hotCourses" stripe style="width: 100%">
              <el-table-column prop="title" label="课程名称" min-width="180" />
              <el-table-column prop="category" label="分类" width="80" />
              <el-table-column prop="students" label="学习人数" width="100">
                <template #default="scope">
                  {{ scope.row.students }}人
                </template>
              </el-table-column>
              <el-table-column prop="rating" label="评分" width="100">
                <template #default="scope">
                  <el-rate
                    v-model="scope.row.rating"
                    disabled
                    text-color="#ff9900"
                    :max="5"
                    :show-score="true"
                  />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  User,
  ShoppingBag,
  Histogram,
  Money,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'

// 统计卡片数据
const statCards = reactive([
  {
    title: '总用户数',
    value: '15,386',
    change: 12.5,
    icon: 'User',
    color: '#40b4e5'
  },
  {
    title: '总课程数',
    value: '589',
    change: 3.2,
    icon: 'ShoppingBag',
    color: '#f56c6c'
  },
  {
    title: '月访问量',
    value: '128,373',
    change: -2.8,
    icon: 'Histogram',
    color: '#67c23a'
  },
  {
    title: '月收入',
    value: '￥89,470',
    change: 8.4,
    icon: 'Money',
    color: '#e6a23c'
  }
])

// 流量图表时间范围
const trafficTimeRange = ref('week')

// 系统时间
const currentTime = ref(new Date().toLocaleString())

// 进度条颜色
const customColors = [
  { color: '#5cb87a', percentage: 20 },
  { color: '#e6a23c', percentage: 60 },
  { color: '#f56c6c', percentage: 80 }
]

// 最近活动
const recentActivities = [
  { 
    content: '用户李某某成功注册了账号',
    time: '10分钟前',
    type: 'primary'
  },
  { 
    content: '管理员更新了系统公告',
    time: '30分钟前',
    type: 'success'
  },
  { 
    content: '新增课程《Vue3高级实战教程》',
    time: '1小时前',
    type: 'warning'
  },
  { 
    content: '用户张某某购买了《Web前端开发实战》课程',
    time: '2小时前',
    type: 'info'
  },
  { 
    content: '系统自动备份完成',
    time: '昨天 23:59',
    type: 'info'
  }
]

// 热门课程
const hotCourses = [
  {
    title: 'Vue3 + TypeScript从入门到精通',
    category: '前端',
    students: 1280,
    rating: 4.8
  },
  {
    title: 'Spring Boot 微服务架构实战',
    category: '后端',
    students: 967,
    rating: 4.9
  },
  {
    title: 'Python数据分析与挖掘',
    category: '数据',
    students: 853,
    rating: 4.7
  },
  {
    title: 'React Native移动应用开发',
    category: '移动',
    students: 742,
    rating: 4.6
  },
  {
    title: '算法与数据结构入门课程',
    category: '计算机',
    students: 638,
    rating: 4.5
  }
]

// 定时更新系统时间
onMounted(() => {
  setInterval(() => {
    currentTime.value = new Date().toLocaleString()
  }, 1000)
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stat-card {
  margin-bottom: 20px;
  border-radius: 4px;
  overflow: hidden;
}

.stat-card-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 6px;
  margin-right: 15px;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-desc {
  font-size: 12px;
  color: #909399;
}

.stat-desc .up {
  color: #67c23a;
}

.stat-desc .down {
  color: #f56c6c;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card, .recent-card {
  height: 100%;
  margin-bottom: 20px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.traffic-chart {
  padding: 20px 0;
}

.system-info {
  padding: 10px 0;
}

.recent-activities {
  padding: 10px 0;
  max-height: 400px;
  overflow-y: auto;
}

.hot-courses {
  margin-top: 10px;
}
</style>